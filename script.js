if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

const STORAGE_KEY = 'pagelayout_store';

const i18nDict = {
  ja: {
    undo: "戻る", redo: "進む", binding: "綴じ方向:", leftBinding: "左開き (カタログ・パンフ)", rightBinding: "右開き (マンガ・同人誌)",
    totalPages: "総ページ数:", invite: "✉️ メンバー招待", bgChange: "🖼️ 背景変更", addCard: "+ 新規カード追加", exportPdf: "PDF出力", exportJpg: "JPG出力",
    exportJson: "保存(JSON)", importJson: "復元(JSON)", sortModalBtn: "📋 ページ順変更",
    collaborators: "👥 共同編集メンバー", wakugai: "📦 枠外・未配置カード置き場", chushi: "🛑 中止コース / 未使用",
    editModalTitle: "カードの詳細編集", dropPlaceholder: "画像・PDFをドラッグ＆ドロップ<br>またはクリックして選択", deleteImage: "画像を削除",
    cardTitle: "タイトル・ファイル名", category: "カテゴリ / エリア", status: "ステータス (進行状況)", layoutStyle: "配置スタイル (重ね/見開き)",
    styleNormal: "通常 (1P 全幅)", styleSpread: "見開き (2Pにまたがる)", styleStack: "重ねる (縦積み)",
    assignee: "担当者", links: "🔗 関連Webリンク・データフォルダ", addLink: "+ 追加", memo: "詳細メモ・指示事項 （※資料ファイルをここに直接ドロップで添付可能）",
    chat: "💬 チャット・コメントスレッド", send: "送信", deleteCard: "カード削除", save: "保存する",
    inviteTitle: "✉️ 共同編集メンバー招待", inviteEmail: "招待するメンバーのメールアドレス", inviteMsg: "挨拶文・招待メッセージ", cancel: "キャンセル", sendInvite: "招待メール送信",
    conflictTitle: "🔀 移動先の配置方法を選択", conflictMsg: "移動先には既にカードが配置されています。どのように配置しますか？",
    shiftOpt: "➡️ 以降の各ページを後ろにずらす", swapOpt: "🔄 カードの位置を入れ替える", stackOpt: "🥞 重ねる (同じページに縦積み)",
    coverLabel: "表紙・裏表紙", frontCover: "表紙", backCover: "裏表紙", spreadLabel: " (見開き)", youOwner: "あなた (作成者)",
    statusUnset: "未設定", statusRough: "ラフ", status1st: "初校", status2nd: "再校", statusCheck: "責了", statusDone: "校了",
    sortModalTitle: "📋 リスト表示でページ順を並び替え", sortModalDesc: "行を上下にドラッグ＆ドロップ、または右側のボタンで順序を入れ替えてください。",
    sortSaveBtn: "順序を確定する", emptyPageTitle: "(空白ページ)", btnUp: "▲ 上へ", btnDown: "▼ 下へ", spreadTag: "[見開き]", blankThumb: "白紙"
  },
  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:", leftBinding: "Left-bound (Brochure)", rightBinding: "Right-bound (Manga)",
    totalPages: "Total Pages:", invite: "✉️ Invite Member", bgChange: "🖼️ Change BG", addCard: "+ Add Card", exportPdf: "Export PDF", exportJpg: "Export JPG",
    exportJson: "Backup(JSON)", importJson: "Restore(JSON)", sortModalBtn: "📋 Change Order",
    collaborators: "👥 Collaborators", wakugai: "📦 Unassigned Cards", chushi: "🛑 Canceled",
    editModalTitle: "Card Details", dropPlaceholder: "Drag & Drop Image/PDF<br>or click to select", deleteImage: "Delete Image",
    cardTitle: "Title / File Name", category: "Category", status: "Status", layoutStyle: "Layout Style",
    styleNormal: "Normal (Full Page)", styleSpread: "Spread (2 Pages)", styleStack: "Stack (Vertical)",
    assignee: "Assignee", links: "🔗 Links", addLink: "+ Add", memo: "Notes (Drop files to attach)",
    chat: "💬 Comments Thread", send: "Send", deleteCard: "Delete Card", save: "Save",
    inviteTitle: "✉️ Invite Member", inviteEmail: "Email", inviteMsg: "Message", cancel: "Cancel", sendInvite: "Send Invite",
    conflictTitle: "🔀 Choose Placement", conflictMsg: "A card already exists at the destination.",
    shiftOpt: "➡️ Shift pages back", swapOpt: "🔄 Swap card positions", stackOpt: "🥞 Stack vertically",
    coverLabel: "Covers", frontCover: "Front Cover", backCover: "Back Cover", spreadLabel: " (Spread)", youOwner: "You (Owner)",
    statusUnset: "Unset", statusRough: "Draft", status1st: "1st Proof", status2nd: "2nd Proof", statusCheck: "Approved w/ Changes", statusDone: "Approved",
    sortModalTitle: "📋 Reorder Pages in List View", sortModalDesc: "Drag & drop rows or use arrow buttons to reorder pages.",
    sortSaveBtn: "Save Order", emptyPageTitle: "(Blank Page)", btnUp: "▲ Up", btnDown: "▼ Down", spreadTag: "[Spread]", blankThumb: "Blank"
  },
  fr: {
    undo: "Annuler", redo: "Rétablir", binding: "Reliure:", leftBinding: "Reliure Gauche", rightBinding: "Reliure Droite",
    totalPages: "Total Pages:", invite: "✉️ Inviter", bgChange: "🖼️ Arrière-plan", addCard: "+ Carte", exportPdf: "Exporter PDF", exportJpg: "Exporter JPG",
    exportJson: "Sauvegarder", importJson: "Restaurer", sortModalBtn: "📋 Modifier l'ordre",
    collaborators: "👥 Collaborateurs", wakugai: "📦 Non assignées", chushi: "🛑 Annulé",
    editModalTitle: "Détails de la carte", dropPlaceholder: "Glisser-déposer Image/PDF<br>ou cliquer", deleteImage: "Supprimer",
    cardTitle: "Titre / Nom du fichier", category: "Catégorie", status: "Statut", layoutStyle: "Style",
    styleNormal: "Normal", styleSpread: "Double page", styleStack: "Empiler", assignee: "Assigné à", links: "🔗 Liens", addLink: "+ Ajouter",
    memo: "Notes (Déposez des fichiers)", chat: "💬 Commentaires", send: "Envoyer", deleteCard: "Supprimer", save: "Enregistrer",
    inviteTitle: "✉️ Inviter un membre", inviteEmail: "E-mail", inviteMsg: "Message", cancel: "Annuler", sendInvite: "Envoyer",
    conflictTitle: "🔀 Choisir le placement", conflictMsg: "Une carte est déjà présente.",
    shiftOpt: "➡️ Décaler", swapOpt: "🔄 Échanger", stackOpt: "🥞 Empiler",
    coverLabel: "Couverture", frontCover: "Couverture", backCover: "Quatrième de couverture", spreadLabel: " (Double page)", youOwner: "Vous (Propriétaire)",
    statusUnset: "Non défini", statusRough: "Brouillon", status1st: "1ère Épreuve", status2nd: "2ème Épreuve", statusCheck: "Validé sous réserve", statusDone: "Validé",
    sortModalTitle: "📋 Réordonner en vue liste", sortModalDesc: "Glissez-déposez les lignes ou utilisez les boutons.",
    sortSaveBtn: "Enregistrer l'ordre", emptyPageTitle: "(Page blanche)", btnUp: "▲ Haut", btnDown: "▼ Bas", spreadTag: "[Double]", blankThumb: "Vide"
  },
  de: {
    undo: "Rückgängig", redo: "Wiederholen", binding: "Bindung:", leftBinding: "Linksgebunden", rightBinding: "Rechtsgebunden",
    totalPages: "Gesamtseiten:", invite: "✉️ Einladen", bgChange: "🖼️ Hintergrund", addCard: "+ Karte", exportPdf: "PDF Export", exportJpg: "JPG Export",
    exportJson: "Sichern", importJson: "Wiederherstellen", sortModalBtn: "📋 Reihenfolge ändern",
    collaborators: "👥 Mitarbeiter", wakugai: "📦 Nicht zugewiesen", chushi: "🛑 Storniert",
    editModalTitle: "Karte bearbeiten", dropPlaceholder: "Bild/PDF ablegen<br>oder klicken", deleteImage: "Bild löschen",
    cardTitle: "Titel / Dateiname", category: "Kategorie", status: "Status", layoutStyle: "Layout-Stil",
    styleNormal: "Normal", styleSpread: "Doppelseite", styleStack: "Stapeln", assignee: "Zugewiesen an", links: "🔗 Links", addLink: "+ Hinzufügen",
    memo: "Notizen (Dateien ablegen)", chat: "💬 Kommentare", send: "Senden", deleteCard: "Löschen", save: "Speichern",
    inviteTitle: "✉️ Mitglied einladen", inviteEmail: "E-Mail", inviteMsg: "Nachricht", cancel: "Abbrechen", sendInvite: "Senden",
    conflictTitle: "🔀 Platzierung wählen", conflictMsg: "Eine Karte ist bereits vorhanden.",
    shiftOpt: "➡️ Verschieben", swapOpt: "🔄 Positionen tauschen", stackOpt: "🥞 Stapeln",
    coverLabel: "Umschlag", frontCover: "Vorderseite", backCover: "Rückseite", spreadLabel: " (Doppelseite)", youOwner: "Sie (Eigentümer)",
    statusUnset: "Nicht festgelegt", statusRough: "Entwurf", status1st: "1. Korrektur", status2nd: "2. Korrektur", statusCheck: "Freigabe m.Ä.", statusDone: "Freigegeben",
    sortModalTitle: "📋 Reihenfolge in Listenansicht ändern", sortModalDesc: "Zeilen ziehen & ablegen oder Schaltflächen nutzen.",
    sortSaveBtn: "Speichern", emptyPageTitle: "(Leere Seite)", btnUp: "▲ Hoch", btnDown: "▼ Runter", spreadTag: "[Doppel]", blankThumb: "Leer"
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
      binding: "right",
      bgImage: "",
      collaborators: [{ email: "owner@company.com", name: "あなた (作成者)" }],
      customStatuses: ["未設定", "ラフ", "初校", "再校", "責了", "校了"],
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
let tempSortItemsList = [];
let draggedSortIndex = null;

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

function getTranslatedStatus(statusKey) {
  const dict = i18nDict[currentLang] || i18nDict["ja"];
  const map = {
    "未設定": dict.statusUnset || "未設定",
    "ラフ": dict.statusRough || "ラフ",
    "初校": dict.status1st || "初校",
    "再校": dict.status2nd || "再校",
    "責了": dict.statusCheck || "責了",
    "校了": dict.statusDone || "校了"
  };
  return map[statusKey] || statusKey;
}

function initEvents() {
  document.getElementById("langSelect").addEventListener("change", (e) => {
    applyLanguage(e.target.value);
    renderGrid();
  });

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
            binding: "right",
            bgImage: "",
            collaborators: [{ email: "owner@company.com", name: "あなた (作成者)" }],
            customStatuses: ["未設定", "ラフ", "初校", "再校", "責了", "校了"],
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

  document.getElementById("deleteProjectBtn").addEventListener("click", () => {
    if (confirm(`プロジェクト「${projectState.title}」を削除しますか？`)) {
      pushUndo();
      allProjectsStore.projects = allProjectsStore.projects.filter(p => p.id !== projectState.id);
      if (allProjectsStore.projects.length === 0) {
        const defaultProj = {
          id: "proj_" + Date.now(),
          title: "新冊子企画",
          totalPages: 24,
          binding: "right",
          bgImage: "",
          collaborators: [{ email: "owner@company.com", name: "あなた (作成者)" }],
          customStatuses: ["未設定", "ラフ", "初校", "再校", "責了", "校了"],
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

  document.getElementById("bindingSelect").addEventListener("change", (e) => {
    pushUndo();
    projectState.binding = e.target.value;
    saveAndRender();
  });

  document.getElementById("pageSelect").addEventListener("change", (e) => {
    pushUndo();
    projectState.totalPages = parseInt(e.target.value, 10);
    saveAndRender();
  });

  document.getElementById("openSortModalBtn").addEventListener("click", openSortModal);
  document.getElementById("sortModalCloseBtn").addEventListener("click", () => document.getElementById("sortModal").classList.remove("active"));
  document.getElementById("sortCancelBtn").addEventListener("click", () => document.getElementById("sortModal").classList.remove("active"));
  document.getElementById("sortSaveBtn").addEventListener("click", saveSortedCards);

  document.getElementById("editStatus").addEventListener("change", (e) => {
    if (e.target.value === "__add_new_status__") {
      const newSt = prompt("新しいステータス名を入力してください:");
      if (newSt && newSt.trim() !== "") {
        const cleanSt = newSt.trim();
        if (!projectState.customStatuses.includes(cleanSt)) {
          projectState.customStatuses.push(cleanSt);
        }
        populateStatusOptions(cleanSt);
      } else {
        e.target.value = currentEditingCard ? currentEditingCard.status || "未設定" : "未設定";
      }
    }
  });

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

  document.getElementById("sendChatBtn").addEventListener("click", () => {
    const userInput = document.getElementById("chatUserInput");
    const msgInput = document.getElementById("chatMsgInput");
    const user = userInput.value.trim() || "担当者";
    const msg = msgInput.value.trim();
    if (!msg) return;

    const now = new Date();
    const timeStr = `${now.getMonth()+1}/${now.getDate()} ${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;

    tempChatsList.push({ user: user, msg: msg, time: timeStr });
    msgInput.value = "";
    renderChatThread();
  });

  document.getElementById("prevPageBtn").addEventListener("click", () => navigateCardByPageOrder(-1));
  document.getElementById("nextPageBtn").addEventListener("click", () => navigateCardByPageOrder(1));

  document.getElementById("conflictShiftBtn").addEventListener("click", () => executeConflictAction("shift"));
  document.getElementById("conflictSwapBtn").addEventListener("click", () => executeConflictAction("swap"));
  document.getElementById("conflictStackBtn").addEventListener("click", () => executeConflictAction("stack"));
  document.getElementById("conflictModalCloseBtn").addEventListener("click", () => {
    document.getElementById("conflictModal").classList.remove("active");
  });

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

  const dropzone = document.getElementById("thumbDropzone");
  const fileInput = document.getElementById("thumbFileInput");
  dropzone.addEventListener("click", () => fileInput.click());
  dropzone.addEventListener("dragover", (e) => e.preventDefault());
  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFileToFastThumbnail(e.dataTransfer.files[0], 1600, 0.9, (base64) => {
        tempThumbnailBase64 = base64;
        updateModalThumbPreview(base64);
      });
    }
  });

  fileInput.addEventListener("change", (e) => {
    if (e.target.files && e.target.files[0]) {
      processFileToFastThumbnail(e.target.files[0], 1600, 0.9, (base64) => {
        tempThumbnailBase64 = base64;
        updateModalThumbPreview(base64);
      });
    }
  });

  document.getElementById("removeThumbBtn").addEventListener("click", () => {
    tempThumbnailBase64 = "";
    updateModalThumbPreview("");
  });

  document.getElementById("undoBtn").addEventListener("click", () => executeUndo());
  document.getElementById("redoBtn").addEventListener("click", () => executeRedo());

  document.getElementById("exportPdfBtn").addEventListener("click", () => exportBoardToImage('pdf'));
  document.getElementById("exportJpgBtn").addEventListener("click", () => exportBoardToImage('jpg'));

  document.getElementById("exportJsonBtn").addEventListener("click", () => {
    const jsonStr = JSON.stringify(allProjectsStore, null, 2);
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
        processFileToFastThumbnail(e.target.files[0], 1600, 0.8, (base64) => {
          pushUndo();
          projectState.bgImage = base64;
          saveAndRender();
        });
      }
    });
  }

  const addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", () => {
      const title = prompt("追加するカード名を入力してください:", "新規カード");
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
}

// 📋 リスト形式並び替えモーダル（完全多言語対応）
function openSortModal() {
  const total = projectState.totalPages;
  const dict = i18nDict[currentLang] || i18nDict["ja"];
  tempSortItemsList = [];

  const h1Card = projectState.cards.find(c => c.page === 'H1');
  tempSortItemsList.push({
    pageLabel: `${dict.frontCover}(H1)`,
    card: h1Card || null
  });

  const honbunCount = total - 2;
  for (let p = 1; p <= honbunCount; p++) {
    const existingSpread = projectState.cards.find(c => c.page === String(p) && c.layoutType === 'spread');
    const existingNormal = projectState.cards.find(c => c.page === String(p) && c.layoutType !== 'spread');

    if (existingSpread) {
      tempSortItemsList.push({
        pageLabel: `${p}-${p+1}P${dict.spreadLabel}`,
        card: existingSpread
      });
      p++;
    } else if (existingNormal) {
      tempSortItemsList.push({
        pageLabel: `${p}P`,
        card: existingNormal
      });
    } else {
      tempSortItemsList.push({
        pageLabel: `${p}P`,
        card: null
      });
    }
  }

  const h4Card = projectState.cards.find(c => c.page === 'H4');
  tempSortItemsList.push({
    pageLabel: `${dict.backCover}(H4)`,
    card: h4Card || null
  });

  renderSortListUI();
  document.getElementById("sortModal").classList.add("active");
}

function renderSortListUI() {
  const container = document.getElementById("sortableCardList");
  const dict = i18nDict[currentLang] || i18nDict["ja"];
  container.innerHTML = "";

  tempSortItemsList.forEach((item, idx) => {
    const row = document.createElement("div");
    row.className = "sort-item";
    row.draggable = true;
    row.dataset.index = idx;

    const card = item.card;
    const isBlank = !card;

    let thumbHtml = isBlank 
      ? `<div class="sort-thumb-empty">${dict.blankThumb}</div>` 
      : (card.thumbnail ? `<img src="${card.thumbnail}" class="sort-thumb-mini">` : `<div class="sort-thumb-empty">${dict.blankThumb}</div>`);

    let titleText = isBlank ? dict.emptyPageTitle : card.title;

    row.innerHTML = `
      <div class="sort-item-info">
        <span class="sort-page-tag ${isBlank ? 'empty-tag' : ''}">${item.pageLabel}</span>
        ${thumbHtml}
        <strong>${titleText}</strong>
        ${card && card.layoutType === 'spread' ? `<span style="color:#ff9f43; font-weight:bold;">${dict.spreadTag}</span>` : ''}
      </div>
      <div class="sort-item-actions">
        <button class="sort-btn" onclick="moveSortItem(${idx}, -1)">${dict.btnUp}</button>
        <button class="sort-btn" onclick="moveSortItem(${idx}, 1)">${dict.btnDown}</button>
      </div>
    `;

    row.addEventListener("dragstart", (e) => {
      draggedSortIndex = idx;
      row.classList.add("dragging");
    });

    row.addEventListener("dragend", () => {
      row.classList.remove("dragging");
    });

    row.addEventListener("dragover", (e) => {
      e.preventDefault();
    });

    row.addEventListener("drop", (e) => {
      e.preventDefault();
      if (draggedSortIndex !== null && draggedSortIndex !== idx) {
        const movedItem = tempSortItemsList.splice(draggedSortIndex, 1)[0];
        tempSortItemsList.splice(idx, 0, movedItem);
        draggedSortIndex = null;
        renderSortListUI();
      }
    });

    container.appendChild(row);
  });
}

window.moveSortItem = function(idx, direction) {
  const targetIdx = idx + direction;
  if (targetIdx < 0 || targetIdx >= tempSortItemsList.length) return;
  const temp = tempSortItemsList[idx];
  tempSortItemsList[idx] = tempSortItemsList[targetIdx];
  tempSortItemsList[targetIdx] = temp;
  renderSortListUI();
};

function saveSortedCards() {
  pushUndo();
  let currentPageNum = 1;

  tempSortItemsList.forEach((item) => {
    const card = item.card;
    const label = item.pageLabel;

    if (card) {
      if (label.includes('H1')) {
        card.page = 'H1';
      } else if (label.includes('H4')) {
        card.page = 'H4';
      } else {
        card.page = String(currentPageNum);
      }
    }

    if (!label.includes('H1') && !label.includes('H4')) {
      if (card && card.layoutType === 'spread') {
        currentPageNum += 2;
      } else {
        currentPageNum += 1;
      }
    }
  });

  document.getElementById("sortModal").classList.remove("active");
  saveAndRender();
}

function processFileToFastThumbnail(file, maxPx = 1400, quality = 0.85, callback) {
  if (!file) { callback(""); return; }

  if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
    if (window.pdfjsLib) {
      const fileReader = new FileReader();
      fileReader.onload = function() {
        const typedarray = new Uint8Array(this.result);
        pdfjsLib.getDocument(typedarray).promise.then(pdf => {
          pdf.getPage(1).then(page => {
            const viewport = page.getViewport({ scale: 2.0 });
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            page.render({ canvasContext: context, viewport: viewport }).promise.then(() => {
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
    container.innerHTML = `<img src="${base64}" alt="プレビュー画像">`;
    if (removeBtn) removeBtn.style.display = "inline-block";
  } else {
    const dict = i18nDict[currentLang] || i18nDict["ja"];
    container.innerHTML = `<span class="thumb-placeholder">${dict.dropPlaceholder}</span>`;
    if (removeBtn) removeBtn.style.display = "none";
  }
}

function populateStatusOptions(selectedVal) {
  const select = document.getElementById("editStatus");
  select.innerHTML = "";

  const defaultStatuses = ["未設定", "ラフ", "初校", "再校", "責了", "校了"];
  const allStatuses = Array.from(new Set([...defaultStatuses, ...(projectState.customStatuses || [])]));

  allStatuses.forEach(st => {
    const opt = document.createElement("option");
    opt.value = st;
    opt.innerText = getTranslatedStatus(st);
    if (st === selectedVal) opt.selected = true;
    select.appendChild(opt);
  });

  const addOpt = document.createElement("option");
  addOpt.value = "__add_new_status__";
  addOpt.innerText = "+ 新規ステータス追加...";
  select.appendChild(addOpt);
}

function openModal(card) {
  currentEditingCard = card;
  tempThumbnailBase64 = card.thumbnail || "";
  tempFilesList = card.files ? [...card.files] : [];
  tempLinksList = card.links ? [...card.links] : [];
  tempChatsList = card.chats ? [...card.chats] : [];

  document.getElementById("editCardId").value = card.id;
  document.getElementById("editTitle").value = card.title || "";
  document.getElementById("editCategory").value = card.category || "";
  document.getElementById("editAssignee").value = card.assignee || "";
  document.getElementById("editMemo").value = card.memo || "";
  document.getElementById("editLayoutType").value = card.layoutType || "normal";

  populateStatusOptions(card.status || "未設定");
  renderLinksList();
  renderAttachmentsList();
  renderChatThread();

  const dict = i18nDict[currentLang] || i18nDict["ja"];
  const pageBadge = document.getElementById("modalPageBadge");
  if (pageBadge) {
    pageBadge.innerText = card.page === "H1" ? `${dict.frontCover}(H1)` : card.page === "H4" ? `${dict.backCover}(H4)` : `${card.page} P`;
  }

  updateModalThumbPreview(tempThumbnailBase64);
  document.getElementById("editModal").classList.add("active");
}

function renderLinksList() {
  const container = document.getElementById("linksListContainer");
  container.innerHTML = "";
  tempLinksList.forEach((lnk, idx) => {
    const div = document.createElement("div");
    div.className = "link-item-box";
    div.innerHTML = `
      <a href="${lnk.url}" target="_blank">${lnk.name}</a>
      <button type="button" class="remove-link-btn" onclick="removeTempLink(${idx})">✕</button>
    `;
    container.appendChild(div);
  });
}

window.removeTempLink = function(idx) {
  tempLinksList.splice(idx, 1);
  renderLinksList();
};

function renderAttachmentsList() {
  const container = document.getElementById("fileAttachmentsList");
  container.innerHTML = "";
  tempFilesList.forEach((fileName, idx) => {
    const div = document.createElement("div");
    div.className = "file-attachment-item";
    div.innerHTML = `
      <span>📎 ${fileName}</span>
      <button type="button" class="remove-file-btn" onclick="removeTempFile(${idx})">✕</button>
    `;
    container.appendChild(div);
  });
}

window.removeTempFile = function(idx) {
  tempFilesList.splice(idx, 1);
  renderAttachmentsList();
};

function renderChatThread() {
  const box = document.getElementById("chatThreadBox");
  box.innerHTML = "";
  if (tempChatsList.length > 0) {
    tempChatsList.forEach(c => {
      const item = document.createElement("div");
      item.className = "chat-message-item";
      item.innerHTML = `
        <div class="chat-msg-header">
          <span>👤 ${c.user}</span>
          <span class="chat-msg-time">${c.time}</span>
        </div>
        <div>${c.msg}</div>
      `;
      box.appendChild(item);
    });
    box.scrollTop = box.scrollHeight;
  } else {
    box.innerHTML = `<span style="font-size:11px; color:#a0aec0; text-align:center;">コメントはまだありません</span>`;
  }
}

function navigateCardByPageOrder(direction) {
  if (!currentEditingCard) return;
  
  saveModalCardDataToMemory();

  const isRightBinding = projectState.binding === "right";
  const effectiveDirection = isRightBinding ? -direction : direction;

  const pageRank = { "H1": 0, "H4": 999, "枠外": 1000, "中止": 1001 };
  
  const sortedCards = [...projectState.cards].sort((a, b) => {
    const rankA = pageRank[a.page] !== undefined ? pageRank[a.page] : parseInt(a.page, 10);
    const rankB = pageRank[b.page] !== undefined ? pageRank[b.page] : parseInt(b.page, 10);
    return rankA - rankB;
  });

  if (sortedCards.length === 0) return;

  let currentIndex = sortedCards.findIndex(c => c.id === currentEditingCard.id);
  let nextIndex = currentIndex + effectiveDirection;

  if (nextIndex < 0) nextIndex = sortedCards.length - 1;
  if (nextIndex >= sortedCards.length) nextIndex = 0;

  openModal(sortedCards[nextIndex]);
}

function saveModalCardDataToMemory() {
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
  currentEditingCard.chats = tempChatsList;
}

function closeModal() {
  document.getElementById("editModal").classList.remove("active");
  currentEditingCard = null;
}

function saveModalCard() {
  if (!currentEditingCard) return;
  pushUndo();
  saveModalCardDataToMemory();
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

function getPartnerPageNum(pageNum) {
  const p = parseInt(pageNum, 10);
  if (isNaN(p)) return null;
  return p % 2 === 1 ? String(p + 1) : String(p - 1);
}

function executeConflictAction(actionType) {
  if (!pendingDropAction) return;
  pushUndo();

  const { draggedCardIds, targetPageNum, existingCards } = pendingDropAction;

  const pageRank = { "H1": 0, "H4": 999, "枠外": 1000, "中止": 1001 };
  const draggedCards = draggedCardIds
    .map(id => projectState.cards.find(c => c.id === id))
    .filter(Boolean)
    .sort((a, b) => {
      const rankA = pageRank[a.page] !== undefined ? pageRank[a.page] : parseInt(a.page, 10);
      const rankB = pageRank[b.page] !== undefined ? pageRank[b.page] : parseInt(b.page, 10);
      return rankA - rankB;
    });

  if (actionType === "shift") {
    if (targetPageNum === "H1" || targetPageNum === "H4" || targetPageNum === "枠外" || targetPageNum === "中止") {
      draggedCardIds.forEach(id => {
        const c = projectState.cards.find(card => card.id === id);
        if (c) c.page = targetPageNum;
      });
    } else {
      const targetP = parseInt(targetPageNum, 10);
      const draggedCard = draggedCards[0];
      const sourceP = draggedCard ? parseInt(draggedCard.page, 10) : NaN;

      if (!isNaN(targetP)) {
        const containsSpread = projectState.cards.some(c => {
          const cP = parseInt(c.page, 10);
          return !isNaN(cP) && cP >= targetP && c.layoutType === "spread" && !draggedCardIds.includes(c.id);
        });

        const step = (draggedCard && draggedCard.layoutType === "spread") || containsSpread ? 2 : 1;

        if (!isNaN(sourceP)) {
          if (sourceP > targetP) {
            projectState.cards.forEach(c => {
              const cP = parseInt(c.page, 10);
              if (!isNaN(cP) && cP >= targetP && cP < sourceP && !draggedCardIds.includes(c.id)) {
                c.page = String(cP + step);
              }
            });
          } else if (sourceP < targetP) {
            projectState.cards.forEach(c => {
              const cP = parseInt(c.page, 10);
              if (!isNaN(cP) && cP > sourceP && cP <= targetP && !draggedCardIds.includes(c.id)) {
                c.page = String(cP - step);
              }
            });
          }
        } else {
          projectState.cards.forEach(c => {
            const cP = parseInt(c.page, 10);
            if (!isNaN(cP) && cP >= targetP && !draggedCardIds.includes(c.id)) {
              c.page = String(cP + step);
            }
          });
        }

        draggedCards.forEach((c, index) => {
          c.page = String(targetP + index);
        });
      }
    }

  } else if (actionType === "swap") {
    const targetCard = existingCards[0];
    const sourceCard = draggedCards[0];

    if (sourceCard && targetCard) {
      const sourcePage = sourceCard.page;
      const targetPage = targetCard.page;

      sourceCard.page = targetPage;
      targetCard.page = sourcePage;

      draggedCards.slice(1).forEach((card, idx) => {
        const pNum = parseInt(targetPageNum, 10);
        if (!isNaN(pNum)) {
          card.page = String(pNum + idx + 1);
        }
      });
    }

  } else if (actionType === "stack") {
    draggedCardIds.forEach(id => {
      const card = projectState.cards.find(c => c.id === id);
      if (card) {
        card.page = targetPageNum;
        card.layoutType = "stack";
      }
    });
  }

  document.getElementById("conflictModal").classList.remove("active");
  pendingDropAction = null;
  selectedCardIds.clear();
  saveAndRender();
}

function saveToLocalStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allProjectsStore));
  } catch(e) {
    console.error("Storage error:", e);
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
      
      document.getElementById("pageSelect").value = projectState.totalPages || 24;
      document.getElementById("bindingSelect").value = projectState.binding || "right";
    } catch (e) { console.error(e); }
  }
}

function saveAndRender() {
  saveToLocalStorage();
  renderGrid();
  applyLanguage(currentLang);
}

/* ページ構成描画 */
function renderGrid() {
  document.getElementById("projectTitle").innerText = projectState.title || "📖 PageLayout";
  document.getElementById("bindingSelect").value = projectState.binding || "right";
  document.getElementById("pageSelect").value = projectState.totalPages || 24;

  if (projectState.bgImage) {
    document.body.style.backgroundImage = `url(${projectState.bgImage})`;
  } else {
    document.body.style.backgroundImage = "none";
  }

  const dict = i18nDict[currentLang] || i18nDict["ja"];

  const memberList = document.getElementById("memberList");
  if (memberList) {
    memberList.innerHTML = "";
    (projectState.collaborators || []).forEach((mem, idx) => {
      const tag = document.createElement("span");
      tag.className = "member-tag";
      const nameText = idx === 0 ? dict.youOwner : mem.name;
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
    grid.classList.add("rtl-grid");
    pairsData.push({ labelL: `${dict.frontCover}(H1)`, labelR: `${dict.backCover}(H4)`, pageL: "H1", pageR: "H4", title: dict.coverLabel });
    for (let i = 1; i <= honbunCount; i += 2) {
      pairsData.push({ labelL: `${i} P`, labelR: `${i+1} P`, pageL: String(i), pageR: String(i+1), title: `${i} - ${i+1} P${dict.spreadLabel}` });
    }
  } else {
    grid.classList.remove("rtl-grid");
    pairsData.push({ labelL: `${dict.backCover}(H4)`, labelR: `${dict.frontCover}(H1)`, pageL: "H4", pageR: "H1", title: dict.coverLabel });
    for (let i = 1; i <= honbunCount; i += 2) {
      pairsData.push({ labelL: `${i} P`, labelR: `${i+1} P`, pageL: String(i), pageR: String(i+1), title: `${i} - ${i+1} P${dict.spreadLabel}` });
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

  const spreadCard = projectState.cards.find(c => (c.page === pageValL || c.page === pageValR) && c.layoutType === "spread");

  body.appendChild(createPageBox(pageValL, labelL, !!spreadCard));
  body.appendChild(createPageBox(pageValR, labelR, !!spreadCard));

  if (spreadCard) {
    body.appendChild(createCardElement(spreadCard));
  }

  container.appendChild(header);
  container.appendChild(body);
  targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText, hasSpreadInPair = false) {
  const box = document.createElement("div");
  box.className = "page-box";
  box.innerHTML = `<div class="page-label">${labelText}</div>`;
  setupDropZone(box, pageNum);

  if (!hasSpreadInPair) {
    const matched = projectState.cards.filter(c => c.page === pageNum && c.layoutType !== "spread");
    matched.forEach(c => {
      box.appendChild(createCardElement(c));
    });
  }

  return box;
}

function createCardElement(card) {
  const el = document.createElement("div");
  el.className = "layout-card";
  if (card.layoutType === "spread") el.classList.add("layout-spread");
  if (selectedCardIds.has(card.id)) el.classList.add("selected");

  el.draggable = true;
  el.id = card.id;

  let imgHtml = card.thumbnail ? `<img src="${card.thumbnail}" class="card-thumb-img" alt="サムネイル">` : "";

  let catText = card.category || "未設定";
  let statusText = card.status && card.status !== "未設定" ? getTranslatedStatus(card.status) : "";
  let statusHtml = statusText ? `<span class="card-badge card-badge-status status-${card.status}">${statusText}</span>` : "";
  let assigneeHtml = card.assignee ? `<div class="card-footer">👤 ${card.assignee}</div>` : "";

  el.innerHTML = `
    ${imgHtml}
    <div class="card-badges-row">
      <span class="card-badge">${catText}</span>
      ${statusHtml}
    </div>
    <div class="card-title">${card.title}</div>
    ${assigneeHtml}
  `;

  el.addEventListener("dragstart", (e) => {
    if (!selectedCardIds.has(card.id)) {
      selectedCardIds.clear();
      selectedCardIds.add(card.id);
    }
    e.dataTransfer.setData("text/plain", JSON.stringify(Array.from(selectedCardIds)));
  });

  el.addEventListener("click", () => openModal(card));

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
      const cleanFileName = file.name.replace(/\.[^/.]+$/, "");

      const newCard = {
        id: "card_" + Date.now(),
        title: cleanFileName,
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
      saveAndRender();

      processFileToFastThumbnail(file, 1600, 0.85, (base64) => {
        newCard.thumbnail = base64;
        saveAndRender();
      });

      return;
    }

    const rawData = e.dataTransfer.getData("text/plain");
    let draggedIds = [];
    try { draggedIds = JSON.parse(rawData); } catch(err) { if (rawData) draggedIds = [rawData]; }

    if (!draggedIds || draggedIds.length === 0) return;

    const pageRank = { "H1": 0, "H4": 999, "枠外": 1000, "中止": 1001 };
    const draggedCards = draggedIds
      .map(id => projectState.cards.find(c => c.id === id))
      .filter(Boolean)
      .sort((a, b) => {
        const rankA = pageRank[a.page] !== undefined ? pageRank[a.page] : parseInt(a.page, 10);
        const rankB = pageRank[b.page] !== undefined ? pageRank[b.page] : parseInt(b.page, 10);
        return rankA - rankB;
      });

    const partnerPage = getPartnerPageNum(pageNum);

    const directCards = projectState.cards.filter(c => c.page === pageNum && !draggedIds.includes(c.id));
    const spreadCards = projectState.cards.filter(c => 
      (c.page === pageNum || c.page === partnerPage) && 
      c.layoutType === "spread" && 
      !draggedIds.includes(c.id)
    );

    const existingCards = Array.from(new Set([...directCards, ...spreadCards]));

    if (existingCards.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
      pendingDropAction = {
        draggedCardIds: draggedIds,
        targetPageNum: pageNum,
        existingCards: existingCards
      };
      document.getElementById("conflictModal").classList.add("active");
    } else {
      pushUndo();
      const targetP = parseInt(pageNum, 10);

      if (!isNaN(targetP)) {
        draggedCards.forEach((card, index) => {
          const nextP = targetP + index;
          if (nextP <= projectState.totalPages - 2) {
            card.page = String(nextP);
          } else {
            card.page = String(projectState.totalPages - 2);
          }
        });
      } else {
        draggedCards.forEach(card => {
          card.page = pageNum;
        });
      }

      selectedCardIds.clear();
      saveAndRender();
    }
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

function exportBoardToImage(format) {
  const exportArea = document.getElementById("exportArea");
  if (!exportArea) return;

  alert("画像を生成中です。完了まで数秒お待ちください...");

  if (window.html2canvas) {
    html2canvas(exportArea, {
      scale: 2,
      useCORS: true,
      logging: false,
      windowWidth: exportArea.scrollWidth,
      windowHeight: exportArea.scrollHeight
    }).then(canvas => {
      if (format === 'pdf' && window.jspdf) {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('l', 'mm', 'a4');
        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        pdf.addImage(imgData, 'JPEG', 5, 5, 287, 200);
        pdf.save(`${projectState.title}_台割.pdf`);
      } else {
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/jpeg', 0.95);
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
