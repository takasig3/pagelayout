if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

// 🌐 完全多言語辞書データ (7言語対応)
const i18nDict = {
  ja: {
    undo: "戻る", redo: "進む", binding: "綴じ方向:", leftBinding: "左開き (カタログ・パンフ)", rightBinding: "右開き (マンガ・同人誌)",
    totalPages: "総ページ数:", invite: "✉️ メンバー招待", bgChange: "🖼️ 背景変更", addCard: "+ 新規カード追加", exportPdf: "PDF出力", exportJpg: "JPG出力",
    exportJson: "保存(JSON)", importJson: "復元(JSON)",
    collaborators: "👥 共同編集メンバー", wakugai: "📦 枠外・未配置カード置き場", chushi: "🛑 中止コース / 未使用",
    editModalTitle: "カードの詳細編集", dropPlaceholder: "画像・PDFをドラッグ＆ドロップ<br>またはクリックして選択", deleteImage: "画像を削除",
    cardTitle: "タイトル・コース名", category: "カテゴリ / エリア", status: "ステータス (進行状況)", layoutStyle: "配置スタイル (重ね/並べ/見開き)",
    styleNormal: "通常 (1P 全幅)", styleSpread: "見開き (2Pにまたがる)", styleStack: "重ねる (縦積み 1段/2段)", styleSide: "並べる (横並び a/b)",
    assignee: "担当者", links: "🔗 関連Webリンク・データフォルダ", addLink: "+ 追加", memo: "詳細メモ・指示事項 （※資料ファイルをここに直接ドロップで添付可能）",
    deleteCard: "カード削除", save: "保存する", inviteTitle: "✉️ 共同編集メンバー招待", inviteEmail: "招待するメンバーのメールアドレス",
    inviteMsg: "挨拶文・招待メッセージ", cancel: "キャンセル", sendInvite: "招待メール送信", conflictTitle: "🔀 移動先の配置方法を選択",
    conflictMsg: "移動先には既にカードが配置されています。どのように配置しますか？", shiftOpt: "➡️ 以降の各ページを後ろに1Pずらす",
    swapOpt: "🔄 カードの位置を入れ替える", stackOpt: "🥞 重ねる (同じページに縦積み)", sideOpt: "⏸️ 並べる (同じページに横並び)",
    spreadLabel: "（見開き）", coverLabel: "表紙・裏表紙", frontCover: "表紙", backCover: "裏表紙",
    badgeImage: "画像", badgePdf: "PDF", badgeUnset: "未設定", youOwner: "あなた (作成者)"
  },
  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:", leftBinding: "Left-bound (Catalog/Brochure)", rightBinding: "Right-bound (Manga/Comic)",
    totalPages: "Total Pages:", invite: "✉️ Invite Member", bgChange: "🖼️ Change BG", addCard: "+ Add Card", exportPdf: "Export PDF", exportJpg: "Export JPG",
    exportJson: "Backup (JSON)", importJson: "Restore (JSON)",
    collaborators: "👥 Collaborators", wakugai: "📦 Unassigned Cards", chushi: "🛑 Unused / Canceled",
    editModalTitle: "Edit Card Details", dropPlaceholder: "Drag & Drop Image/PDF<br>or click to select", deleteImage: "Delete Image",
    cardTitle: "Title / Page Name", category: "Category", status: "Status", layoutStyle: "Layout Style",
    styleNormal: "Normal (Full Page)", styleSpread: "Spread (Across 2 Pages)", styleStack: "Stack (Vertical)", styleSide: "Side by Side (Horizontal)",
    assignee: "Assignee", links: "🔗 Links & Attachments", addLink: "+ Add", memo: "Notes & Instructions (Drop files to attach)",
    deleteCard: "Delete Card", save: "Save", inviteTitle: "✉️ Invite Collaborator", inviteEmail: "Member's Email",
    inviteMsg: "Invitation Message", cancel: "Cancel", sendInvite: "Send Invite", conflictTitle: "🔀 Choose Placement Method",
    conflictMsg: "A card is already present at the destination. How would you like to place it?", shiftOpt: "➡️ Shift subsequent pages back by 1P",
    swapOpt: "🔄 Swap card positions", stackOpt: "🥞 Stack (Same Page Vertical)", sideOpt: "⏸️ Side-by-Side (Same Page Horizontal)",
    spreadLabel: " (Spread)", coverLabel: "Covers", frontCover: "Front Cover", backCover: "Back Cover",
    badgeImage: "Image", badgePdf: "PDF", badgeUnset: "Unset", youOwner: "You (Owner)"
  }
};

let currentLang = "ja";

