if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

let projectState = {
  title: "📖 【極】台割り配置図",
  totalPages: 24,
  binding: "left",
  bgImage: "",
  collaborators: [
    { email: "owner@company.com", name: "あなた (作成者)" }
  ],
  customStatuses: ["未設定", "初校", "再校", "三校", "四校", "五校", "校了", "責了", "ネーム", "ラフ", "線画", "素材待ち", "確認中"],
  cards: [
    { id: "c1", title: "表紙イラスト", page: "H1", category: "カラー", status: "校了", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [] },
    { id: "c2", title: "目次・まえがき", page: "1", category: "記事", status: "初校", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [] },
    { id: "c3", title: "メインコース 1", page: "2", category: "東海", status: "素材待ち", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [] }
  ]
};

let undoStack = [];
let redoStack = [];
let currentEditingCard = null;
let tempThumbnailBase64 = "";
let tempFilesList = [];
let tempLinksList = [];
let selectedCardIds = new Set();
let pendingDropAction = null;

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

  const shareBtn = document.getElementById("shareBtn");
  const inviteModal = document.getElementById("inviteModal");
  const inviteClose = document.getElementById("inviteModalCloseBtn");
  const inviteCancel = document.getElementById("inviteCancelBtn");
  const sendInviteBtn = document.getElementById("sendInviteBtn");

  shareBtn.addEventListener("click", () => {
    document.getElementById("inviteEmail").value = "";
    document.getElementById("inviteMessage").value = "";
    inviteModal.classList.add("active");
  });

  const closeInviteModal = () => inviteModal.classList.remove("active");
  inviteClose.addEventListener("click", closeInviteModal);
  inviteCancel.addEventListener("click", closeInviteModal);

  sendInviteBtn.addEventListener("click", () => {
    const email = document.getElementById("inviteEmail").value.trim();
    if (!email) {
      alert("メールアドレスを入力してください。");
      return;
    }
    pushUndo();
    projectState.collaborators.push({ email: email, name: email.split("@")[0] });
    closeInviteModal();
    saveAndRender();
    alert(`「${email}」宛に招待メールを送信しました！`);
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
        layoutType: "normal",
        assignee: "",
        memo: "",
        thumbnail: "",
        files: [],
        links: []
      };
      projectState.cards.push(newCard);
      saveAndRender();
    }
  });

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

  document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
  document.getElementById("saveCardBtn").addEventListener("click", saveModalCard);
  document.getElementById("deleteCardBtn").addEventListener("click", deleteModalCard);
  
  document.getElementById("prevPageBtn").addEventListener("click", () => {
    const isRightBinding = projectState.binding === "right";
    navigatePageSequence(isRightBinding ? 1 : -1);
  });
  document.getElementById("nextPageBtn").addEventListener("click", () => {
    const isRightBinding = projectState.binding === "right";
    navigatePageSequence(isRightBinding ? -1 : 1);
  });

  // 🔗 リンク追加処理
  document.getElementById("addLinkBtn").addEventListener("click", () => {
    const nameInput = document.getElementById("linkNameInput");
    const urlInput = document.getElementById("linkUrlInput");

    const name = nameInput.value.trim();
    const url = urlInput.value.trim();

    if (!url) {
      alert("URLを入力してください。");
      return;
    }

    tempLinksList.push({ name: name || url, url: url });
    nameInput.value = "";
    urlInput.value = "";
    renderLinksList();
  });

  const conflictModal = document.getElementById("conflictModal");
  document.getElementById("conflictModalCloseBtn").addEventListener("click", () => conflictModal.classList.remove("active"));

  document.getElementById("conflictShiftBtn").addEventListener("click", () => executeConflictAction("shift"));
  document.getElementById("conflictSwapBtn").addEventListener("click", () => executeConflictAction("swap"));
  document.getElementById("conflictStackBtn").addEventListener("click", () => executeConflictAction("stack"));
  document.getElementById("conflictSideBtn").addEventListener("click", () => executeConflictAction("side"));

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

  const dropzone = document.getElementById("thumbDropzone");
  const fileInput = document.getElementById("thumbFileInput");

  dropzone.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", (e) => {
    if (e.target.files && e.target.files[0]) processFileToImage(e.target.files[0], (base64) => {
      tempThumbnailBase64 = base64;
      updateModalThumbPreview(base64);
    });
  });

  dropzone.addEventListener("dragover", (e) => e.preventDefault());
  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) processFileToImage(e.dataTransfer.files[0], (base64) => {
      tempThumbnailBase64 = base64;
      updateModalThumbPreview(base64);
    });
  });

  document.getElementById("removeThumbBtn").addEventListener("click", () => {
    tempThumbnailBase64 = "";
    updateModalThumbPreview("");
  });
}

