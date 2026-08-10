if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

const STORAGE_KEY = 'pagelayout_store';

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
let selectedCardIds = new Set();
let pendingDropAction = null;

document.addEventListener("DOMContentLoaded", () => {
  loadFromLocalStorage();
  initEvents();
  renderProjectDropdown();
  renderGrid();
});

function initEvents() {
  // 1. プロジェクト切替
  const projectSelect = document.getElementById("projectSelect");
  if (projectSelect) {
    projectSelect.addEventListener("change", (e) => {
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
            customStatuses: ["未設定", "初校", "再校", "三校", "四校", "五校", "校了", "責了"],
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
  }

  // 2. プロジェクト削除
  const deleteProjectBtn = document.getElementById("deleteProjectBtn");
  if (deleteProjectBtn) {
    deleteProjectBtn.addEventListener("click", () => {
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
            customStatuses: ["未設定", "初校", "校了"],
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
  }

  // 3. 綴じ方向切り替え
  const bindingSelect = document.getElementById("bindingSelect");
  if (bindingSelect) {
    bindingSelect.addEventListener("change", (e) => {
      pushUndo();
      projectState.binding = e.target.value;
      saveAndRender();
    });
  }

  // 4. 総ページ数切り替え
  const pageSelect = document.getElementById("pageSelect");
  if (pageSelect) {
    pageSelect.addEventListener("change", (e) => {
      pushUndo();
      projectState.totalPages = parseInt(e.target.value, 10);
      saveAndRender();
    });
  }

  // 5. PDF / JPG 出力
  const exportPdfBtn = document.getElementById("exportPdfBtn");
  if (exportPdfBtn) {
    exportPdfBtn.addEventListener("click", () => exportBoardToImage('pdf'));
  }
  const exportJpgBtn = document.getElementById("exportJpgBtn");
  if (exportJpgBtn) {
    exportJpgBtn.addEventListener("click", () => exportBoardToImage('jpg'));
  }

  // 6. JSON 保存 / 復元
  const exportJsonBtn = document.getElementById("exportJsonBtn");
  if (exportJsonBtn) {
    exportJsonBtn.addEventListener("click", () => {
      const jsonStr = JSON.stringify(allProjectsStore, null, 2);
      const blob = new Blob([jsonStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `PageLayout_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  const importJsonInput = document.getElementById("importJsonInput");
  if (importJsonInput) {
    importJsonInput.addEventListener("change", (e) => {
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
  }

  // 7. メンバー招待
  const shareBtn = document.getElementById("shareBtn");
  const inviteModal = document.getElementById("inviteModal");
  if (shareBtn && inviteModal) {
    shareBtn.addEventListener("click", () => {
      document.getElementById("inviteEmail").value = "";
      document.getElementById("inviteMessage").value = "";
      inviteModal.classList.add("active");
    });

    document.getElementById("inviteModalCloseBtn").addEventListener("click", () => inviteModal.classList.remove("active"));
    document.getElementById("inviteCancelBtn").addEventListener("click", () => inviteModal.classList.remove("active"));
    
    document.getElementById("sendInviteBtn").addEventListener("click", () => {
      const email = document.getElementById("inviteEmail").value.trim();
      if (!email) {
        alert("メールアドレスを入力してください。");
        return;
      }
      pushUndo();
      projectState.collaborators.push({ email: email, name: email.split("@")[0] });
      inviteModal.classList.remove("active");
      saveAndRender();
      alert(`「${email}」宛に招待メールを送信しました！`);
    });
  }

  // 8. 背景変更
  const bgBtn = document.getElementById("bgChangeBtn");
  const bgInput = document.getElementById("bgFileInput");
  if (bgBtn && bgInput) {
    bgBtn.addEventListener("click", () => {
      if (projectState.bgImage && confirm("背景画像をリセットしますか？")) {
        pushUndo();
        projectState.bgImage = "";
        saveAndRender();
      } else {
        bgInput.click();
      }
    });

    bgInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        processFileToFastThumbnail(e.target.files[0], 1200, 0.7, (base64) => {
          pushUndo();
          projectState.bgImage = base64;
          saveAndRender();
        });
      }
    });
  }

  // 9. カード追加
  const addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", () => {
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
  }

  // 10. Undo / Redo
  document.getElementById("undoBtn").addEventListener("click", () => executeUndo());
  document.getElementById("redoBtn").addEventListener("click", () => executeRedo());

  // 11. モーダル枠外クリック処理（全モーダル共通）
  document.querySelectorAll(".modal-backdrop").forEach(backdrop => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) {
        backdrop.classList.remove("active");
        currentEditingCard = null;
      }
    });
  });

  document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
  document.getElementById("saveCardBtn").addEventListener("click", saveModalCard);
  document.getElementById("deleteCardBtn").addEventListener("click", deleteModalCard);

  // 12. サムネイルドラッグ＆ドロップ設定（編集モーダル内）
  const dropzone = document.getElementById("thumbDropzone");
  const fileInput = document.getElementById("thumbFileInput");
  if (dropzone && fileInput) {
    dropzone.addEventListener("click", () => fileInput.click());
    dropzone.addEventListener("dragover", (e) => e.preventDefault());
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        processFileToFastThumbnail(e.dataTransfer.files[0], 300, 0.6, (base64) => {
          tempThumbnailBase64 = base64;
          updateModalThumbPreview(base64);
        });
      }
    });

    fileInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        processFileToFastThumbnail(e.target.files[0], 300, 0.6, (base64) => {
          tempThumbnailBase64 = base64;
          updateModalThumbPreview(base64);
        });
      }
    });
  }

  const removeThumbBtn = document.getElementById("removeThumbBtn");
  if (removeThumbBtn) {
    removeThumbBtn.addEventListener("click", () => {
      tempThumbnailBase64 = "";
      updateModalThumbPreview("");
    });
  }
}

// 超高速＆極小軽量化 サムネイル生成関数
function processFileToFastThumbnail(file, maxPx = 250, quality = 0.5, callback) {
  if (!file) { callback(""); return; }

  // PDF処理
  if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
    if (window.pdfjsLib) {
      const fileReader = new FileReader();
      fileReader.onload = function() {
        const typedarray = new Uint8Array(this.result);
        pdfjsLib.getDocument(typedarray).promise.then(pdf => {
          pdf.getPage(1).then(page => {
            const viewport = page.getViewport({ scale: 0.4 });
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            page.render({ canvasContext: context, viewport: viewport }).promise.then(() => {
              // 縮小処理
              const shrinkCanvas = document.createElement('canvas');
              let width = canvas.width;
              let height = canvas.height;
              if (width > maxPx) {
                height *= maxPx / width;
                width = maxPx;
              }
              shrinkCanvas.width = width;
              shrinkCanvas.height = height;
              const sCtx = shrinkCanvas.getContext('2d');
              sCtx.drawImage(canvas, 0, 0, width, height);
              callback(shrinkCanvas.toDataURL("image/jpeg", quality));
            });
          });
        }).catch(err => {
          console.error("PDF render error:", err);
          callback("");
        });
      };
      fileReader.readAsArrayBuffer(file);
      return;
    }
  }

  // 画像処理（高速リサイズ）
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement("canvas");
      let width = img.width;
      let height = img.height;

      if (width > maxPx) {
        height *= maxPx / width;
        width = maxPx;
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      callback(canvas.toDataURL("image/jpeg", quality));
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
    if (removeBtn) removeBtn.style.display = "inline-block";
  } else {
    container.innerHTML = `<span class="thumb-placeholder">画像・PDFをドラッグ＆ドロップ<br>またはクリックして選択</span>`;
    if (removeBtn) removeBtn.style.display = "none";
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

  const pageBadge = document.getElementById("modalPageBadge");
  if (pageBadge) {
    pageBadge.innerText = card.page === "H1" ? "表紙(H1)" : card.page === "H4" ? "裏表紙(H4)" : `${card.page} P`;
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
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allProjectsStore));
  } catch(e) {
    console.error("Storage full or error:", e);
  }
}

function loadFromLocalStorage() {
  const saved = localStorage.getItem(STORAGE_KEY);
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
  
  if (projectState.bgImage) {
    document.body.style.backgroundImage = `url(${projectState.bgImage})`;
  } else {
    document.body.style.backgroundImage = "none";
  }

  const memberList = document.getElementById("memberList");
  if (memberList) {
    memberList.innerHTML = "";
    projectState.collaborators.forEach((mem, idx) => {
      const tag = document.createElement("span");
      tag.className = "member-tag";
      const nameText = idx === 0 ? "あなた (作成者)" : mem.name;
      tag.innerText = `👤 ${nameText}`;
      memberList.appendChild(tag);
    });
  }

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
      pairsData.push({ labelL: `${i+1} P`, labelR: `${i} P`, pageL: String(i+1), pageR: String(i), title: `${i} - ${i+1} P（見開き）` });
    }
  } else {
    pairsData.push({ labelL: "裏表紙(H4)", labelR: "表紙(H1)", pageL: "H4", pageR: "H1", title: "表紙・裏表紙" });
    for (let i = 1; i <= honbunCount; i += 2) {
      pairsData.push({ labelL: `${i} P`, labelR: `${i+1} P`, pageL: String(i), pageR: String(i+1), title: `${i} - ${i+1} P（見開き）` });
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
  const el = document.createElement("div");
  el.className = "layout-card";
  if (card.layoutType === "spread") el.classList.add("layout-spread");
  if (selectedCardIds.has(card.id)) el.classList.add("selected");

  el.draggable = true;
  el.id = card.id;

  const isChecked = selectedCardIds.has(card.id);
  const checkboxHtml = `<input type="checkbox" class="card-checkbox" ${isChecked ? "checked" : ""}>`;
  let imgHtml = card.thumbnail ? `<img src="${card.thumbnail}" class="card-thumb-img" alt="サムネイル">` : "";

  let catText = card.category || "未設定";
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

      // ドロップと同時にカードを表示し、サムネイルが作成されたらすぐに自動再描画
      saveAndRender();

      processFileToFastThumbnail(file, 250, 0.5, (base64) => {
        newCard.thumbnail = base64;
        saveAndRender();
      });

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

function renderProjectDropdown() {
  const select = document.getElementById("projectSelect");
  if (!select) return;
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

// PDF/JPG キャプチャ出力処理
function exportBoardToImage(format) {
  const exportArea = document.getElementById("daiwariGrid");
  if (!exportArea) return;

  alert("画像を生成中です。完了まで数秒お待ちください...");

  if (window.html2canvas) {
    html2canvas(exportArea, { scale: 1.5, useCORS: true }).then(canvas => {
      if (format === 'pdf' && window.jspdf) {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('l', 'mm', 'a4');
        const imgData = canvas.toDataURL('image/jpeg', 0.8);
        pdf.addImage(imgData, 'JPEG', 10, 10, 277, 190);
        pdf.save(`${projectState.title}_台割.pdf`);
      } else {
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/jpeg', 0.8);
        a.download = `${projectState.title}_台割.jpg`;
        a.click();
      }
    }).catch(err => {
      alert("出力エラーが発生しました: " + err);
    });
  }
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
  const undoCount = document.getElementById("undoCount");
  const redoCount = document.getElementById("redoCount");
  const undoBtn = document.getElementById("undoBtn");
  const redoBtn = document.getElementById("redoBtn");

  if (undoCount) undoCount.innerText = undoStack.length;
  if (redoCount) redoCount.innerText = redoStack.length;
  if (undoBtn) undoBtn.classList.toggle("active", undoStack.length > 0);
  if (redoBtn) redoBtn.classList.toggle("active", redoStack.length > 0);
}