let allProjectsStore = {
  currentProjectId: "proj_default",
  projects: [
    {
      id: "proj_default",
      title: "新冊子企画",
      totalPages: 24,
      binding: "left",
      bgImage: "",
      collaborators: [{ email: "owner@company.com", name: "あなた (作成者)" }],
      customStatuses: ["未設定", "初校", "再校", "三校", "四校", "五校", "校了", "責了", "ネーム", "ラフ", "線画", "素材待ち", "確認中"],
      cards: []
    }
  ]
};

let projectState = allProjectsStore.projects[0];
let undoStack = [];
let redoStack = [];
let currentEditingCard = null;
let tempThumbnailBase64 = "";
let tempFilesList = [];
let tempLinksList = [];
let tempChatsList = [];
let selectedCardIds = new Set();
let pendingDropAction = null;

document.addEventListener("DOMContentLoaded", () => {
  loadFromLocalStorage();
  initEvents();
  renderProjectDropdown();
  renderGrid();
  applyLanguage(currentLang);
});

function applyLanguage(lang) {
  currentLang = lang;
  const dict = i18nDict[lang] || i18nDict["ja"];
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.innerHTML = dict[key];
  });
}

function initEvents() {
  document.getElementById("langSelect").addEventListener("change", (e) => {
    applyLanguage(e.target.value);
    renderGrid();
  });

  document.getElementById("projectSelect").addEventListener("change", (e) => {
    const val = e.target.value;
    if (val === "__add_new_project__") {
      const pTitle = prompt("新しいプロジェクト名を入力してください:", "新冊子企画");
      if (pTitle && pTitle.trim() !== "") {
        const newProj = {
          id: "proj_" + Date.now(),
          title: pTitle.trim(),
          totalPages: 24,
          binding: "left",
          bgImage: "",
          collaborators: [{ email: "owner@company.com", name: "あなた (作成者)" }],
          customStatuses: ["未設定", "初校", "再校", "三校", "四校", "五校", "校了", "責了", "ネーム", "ラフ", "線画", "素材待ち", "確認中"],
          cards: []
        };
        allProjectsStore.projects.push(newProj);
        allProjectsStore.currentProjectId = newProj.id;
        projectState = newProj;
        saveAndRender();
        renderProjectDropdown();
      } else {
        e.target.value = allProjectsStore.currentProjectId;
      }
    } else {
      allProjectsStore.currentProjectId = val;
      projectState = allProjectsStore.projects.find(p => p.id === val) || allProjectsStore.projects[0];
      saveAndRender();
    }
  });

  document.getElementById("deleteProjectBtn").addEventListener("click", () => {
    if (confirm(`プロジェクト「${projectState.title}」を削除しますか？`)) {
      pushUndo();
      allProjectsStore.projects = allProjectsStore.projects.filter(p => p.id !== projectState.id);
      if (allProjectsStore.projects.length === 0) {
        const defaultProj = {
          id: "proj_" + Date.now(),
          title: "新冊子企画",
          totalPages: 24,
          binding: "left",
          bgImage: "",
          collaborators: [{ email: "owner@company.com", name: "あなた (作成者)" }],
          customStatuses: ["未設定", "初校", "再校", "三校", "四校", "五校", "校了", "責了", "ネーム", "ラフ", "線画", "素材待ち", "確認中"],
          cards: []
        };
        allProjectsStore.projects.push(defaultProj);
      }
      allProjectsStore.currentProjectId = allProjectsStore.projects[0].id;
      projectState = allProjectsStore.projects[0];
      saveAndRender();
      renderProjectDropdown();
    }
  });

  // モーダル背景（枠外）クリックで閉じる処理を追加
  document.querySelectorAll(".modal-backdrop").forEach(backdrop => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) {
        backdrop.classList.remove("active");
        currentEditingCard = null;
      }
    });
  });

  document.getElementById("exportJsonBtn").addEventListener("click", () => {
    const jsonStr = JSON.stringify(allProjectsStore);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `PageLayout_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("importJsonInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const importedData = JSON.parse(evt.target.result);
        if (importedData && importedData.projects) {
          allProjectsStore = importedData;
          projectState = allProjectsStore.projects.find(p => p.id === allProjectsStore.currentProjectId) || allProjectsStore.projects[0];
          saveAndRender();
          renderProjectDropdown();
          alert("データを正常に復元しました。");
        }
      } catch (err) {
        alert("JSONファイルの読み込みに失敗しました。");
      }
    };
    reader.readAsText(file);
  });

  document.getElementById("projectTitleWrapper").addEventListener("click", () => {
    const newTitle = prompt("新しいプロジェクト名を入力してください:", projectState.title);
    if (newTitle && newTitle.trim() !== "") {
      pushUndo();
      projectState.title = newTitle.trim();
      saveAndRender();
      renderProjectDropdown();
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
        status: "未設定",
        layoutType: "normal",
        assignee: "",
        memo: "",
        thumbnail: "",
        files: [],
        links: [],
        chats: []
      };
      projectState.cards.push(newCard);
      saveAndRender();
    }
  });

  document.getElementById("undoBtn").addEventListener("click", () => executeUndo());
  document.getElementById("redoBtn").addEventListener("click", () => executeRedo());

  document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
  document.getElementById("saveCardBtn").addEventListener("click", saveModalCard);
  document.getElementById("deleteCardBtn").addEventListener("click", deleteModalCard);

  const dropzone = document.getElementById("thumbDropzone");
  const fileInput = document.getElementById("thumbFileInput");

  dropzone.addEventListener("click", () => fileInput.click());
  dropzone.addEventListener("dragover", (e) => e.preventDefault());
  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFileToImage(e.dataTransfer.files[0], (base64) => {
        tempThumbnailBase64 = base64;
        updateModalThumbPreview(base64);
      });
    }
  });

  fileInput.addEventListener("change", (e) => {
    if (e.target.files && e.target.files[0]) {
      processFileToImage(e.target.files[0], (base64) => {
        tempThumbnailBase64 = base64;
        updateModalThumbPreview(base64);
      });
    }
  });

  document.getElementById("removeThumbBtn").addEventListener("click", () => {
    tempThumbnailBase64 = "";
    updateModalThumbPreview("");
  });
}

function renderProjectDropdown() {
  const select = document.getElementById("projectSelect");
  select.innerHTML = "";

  allProjectsStore.projects.forEach(p => {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.innerText = p.title || "無題のプロジェクト";
    if (p.id === allProjectsStore.currentProjectId) opt.selected = true;
    select.appendChild(opt);
  });

  const addOpt = document.createElement("option");
  addOpt.value = "__add_new_project__";
  addOpt.innerText = "+ 新規プロジェクト作成...";
  select.appendChild(addOpt);
}

// 🌟 軽量サムネイル生成処理（動作軽量化）
function processFileToImage(file, callback) {
  if (!file) { callback(""); return; }

  // PDF処理
  if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
    if (window.pdfjsLib) {
      const fileReader = new FileReader();
      fileReader.onload = function() {
        const typedarray = new Uint8Array(this.result);
        pdfjsLib.getDocument(typedarray).promise.then(pdf => {
          pdf.getPage(1).then(page => {
            const viewport = page.getViewport({ scale: 0.6 }); // スケールを落として高速・軽量化
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            page.render({ canvasContext: context, viewport: viewport }).promise.then(() => {
              callback(canvas.toDataURL("image/jpeg", 0.6));
            });
          });
        });
      };
      fileReader.readAsArrayBuffer(file);
      return;
    }
  }

  // 画像処理（軽量リサイズ）
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement("canvas");
      const MAX_WIDTH = 320; // 320pxに縮小してメモリ削減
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
      callback(canvas.toDataURL("image/jpeg", 0.6)); // 画質0.6で容量圧縮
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
    container.innerHTML = `<span class="thumb-placeholder" data-i18n="dropPlaceholder">画像・PDFをドラッグ＆ドロップ<br>またはクリックして選択</span>`;
    applyLanguage(currentLang);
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
  document.getElementById("editLayoutType").value = card.layoutType || "normal";

  const dict = i18nDict[currentLang] || i18nDict["ja"];
  const pageBadge = document.getElementById("modalPageBadge");
  if (pageBadge) {
    pageBadge.innerText = card.page === "H1" ? `${dict.frontCover || "表紙"}(H1)` : card.page === "H4" ? `${dict.backCover || "裏表紙"}(H4)` : `${card.page} P`;
  }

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
  currentEditingCard.status = document.getElementById("editStatus").value || "未設定";
  currentEditingCard.layoutType = document.getElementById("editLayoutType").value || "normal";
  currentEditingCard.assignee = document.getElementById("editAssignee").value.trim() || "";
  currentEditingCard.memo = document.getElementById("editMemo").value.trim();
  currentEditingCard.thumbnail = tempThumbnailBase64; // サムネイル更新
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
  localStorage.setItem("pagelayout_store", JSON.stringify(allProjectsStore));
}

function loadFromLocalStorage() {
  const saved = localStorage.getItem("pagelayout_store");
  if (saved) {
    try {
      allProjectsStore = JSON.parse(saved);
      const activeProj = allProjectsStore.projects.find(p => p.id === allProjectsStore.currentProjectId);
      if (activeProj) projectState = activeProj;
      else projectState = allProjectsStore.projects[0];
    } catch (e) { console.error(e); }
  }
}

function saveAndRender() {
  saveToLocalStorage();
  renderGrid();
}

function renderGrid() {
  document.getElementById("projectTitle").innerText = projectState.title || "📖 PageLayout";
  const dict = i18nDict[currentLang] || i18nDict["ja"];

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
    pairsData.push({ labelL: `${dict.frontCover || "表紙"}(H1)`, labelR: `${dict.backCover || "裏表紙"}(H4)`, pageL: "H1", pageR: "H4", title: dict.coverLabel || "表紙・裏表紙" });
    for (let i = 1; i <= honbunCount; i += 2) {
      pairsData.push({ labelL: `${i+1} P`, labelR: `${i} P`, pageL: String(i+1), pageR: String(i), title: `${i} - ${i+1} P${dict.spreadLabel || "（見開き）"}` });
    }
  } else {
    pairsData.push({ labelL: `${dict.backCover || "裏表紙"}(H4)`, labelR: `${dict.frontCover || "表紙"}(H1)`, pageL: "H4", pageR: "H1", title: dict.coverLabel || "表紙・裏表紙" });
    for (let i = 1; i <= honbunCount; i += 2) {
      pairsData.push({ labelL: `${i} P`, labelR: `${i+1} P`, pageL: String(i), pageR: String(i+1), title: `${i} - ${i+1} P${dict.spreadLabel || "（見開き）"}` });
    }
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
  matched.forEach(c => {
    box.appendChild(createCardElement(c));
  });

  return box;
}

function createCardElement(card) {
  const dict = i18nDict[currentLang] || i18nDict["ja"];
  const el = document.createElement("div");
  el.className = "layout-card";
  if (card.layoutType === "spread") el.classList.add("layout-spread");
  if (selectedCardIds.has(card.id)) el.classList.add("selected");

  el.draggable = true;
  el.id = card.id;

  const isChecked = selectedCardIds.has(card.id);
  const checkboxHtml = `<input type="checkbox" class="card-checkbox" ${isChecked ? "checked" : ""}>`;

  // カードサムネイル表示
  let imgHtml = card.thumbnail ? `<img src="${card.thumbnail}" class="card-thumb-img" alt="サムネイル">` : "";

  let catText = card.category || "未設定";
  if (catText === "画像") catText = dict.badgeImage || "画像";
  else if (catText === "PDF" || catText === "ファイル") catText = dict.badgePdf || "PDF";

  let statusHtml = card.status && card.status !== "未設定" ? `<span class="card-badge card-badge-status">${card.status}</span>` : "";

  el.innerHTML = `
    ${checkboxHtml}
    ${imgHtml}
    <div class="card-badges-row">
      <span class="card-badge">${catText}</span>
      ${statusHtml}
    </div>
    <div class="card-title">${card.title}</div>
  `;

  const chk = el.querySelector(".card-checkbox");
  chk.addEventListener("click", (e) => {
    e.stopPropagation();
    if (chk.checked) selectedCardIds.add(card.id);
    else selectedCardIds.delete(card.id);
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
    if (e.target.classList.contains("card-checkbox")) return;
    openModal(card);
  });

  return el;
}

function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);

  element.addEventListener("dragover", (e) => {
    e.preventDefault();
    e.stopPropagation();
  });

  element.addEventListener("drop", (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      pushUndo();

      const isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");

      const newCard = {
        id: "card_" + Date.now(),
        title: file.name.replace(/\.[^/.]+$/, ""),
        page: pageNum,
        category: isPdf ? "PDF" : "画像",
        status: "未設定",
        layoutType: "normal",
        assignee: "",
        memo: "",
        thumbnail: "",
        files: [],
        links: [],
        chats: []
      };

      projectState.cards.push(newCard);

      processFileToImage(file, (base64) => {
        newCard.thumbnail = base64;
        saveAndRender();
      });

      saveAndRender();
      return;
    }

    const rawData = e.dataTransfer.getData("text/plain");
    let draggedIds = [];
    try { draggedIds = JSON.parse(rawData); } catch(err) { if (rawData) draggedIds = [rawData]; }

    if (!draggedIds || draggedIds.length === 0) return;

    pushUndo();
    draggedIds.forEach(id => {
      const card = projectState.cards.find(c => c.id === id);
      if (card) card.page = pageNum;
    });
    selectedCardIds.clear();
    saveAndRender();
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
  projectState = JSON.parse(undoStack.pop());
  saveAndRender();
}

function executeRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(projectState));
  projectState = JSON.parse(redoStack.pop());
  saveAndRender();
}

function updateHistoryUI() {
  document.getElementById("undoCount").innerText = undoStack.length;
  document.getElementById("redoCount").innerText = redoStack.length;
  document.getElementById("undoBtn").classList.toggle("active", undoStack.length > 0);
  document.getElementById("redoBtn").classList.toggle("active", redoStack.length > 0);
}