function removeCollaborator(index) {
  if (confirm("このメンバーを削除しますか？")) {
    pushUndo();
    projectState.collaborators.splice(index, 1);
    saveAndRender();
  }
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

function processFileToImage(file, callback) {
  if (file.type === "application/pdf") {
    const fileReader = new FileReader();
    fileReader.onload = function() {
      const typedarray = new Uint8Array(this.result);
      pdfjsLib.getDocument(typedarray).promise.then(pdf => {
        pdf.getPage(1).then(page => {
          const viewport = page.getViewport({ scale: 1.5 });
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          canvas.height = viewport.height;
          canvas.width = viewport.width;

          page.render({ canvasContext: context, viewport: viewport }).promise.then(() => {
            callback(canvas.toDataURL("image/jpeg", 0.85));
          });
        });
      });
    };
    fileReader.readAsArrayBuffer(file);

  } else if (file.type.startsWith("image/")) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 1600;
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
}

function updateModalThumbPreview(base64) {
  const container = document.getElementById("thumbPreviewContainer");
  const removeBtn = document.getElementById("removeThumbBtn");

  if (base64) {
    container.innerHTML = `<img src="${base64}" alt="サムネイル">`;
    removeBtn.style.display = "inline-block";
  } else {
    container.innerHTML = `<span class="thumb-placeholder">画像・PDFをドラッグ＆ドロップ<br>またはクリックして選択</span>`;
    removeBtn.style.display = "none";
  }
}

// 🔗 モーダル内リンク一覧描画
function renderLinksList() {
  const container = document.getElementById("linksListContainer");
  container.innerHTML = "";
  if (tempLinksList.length > 0) {
    tempLinksList.forEach((lnk, idx) => {
      const item = document.createElement("div");
      item.className = "link-item-box";
      item.innerHTML = `
        <a href="${lnk.url}" target="_blank" rel="noopener noreferrer">🔗 ${lnk.name}</a>
        <button type="button" class="remove-link-btn" onclick="removeLinkItem(${idx})">✕ 削除</button>
      `;
      container.appendChild(item);
    });
  }
}

function removeLinkItem(idx) {
  tempLinksList.splice(idx, 1);
  renderLinksList();
}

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
  tempLinksList = card.links ? [...card.links] : [];

  document.getElementById("editCardId").value = card.id;
  document.getElementById("editTitle").value = card.title || "";
  document.getElementById("editCategory").value = card.category || "";
  document.getElementById("editAssignee").value = card.assignee || "";
  document.getElementById("editMemo").value = card.memo || "";
  document.getElementById("editLayoutType").value = card.layoutType || "normal";

  populateStatusOptions(card.status || "未設定");
  renderAttachmentsList();
  renderLinksList();

  const pageBadge = document.getElementById("modalPageBadge");
  if (pageBadge) {
    pageBadge.innerText = card.page === "H1" ? "表紙(H1)" : card.page === "H4" ? "裏表紙(H4)" : `${card.page} P`;
  }

  updateModalThumbPreview(tempThumbnailBase64);
  document.getElementById("editModal").classList.add("active");
}

