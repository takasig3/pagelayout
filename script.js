let projectState = {
  title: "📖 【極】台割り配置図",
  totalPages: 24,
  binding: "left", // "left" (左開き・標準) or "right" (右開き)
  bgImage: "", // 背景画像Base64
  cards: [
    { id: "c1", title: "表紙イラスト", page: "H1", category: "カラー", assignee: "山田", memo: "", thumbnail: "" },
    { id: "c2", title: "目次・まえがき", page: "1", category: "記事", assignee: "濱口", memo: "", thumbnail: "" },
    { id: "c3", title: "メインコース 1", page: "2", category: "東海", assignee: "尾田", memo: "", thumbnail: "" }
  ]
};

let undoStack = [];
let redoStack = [];
let currentEditingCard = null;
let tempThumbnailBase64 = "";

document.addEventListener("DOMContentLoaded", () => {
  loadFromLocalStorage();
  initEvents();
  renderGrid();
});

function initEvents() {
  document.getElementById("projectTitleWrapper").addEventListener("click", () => {
    const newTitle = prompt("新しいプロジェクト名を入力してください:", projectState.title);
    if (newTitle && newTitle.trim() !== "") {
      pushUndo();
      projectState.title = newTitle.trim();
      saveAndRender();
    }
  });

  document.getElementById("pageSelect").addEventListener("change", (e) => {
    pushUndo();
    projectState.totalPages = parseInt(e.target.value, 10);
    saveAndRender();
  });

  document.getElementById("bindingSelect").addEventListener("change", (e) => {
    pushUndo();
    projectState.binding = e.target.value;
    saveAndRender();
  });

  document.getElementById("addCardBtn").addEventListener("click", () => {
    const title = prompt("追加するコース・カード名を入力してください:", "新規コース");
    if (title) {
      pushUndo();
      const newCard = {
        id: "card_" + Date.now(),
        title: title,
        page: "枠外",
        category: "未設定",
        assignee: "未割り当て",
        memo: "",
        thumbnail: ""
      };
      projectState.cards.push(newCard);
      saveAndRender();
    }
  });

  // 背景変更機能
  const bgBtn = document.getElementById("bgChangeBtn");
  const bgInput = document.getElementById("bgFileInput");
  bgBtn.addEventListener("click", () => {
    if (projectState.bgImage && confirm("背景画像をリセットしますか？\n（キャンセルを押すと新しい画像を選択できます）")) {
      pushUndo();
      projectState.bgImage = "";
      saveAndRender();
    } else {
      bgInput.click();
    }
  });

  bgInput.addEventListener("change", (e) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        pushUndo();
        projectState.bgImage = event.target.result;
        saveAndRender();
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  });

  document.getElementById("undoBtn").addEventListener("click", () => executeUndo());
  document.getElementById("redoBtn").addEventListener("click", () => executeRedo());

  // モーダル編集
  document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
  document.getElementById("saveCardBtn").addEventListener("click", saveModalCard);
  document.getElementById("deleteCardBtn").addEventListener("click", deleteModalCard);

  // サムネイルドラッグ＆ドロップ
  const dropzone = document.getElementById("thumbDropzone");
  const fileInput = document.getElementById("thumbFileInput");

  dropzone.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", (e) => {
    if (e.target.files && e.target.files[0]) processImageFile(e.target.files[0], (base64) => {
      tempThumbnailBase64 = base64;
      updateModalThumbPreview(base64);
    });
  });

  dropzone.addEventListener("dragover", (e) => e.preventDefault());
  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) processImageFile(e.dataTransfer.files[0], (base64) => {
      tempThumbnailBase64 = base64;
      updateModalThumbPreview(base64);
    });
  });

  document.getElementById("removeThumbBtn").addEventListener("click", () => {
    tempThumbnailBase64 = "";
    updateModalThumbPreview("");
  });
}

