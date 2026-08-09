let projectState = {
  title: "📖 【極】台割り配置図",
  totalPages: 24,
  binding: "left",
  bgImage: "",
  collaborators: ["あなた (作成者)"],
  customStatuses: ["未設定", "素材待ち", "ネーム", "ラフ", "線画", "初校", "再校", "三校", "文字校正中", "校了", "責了", "確認中"],
  cards: [
    { id: "c1", title: "表紙イラスト", page: "H1", category: "カラー", status: "校了", assignee: "", memo: "", thumbnail: "", files: [] },
    { id: "c2", title: "目次・まえがき", page: "1", category: "記事", status: "初校", assignee: "", memo: "", thumbnail: "", files: [] },
    { id: "c3", title: "メインコース 1", page: "2", category: "東海", status: "素材待ち", assignee: "", memo: "", thumbnail: "", files: [] }
  ]
};

let undoStack = [];
let redoStack = [];
let currentEditingCard = null;
let tempThumbnailBase64 = "";
let tempFilesList = [];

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

  // メンバー招待（シェア）
  document.getElementById("shareBtn").addEventListener("click", () => {
    const name = prompt("追加する共同編集メンバーの名前を入力してください:");
    if (name && name.trim() !== "") {
      pushUndo();
      projectState.collaborators.push(name.trim());
      saveAndRender();
    }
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
        status: "未設定",
        assignee: "",
        memo: "",
        thumbnail: "",
        files: []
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

  // モーダル編集 & ページ順送り
  document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
  document.getElementById("saveCardBtn").addEventListener("click", saveModalCard);
  document.getElementById("deleteCardBtn").addEventListener("click", deleteModalCard);
  
  document.getElementById("prevPageBtn").addEventListener("click", () => navigatePageSequence(-1));
  document.getElementById("nextPageBtn").addEventListener("click", () => navigatePageSequence(1));

  // ステータスプルダウン
  document.getElementById("editStatus").addEventListener("change", (e) => {
    if (e.target.value === "__add_new__") {
      const newStatus = prompt("新しいステータス名を入力してください (例: 最終校正, 印刷中):");
      if (newStatus && newStatus.trim() !== "") {
        const cleanStatus = newStatus.trim();
        if (!projectState.customStatuses.includes(cleanStatus)) {
          projectState.customStatuses.push(cleanStatus);
        }
        populateStatusOptions(cleanStatus);
      } else {
        e.target.value = currentEditingCard ? currentEditingCard.status || "未設定" : "未設定";
      }
    }
  });

  // 詳細メモ欄への資料ファイルドラッグ＆ドロップ対応
  const memoTextarea = document.getElementById("editMemo");
  memoTextarea.addEventListener("dragover", (e) => e.preventDefault());
  memoTextarea.addEventListener("drop", (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      Array.from(e.dataTransfer.files).forEach(file => {
        tempFilesList.push(file.name);
      });
      renderAttachmentsList();
    }
  });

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

function populateStatusOptions(selectedVal) {
  const select = document.getElementById("editStatus");
  select.innerHTML = "";

  projectState.customStatuses.forEach(st => {
    const opt = document.createElement("option");
    opt.value = st;
    opt.innerText = st;
    if (st === selectedVal) opt.selected = true;
    select.appendChild(opt);
  });

  const addOpt = document.createElement("option");
  addOpt.value = "__add_new__";
  addOpt.innerText = "+ カスタムステータスを追加...";
  select.appendChild(addOpt);
}

function processImageFile(file, callback) {
  if (!file.type.startsWith("image/")) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const MAX_WIDTH = 1600; // 超拡大確認用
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
      callback(canvas.toDataURL("image/jpeg", 0.88));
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

// 🌟 添付ファイルの削除機能付き描画
function renderAttachmentsList() {
  const listEl = document.getElementById("fileAttachmentsList");
  listEl.innerHTML = "";
  if (tempFilesList.length > 0) {
    tempFilesList.forEach((name, index) => {
      const item = document.createElement("div");
      item.className = "file-attachment-item";
      item.innerHTML = `
        <span>📎 ${name}</span>
        <button type="button" class="remove-file-btn" onclick="removeAttachmentFile(${index})">✕ 削除</button>
      `;
      listEl.appendChild(item);
    });
  }
}

function removeAttachmentFile(index) {
  tempFilesList.splice(index, 1);
  renderAttachmentsList();
}

function openModal(card) {
  currentEditingCard = card;
  tempThumbnailBase64 = card.thumbnail || "";
  tempFilesList = card.files ? [...card.files] : [];

  document.getElementById("editCardId").value = card.id;
  document.getElementById("editTitle").value = card.title || "";
  document.getElementById("editCategory").value = card.category || "";
  document.getElementById("editAssignee").value = card.assignee || "";
  document.getElementById("editMemo").value = card.memo || "";

  populateStatusOptions(card.status || "未設定");
  renderAttachmentsList();

  const pageBadge = document.getElementById("modalPageBadge");
  if (pageBadge) {
    pageBadge.innerText = card.page === "H1" ? "表紙(H1)" : card.page === "H4" ? "裏表紙(H4)" : `${card.page} P`;
  }

  updateModalThumbPreview(tempThumbnailBase64);
  document.getElementById("editModal").classList.add("active");
}

// 🌟 ページ順（H1 -> 1P -> 2P ... -> H4）にしたがってモーダル画面を送り・戻しする機能
function navigatePageSequence(direction) {
  if (!currentEditingCard) return;
  saveModalCardSilent();

  const total = projectState.totalPages;
  const pageSequence = ["H1"];
  for (let i = 1; i <= total - 2; i++) pageSequence.push(String(i));
  pageSequence.push("H4");
  pageSequence.push("枠外");
  pageSequence.push("中止");

  const currentPage = currentEditingCard.page || "枠外";
  let currentSeqIndex = pageSequence.indexOf(currentPage);
  if (currentSeqIndex === -1) currentSeqIndex = 0;

  let targetSeqIndex = currentSeqIndex + direction;
  if (targetSeqIndex < 0) targetSeqIndex = pageSequence.length - 1;
  if (targetSeqIndex >= pageSequence.length) targetSeqIndex = 0;

  const targetPageVal = pageSequence[targetSeqIndex];
  
  // 該当するページのカードを取得（無ければ空カードを新規参照）
  let targetCard = projectState.cards.find(c => c.page === targetPageVal);
  if (!targetCard) {
    targetCard = {
      id: "card_" + Date.now(),
      title: `${targetPageVal === "H1" ? "表紙" : targetPageVal === "H4" ? "裏表紙" : targetPageVal + "P"} 企画`,
      page: targetPageVal,
      category: "未設定",
      status: "未設定",
      assignee: "",
      memo: "",
      thumbnail: "",
      files: []
    };
    projectState.cards.push(targetCard);
  }

  openModal(targetCard);
}

function closeModal() {
  document.getElementById("editModal").classList.remove("active");
  currentEditingCard = null;
}

function saveModalCardSilent() {
  if (!currentEditingCard) return;
  currentEditingCard.title = document.getElementById("editTitle").value.trim() || "無題";
  currentEditingCard.category = document.getElementById("editCategory").value.trim() || "未設定";
  currentEditingCard.status = document.getElementById("editStatus").value || "未設定";
  currentEditingCard.assignee = document.getElementById("editAssignee").value.trim() || "";
  currentEditingCard.memo = document.getElementById("editMemo").value.trim();
  currentEditingCard.thumbnail = tempThumbnailBase64;
  currentEditingCard.files = tempFilesList;
  saveToLocalStorage();
}

function saveModalCard() {
  saveModalCardSilent();
  pushUndo();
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
      if (!projectState.customStatuses) {
        projectState.customStatuses = ["未設定", "素材待ち", "ネーム", "ラフ", "線画", "初校", "再校", "三校", "文字校正中", "校了", "責了", "確認中"];
      }
      if (!projectState.collaborators) {
        projectState.collaborators = ["あなた (作成者)"];
      }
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

  const body = document.getElementById("appBody");
  if (projectState.bgImage) {
    body.style.backgroundImage = `url(${projectState.bgImage})`;
  } else {
    body.style.backgroundImage = "none";
  }

  // 共同編集メンバー描画
  const memberList = document.getElementById("memberList");
  memberList.innerHTML = "";
  projectState.collaborators.forEach(mem => {
    const tag = document.createElement("span");
    tag.className = "member-tag";
    tag.innerText = `👤 ${mem}`;
    memberList.appendChild(tag);
  });

  const grid = document.getElementById("daiwariGrid");
  const wakugaiGrid = document.getElementById("wakugaiGrid");
  const chushiGrid = document.getElementById("chushiGrid");

  grid.innerHTML = "";
  wakugaiGrid.innerHTML = "";
  chushiGrid.innerHTML = "";

  const total = projectState.totalPages;
  const isRightBinding = projectState.binding === "right";

  let pairsData = [];
  const honbunCount = total - 2;

  if (isRightBinding) {
    // 🌟 右開き：一番右上（1セット目）に表紙・裏表紙（左＝H1, 右＝H4）を配置
    pairsData.push({ labelL: "表紙(H1)", labelR: "裏表紙(H4)", pageL: "H1", pageR: "H4", title: "表紙・裏表紙" });

    for (let i = 1; i <= honbunCount; i += 2) {
      const pageA = String(i);
      const pageB = String(i + 1);
      pairsData.push({ labelL: `${pageB} P`, labelR: `${pageA} P`, pageL: pageB, pageR: pageA, title: `${pageA} - ${pageB} P（見開き）` });
    }

    grid.style.direction = "rtl";

  } else {
    // 左開き（標準）
    pairsData.push({ labelL: "裏表紙(H4)", labelR: "表紙(H1)", pageL: "H4", pageR: "H1", title: "表紙・裏表紙" });
    for (let i = 1; i <= honbunCount; i += 2) {
      const pageA = String(i);
      const pageB = String(i + 1);
      pairsData.push({ labelL: `${pageA} P`, labelR: `${pageB} P`, pageL: pageA, pageR: pageB, title: `${pageA} - ${pageB} P（見開き）` });
    }
    grid.style.direction = "ltr";
  }

  pairsData.forEach(pair => {
    createPairContainer(grid, pair.labelL, pair.labelR, pair.pageL, pair.pageR, pair.title);
  });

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

  body.style.direction = "ltr";
  header.style.direction = "ltr";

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
  let statusHtml = card.status && card.status !== "未設定" ? `<span class="card-badge card-badge-status status-${card.status}">${card.status}</span>` : "";

  el.innerHTML = `
    ${imgHtml}
    <div class="card-badges-row">
      <span class="card-badge">${card.category || "未設定"}</span>
      ${statusHtml}
    </div>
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

function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);
  element.addEventListener("dragover", (e) => e.preventDefault());
  element.addEventListener("dragenter", () => element.classList.add("drag-over"));
  element.addEventListener("dragleave", () => element.classList.remove("drag-over"));
  
  element.addEventListener("drop", (e) => {
    e.preventDefault();
    element.classList.remove("drag-over");

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("image/")) {
        processImageFile(file, (base64) => {
          pushUndo();
          const newCard = {
            id: "card_" + Date.now(),
            title: file.name.replace(/\.[^/.]+$/, ""),
            page: pageNum,
            category: "画像",
            status: "未設定",
            assignee: "",
            memo: "",
            thumbnail: base64,
            files: []
          };
          projectState.cards.push(newCard);
          saveAndRender();
        });
        return;
      }
    }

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