function navigatePageSequence(direction) {
  if (!currentEditingCard) return;
  saveModalCardSilent();

  const total = projectState.totalPages;
  const pageSequence = ["H1"];
  for (let i = 1; i <= total - 2; i++) pageSequence.push(String(i));
  pageSequence.push("H4");

  const currentPage = currentEditingCard.page || "H1";
  let currentSeqIndex = pageSequence.indexOf(currentPage);
  if (currentSeqIndex === -1) currentSeqIndex = 0;

  let targetSeqIndex = (currentSeqIndex + direction) % pageSequence.length;
  if (targetSeqIndex < 0) targetSeqIndex += pageSequence.length;

  const targetPageVal = pageSequence[targetSeqIndex];
  
  let targetCard = projectState.cards.find(c => c.page === targetPageVal);
  if (!targetCard) {
    targetCard = {
      id: "card_" + Date.now(),
      title: `${targetPageVal === "H1" ? "表紙" : targetPageVal === "H4" ? "裏表紙" : targetPageVal + "P"} 企画`,
      page: targetPageVal,
      category: "未設定",
      status: "未設定",
      layoutType: "normal",
      assignee: "",
      memo: "",
      thumbnail: "",
      files: [],
      links: []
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
  currentEditingCard.layoutType = document.getElementById("editLayoutType").value || "normal";
  currentEditingCard.assignee = document.getElementById("editAssignee").value.trim() || "";
  currentEditingCard.memo = document.getElementById("editMemo").value.trim();
  currentEditingCard.thumbnail = tempThumbnailBase64;
  currentEditingCard.files = tempFilesList;
  currentEditingCard.links = tempLinksList;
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

function executeConflictAction(actionType) {
  if (!pendingDropAction) return;
  pushUndo();

  const { draggedCardIds, targetPageNum, existingCards } = pendingDropAction;

  if (actionType === "shift") {
    const targetP = parseInt(targetPageNum, 10);

    if (!isNaN(targetP)) {
      const sourceCard = projectState.cards.find(c => c.id === draggedCardIds[0]);
      let sourceP = sourceCard ? parseInt(sourceCard.page, 10) : NaN;

      let maxP = isNaN(sourceP) || sourceP <= targetP ? projectState.totalPages - 3 : sourceP - 1;

      for (let p = maxP; p >= targetP; p--) {
        const pCards = projectState.cards.filter(c => c.page === String(p) && !draggedCardIds.includes(c.id));
        pCards.forEach(c => {
          c.page = String(p + 1);
        });
      }
    }

    draggedCardIds.forEach(id => {
      const card = projectState.cards.find(c => c.id === id);
      if (card) card.page = targetPageNum;
    });

  } else if (actionType === "swap") {
    const targetCard = existingCards[0];
    const sourceCard = projectState.cards.find(c => c.id === draggedCardIds[0]);
    if (sourceCard && targetCard) {
      const tempPage = sourceCard.page;
      sourceCard.page = targetPageNum;
      targetCard.page = tempPage;
    }

  } else if (actionType === "stack") {
    draggedCardIds.forEach(id => {
      const card = projectState.cards.find(c => c.id === id);
      if (card) {
        card.page = targetPageNum;
        card.layoutType = "stack";
      }
    });

  } else if (actionType === "side") {
    draggedCardIds.forEach(id => {
      const card = projectState.cards.find(c => c.id === id);
      if (card) {
        card.page = targetPageNum;
        card.layoutType = "side";
      }
    });
  }

  document.getElementById("conflictModal").classList.remove("active");
  pendingDropAction = null;
  selectedCardIds.clear();
  saveAndRender();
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
        projectState.customStatuses = ["未設定", "初校", "再校", "三校", "四校", "五校", "校了", "責了", "ネーム", "ラフ", "線画", "素材待ち", "確認中"];
      }
      if (!projectState.collaborators) {
        projectState.collaborators = [{ email: "owner@company.com", name: "あなた (作成者)" }];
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

  const memberList = document.getElementById("memberList");
  memberList.innerHTML = "";
  projectState.collaborators.forEach((mem, idx) => {
    const tag = document.createElement("span");
    tag.className = "member-tag";
    tag.innerHTML = `
      👤 ${mem.name} (${mem.email})
      ${idx > 0 ? `<button class="member-remove-btn" onclick="removeCollaborator(${idx})">✕</button>` : ""}
    `;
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
    pairsData.push({ labelL: "表紙(H1)", labelR: "裏表紙(H4)", pageL: "H1", pageR: "H4", title: "表紙・裏表紙" });

    for (let i = 1; i <= honbunCount; i += 2) {
      const pageA = String(i);
      const pageB = String(i + 1);
      pairsData.push({ labelL: `${pageB} P`, labelR: `${pageA} P`, pageL: pageB, pageR: pageA, title: `${pageA} - ${pageB} P（見開き）` });
    }

    grid.style.direction = "rtl";

  } else {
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

// 🌟 カード要素描画（登録済みリンクのプレビューバッジ表示）
function createCardElement(card) {
  const el = document.createElement("div");
  el.className = "layout-card";
  if (card.layoutType === "spread") el.classList.add("layout-spread");
  if (selectedCardIds.has(card.id)) el.classList.add("selected");

  el.draggable = true;
  el.id = card.id;

  const isChecked = selectedCardIds.has(card.id);
  const checkboxHtml = `<input type="checkbox" class="card-checkbox" ${isChecked ? "checked" : ""}>`;

  let imgHtml = card.thumbnail ? `<img src="${card.thumbnail}" class="card-thumb-img" alt="サムネイル">` : "";
  let statusHtml = card.status && card.status !== "未設定" ? `<span class="card-badge card-badge-status status-${card.status}">${card.status}</span>` : "";

  let linksHtml = "";
  if (card.links && card.links.length > 0) {
    linksHtml = `<div class="card-links-row">` + 
      card.links.map(l => `<a href="${l.url}" target="_blank" onclick="event.stopPropagation();" class="card-link-badge">🔗 ${l.name}</a>`).join("") + 
      `</div>`;
  }

  el.innerHTML = `
    ${checkboxHtml}
    ${imgHtml}
    <div class="card-badges-row">
      <span class="card-badge">${card.category || "未設定"}</span>
      ${statusHtml}
    </div>
    <div class="card-title">${card.title}</div>
    ${linksHtml}
    ${card.assignee ? `<div class="card-footer">👤 ${card.assignee}</div>` : ""}
  `;

  const chk = el.querySelector(".card-checkbox");
  chk.addEventListener("click", (e) => {
    e.stopPropagation();
    if (chk.checked) {
      selectedCardIds.add(card.id);
    } else {
      selectedCardIds.delete(card.id);
    }
    renderGrid();
  });

  el.addEventListener("dragstart", (e) => {
    if (!selectedCardIds.has(card.id)) {
      selectedCardIds.clear();
      selectedCardIds.add(card.id);
    }
    e.dataTransfer.setData("text/plain", JSON.stringify(Array.from(selectedCardIds)));
  });

  el.addEventListener("click", (e) => {
    if (e.target.classList.contains("card-checkbox") || e.target.tagName === "A") return;

    if (e.shiftKey || e.ctrlKey || e.metaKey) {
      if (selectedCardIds.has(card.id)) {
        selectedCardIds.delete(card.id);
      } else {
        selectedCardIds.add(card.id);
      }
      renderGrid();
    } else {
      selectedCardIds.clear();
      selectedCardIds.add(card.id);
      openModal(card);
    }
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
      if (file.type.startsWith("image/") || file.type === "application/pdf") {
        processFileToImage(file, (base64) => {
          pushUndo();
          const newCard = {
            id: "card_" + Date.now(),
            title: file.name.replace(/\.[^/.]+$/, ""),
            page: pageNum,
            category: file.type === "application/pdf" ? "PDF" : "画像",
            status: "未設定",
            layoutType: "normal",
            assignee: "",
            memo: "",
            thumbnail: base64,
            files: [],
            links: []
          };
          projectState.cards.push(newCard);
          saveAndRender();
        });
        return;
      }
    }

    const rawData = e.dataTransfer.getData("text/plain");
    let draggedIds = [];
    try {
      draggedIds = JSON.parse(rawData);
    } catch(err) {
      if (rawData) draggedIds = [rawData];
    }

    if (!draggedIds || draggedIds.length === 0) return;

    const existingCards = projectState.cards.filter(c => c.page === pageNum && !draggedIds.includes(c.id));

    if (existingCards.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
      pendingDropAction = {
        draggedCardIds: draggedIds,
        targetPageNum: pageNum,
        existingCards: existingCards
      };
      document.getElementById("conflictModal").classList.add("active");
    } else {
      pushUndo();
      draggedIds.forEach(id => {
        const card = projectState.cards.find(c => c.id === id);
        if (card) card.page = pageNum;
      });
      selectedCardIds.clear();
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