function processImageFile(file, callback) {
  if (!file.type.startsWith("image/")) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const MAX_WIDTH = 400;
      let width = img.width;
      let height = img.height;

      if (width > MAX_WIDTH) {
        height *= MAX_WIDTH / width;
        width = MAX_WIDTH;
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      callback(canvas.toDataURL("image/jpeg", 0.7));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function updateModalThumbPreview(base64) {
  const container = document.getElementById("thumbPreviewContainer");
  const removeBtn = document.getElementById("removeThumbBtn");

  if (base64) {
    container.innerHTML = `<img src="${base64}" alt="サムネイル">`;
    removeBtn.style.display = "inline-block";
  } else {
    container.innerHTML = `<span class="thumb-placeholder">画像をドラッグ＆ドロップ<br>またはクリックして選択</span>`;
    removeBtn.style.display = "none";
  }
}

function openModal(card) {
  currentEditingCard = card;
  tempThumbnailBase64 = card.thumbnail || "";

  document.getElementById("editCardId").value = card.id;
  document.getElementById("editTitle").value = card.title || "";
  document.getElementById("editCategory").value = card.category || "";
  document.getElementById("editAssignee").value = card.assignee || "";
  document.getElementById("editMemo").value = card.memo || "";

  updateModalThumbPreview(tempThumbnailBase64);
  document.getElementById("editModal").classList.add("active");
}

function closeModal() {
  document.getElementById("editModal").classList.remove("active");
  currentEditingCard = null;
}

function saveModalCard() {
  if (!currentEditingCard) return;
  pushUndo();

  currentEditingCard.title = document.getElementById("editTitle").value.trim() || "無題";
  currentEditingCard.category = document.getElementById("editCategory").value.trim() || "未設定";
  currentEditingCard.assignee = document.getElementById("editAssignee").value.trim() || "";
  currentEditingCard.memo = document.getElementById("editMemo").value.trim();
  currentEditingCard.thumbnail = tempThumbnailBase64;

  closeModal();
  saveAndRender();
}

function deleteModalCard() {
  if (!currentEditingCard) return;
  if (confirm("このカードを削除しますか？")) {
    pushUndo();
    projectState.cards = projectState.cards.filter(c => c.id !== currentEditingCard.id);
    closeModal();
    saveAndRender();
  }
}

function saveToLocalStorage() {
  localStorage.setItem("pagelayout_data", JSON.stringify(projectState));
}

function loadFromLocalStorage() {
  const saved = localStorage.getItem("pagelayout_data");
  if (saved) {
    try {
      projectState = JSON.parse(saved);
      document.getElementById("pageSelect").value = projectState.totalPages;
      document.getElementById("bindingSelect").value = projectState.binding || "left";
    } catch (e) {
      console.error("保存データの読み込みに失敗しました", e);
    }
  }
}

function saveAndRender() {
  saveToLocalStorage();
  renderGrid();
}

function renderGrid() {
  document.getElementById("projectTitle").innerText = projectState.title || "📖 PageLayout";

  // 背景画像の設定
  const body = document.getElementById("appBody");
  if (projectState.bgImage) {
    body.style.backgroundImage = `url(${projectState.bgImage})`;
  } else {
    body.style.backgroundImage = "none";
  }

  const grid = document.getElementById("daiwariGrid");
  const wakugaiGrid = document.getElementById("wakugaiGrid");
  const chushiGrid = document.getElementById("chushiGrid");

  grid.innerHTML = "";
  wakugaiGrid.innerHTML = "";
  chushiGrid.innerHTML = "";

  const total = projectState.totalPages;
  const isRightBinding = projectState.binding === "right";

  // 1. 表紙・裏表紙ペアの設定
  if (isRightBinding) {
    // 右開き：左＝表紙(H1) / 右＝裏表紙(H4)
    createPairContainer(grid, "表紙(H1)", "裏表紙(H4)", "H1", "H4", "表紙・裏表紙");
  } else {
    // 左開き（標準）：左＝裏表紙(H4) / 右＝表紙(H1)
    createPairContainer(grid, "裏表紙(H4)", "表紙(H1)", "H4", "H1", "表紙・裏表紙");
  }

  // 2. 本文見開きペアの設定
  const honbunCount = total - 2;
  for (let i = 1; i <= honbunCount; i += 2) {
    const pageA = String(i);
    const pageB = String(i + 1);

    if (isRightBinding) {
      // 右開き：右＝奇数P(pageA) / 左＝偶数P(pageB) （右から左へ進行）
      createPairContainer(grid, `${pageB} P`, `${pageA} P`, pageB, pageA, `${pageA} - ${pageB} P（見開き）`);
    } else {
      // 左開き：左＝奇数P(pageA) / 右＝偶数P(pageB) （左から右へ進行）
      createPairContainer(grid, `${pageA} P`, `${pageB} P`, pageA, pageB, `${pageA} - ${pageB} P（見開き）`);
    }
  }

  setupDropZone(wakugaiGrid, "枠外");
  setupDropZone(chushiGrid, "中止");

  projectState.cards.filter(c => c.page === "枠外").forEach(c => wakugaiGrid.appendChild(createCardElement(c)));
  projectState.cards.filter(c => c.page === "中止").forEach(c => chushiGrid.appendChild(createCardElement(c)));

  updateHistoryUI();
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  const container = document.createElement("div");
  container.className = "pair-container";

  const header = document.createElement("div");
  header.className = "pair-header";
  header.innerText = pairTitle;

  const body = document.createElement("div");
  body.className = "pair-body";

  body.appendChild(createPageBox(pageValL, labelL));
  body.appendChild(createPageBox(pageValR, labelR));

  container.appendChild(header);
  container.appendChild(body);
  targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText) {
  const box = document.createElement("div");
  box.className = "page-box";
  box.innerHTML = `<div class="page-label">${labelText}</div>`;
  setupDropZone(box, pageNum);

  const matched = projectState.cards.filter(c => c.page === pageNum);
  matched.forEach(c => box.appendChild(createCardElement(c)));

  return box;
}

function createCardElement(card) {
  const el = document.createElement("div");
  el.className = "layout-card";
  el.draggable = true;
  el.id = card.id;

  let imgHtml = card.thumbnail ? `<img src="${card.thumbnail}" class="card-thumb-img" alt="サムネイル">` : "";

  el.innerHTML = `
    ${imgHtml}
    <span class="card-badge">${card.category || "未設定"}</span>
    <div class="card-title">${card.title}</div>
    ${card.assignee ? `<div class="card-footer">👤 ${card.assignee}</div>` : ""}
  `;

  el.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("text/plain", card.id);
  });

  el.addEventListener("click", () => {
    openModal(card);
  });

  return el;
}

// ドロップゾーン（カードのドラッグ＆ドロップ ＋ 画像直ドロップ自動カード生成）
function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);
  element.addEventListener("dragover", (e) => e.preventDefault());
  element.addEventListener("dragenter", () => element.classList.add("drag-over"));
  element.addEventListener("dragleave", () => element.classList.remove("drag-over"));
  
  element.addEventListener("drop", (e) => {
    e.preventDefault();
    element.classList.remove("drag-over");

    // PCからの直接画像ドロップ判定
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("image/")) {
        processImageFile(file, (base64) => {
          pushUndo();
          const newCard = {
            id: "card_" + Date.now(),
            title: file.name.replace(/\.[^/.]+$/, ""), // ファイル名をタイトルに
            page: pageNum,
            category: "画像",
            assignee: "",
            memo: "",
            thumbnail: base64
          };
          projectState.cards.push(newCard);
          saveAndRender();
        });
        return;
      }
    }

    // 通常のカード移動判定
    const cardId = e.dataTransfer.getData("text/plain");
    const card = projectState.cards.find(c => c.id === cardId);
    if (card && card.page !== pageNum) {
      pushUndo();
      card.page = pageNum;
      saveAndRender();
    }
  });
}

function pushUndo() {
  undoStack.push(JSON.stringify(projectState));
  if (undoStack.length > 10) undoStack.shift();
  redoStack = [];
  updateHistoryUI();
}

function executeUndo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(projectState));
  const previous = undoStack.pop();
  projectState = JSON.parse(previous);
  saveAndRender();
}

function executeRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(projectState));
  const next = redoStack.pop();
  projectState = JSON.parse(next);
  saveAndRender();
}

function updateHistoryUI() {
  document.getElementById("undoCount").innerText = undoStack.length;
  document.getElementById("redoCount").innerText = redoStack.length;
  document.getElementById("undoBtn").classList.toggle("active", undoStack.length > 0);
  document.getElementById("redoBtn").classList.toggle("active", redoStack.length > 0);
}
