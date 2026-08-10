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
  },
  fr: {
    undo: "Annuler", redo: "Rétablir", binding: "Reliure:", leftBinding: "Relie à gauche", rightBinding: "Relie à droite",
    totalPages: "Total Pages:", invite: "✉️ Inviter", bgChange: "🖼️ Arrière-plan", addCard: "+ Carte", exportPdf: "Exporter PDF", exportJpg: "Exporter JPG",
    exportJson: "Sauvegarder", importJson: "Restaurer",
    collaborators: "👥 Collaborateurs", wakugai: "📦 Cartes non assignées", chushi: "🛑 Annulé",
    editModalTitle: "Modifier la carte", dropPlaceholder: "Glisser-déposer Image/PDF<br>ou cliquer", deleteImage: "Supprimer l'image",
    cardTitle: "Titre", category: "Catégorie", status: "Statut", layoutStyle: "Style de mise en page",
    styleNormal: "Normal", styleSpread: "Double page", styleStack: "Empiler", styleSide: "Côte à côte",
    assignee: "Assigné à", links: "🔗 Liens", addLink: "+ Ajouter", memo: "Notes (Déposez des fichiers)",
    deleteCard: "Supprimer", save: "Enregistrer", inviteTitle: "✉️ Inviter un membre", inviteEmail: "E-mail",
    inviteMsg: "Message", cancel: "Annuler", sendInvite: "Envoyer", conflictTitle: "🔀 Choisir le placement",
    conflictMsg: "Une carte est déjà présente. Que voulez-vous faire ?", shiftOpt: "➡️ Décaler les pages de 1P",
    swapOpt: "🔄 Échanger les positions", stackOpt: "🥞 Empiler", sideOpt: "⏸️ Côte à côte",
    spreadLabel: " (Double page)", coverLabel: "Couverture", frontCover: "Couverture", backCover: "Quatrième de couverture",
    badgeImage: "Image", badgePdf: "PDF", badgeUnset: "Non défini", youOwner: "Vous (Propriétaire)"
  },
  de: {
    undo: "Rückgängig", redo: "Wiederholen", binding: "Bindung:", leftBinding: "Linksgebunden", rightBinding: "Rechtsgebunden",
    totalPages: "Gesamtseiten:", invite: "✉️ Einladen", bgChange: "🖼️ Hintergrund", addCard: "+ Karte", exportPdf: "PDF Export", exportJpg: "JPG Export",
    exportJson: "Sichern", importJson: "Wiederherstellen",
    collaborators: "👥 Mitarbeiter", wakugai: "📦 Nicht zugewiesen", chushi: "🛑 Storniert",
    editModalTitle: "Karte bearbeiten", dropPlaceholder: "Bild/PDF ziehen & ablegen<br>oder klicken", deleteImage: "Bild löschen",
    cardTitle: "Titel", category: "Kategorie", status: "Status", layoutStyle: "Layout-Stil",
    styleNormal: "Normal", styleSpread: "Doppelseite", styleStack: "Stapeln", styleSide: "Nebeneinander",
    assignee: "Zugewiesen an", links: "🔗 Links", addLink: "+ Hinzufügen", memo: "Notizen (Dateien ablegen)",
    deleteCard: "Löschen", save: "Speichern", inviteTitle: "✉️ Mitglied einladen", inviteEmail: "E-Mail",
    inviteMsg: "Nachricht", cancel: "Abbrechen", sendInvite: "Senden", conflictTitle: "🔀 Platzierung wählen",
    conflictMsg: "Eine Karte ist bereits vorhanden. Wie möchten Sie vorgehen?", shiftOpt: "➡️ Folgeseiten um 1P verschieben",
    swapOpt: "🔄 Positionen tauschen", stackOpt: "🥞 Stapeln", sideOpt: "⏸️ Nebeneinander",
    spreadLabel: " (Doppelseite)", coverLabel: "Umschlag", frontCover: "Vorderseite", backCover: "Rückseite",
    badgeImage: "Bild", badgePdf: "PDF", badgeUnset: "Nicht festgelegt", youOwner: "Sie (Eigentümer)"
  },
  pt: {
    undo: "Desfazer", redo: "Refazer", binding: "Encadernação:", leftBinding: "À esquerda", rightBinding: "À direita",
    totalPages: "Total de Páginas:", invite: "✉️ Convidar", bgChange: "🖼️ Fundo", addCard: "+ Cartão", exportPdf: "Exportar PDF", exportJpg: "Exportar JPG",
    exportJson: "Salvar JSON", importJson: "Restaurar",
    collaborators: "👥 Colaboradores", wakugai: "📦 Não atribuídos", chushi: "🛑 Cancelados",
    editModalTitle: "Editar Detalhes", dropPlaceholder: "Arraste Imagem/PDF<br>ou clique para selecionar", deleteImage: "Excluir Imagem",
    cardTitle: "Título", category: "Categoria", status: "Status", layoutStyle: "Estilo de Layout",
    styleNormal: "Normal", styleSpread: "Página Dupla", styleStack: "Empilhar", styleSide: "Lado a Lado",
    assignee: "Atribuído a", links: "🔗 Links", addLink: "+ Adicionar", memo: "Notas (Arraste arquivos)",
    deleteCard: "Excluir", save: "Salvar", inviteTitle: "✉️ Convidar Membro", inviteEmail: "E-mail",
    inviteMsg: "Mensagem", cancel: "Cancelar", sendInvite: "Enviar", conflictTitle: "🔀 Escolha o Posicionamento",
    conflictMsg: "Já existe um cartão no destino. O que deseja fazer?", shiftOpt: "➡️ Mover páginas posteriores em 1P",
    swapOpt: "🔄 Trocar posições", stackOpt: "🥞 Empilhar", sideOpt: "⏸️ Lado a lado",
    spreadLabel: " (Página Dupla)", coverLabel: "Capa", frontCover: "Capa", backCover: "Contracapa",
    badgeImage: "Imagem", badgePdf: "PDF", badgeUnset: "Não definido", youOwner: "Você (Proprietário)"
  },
  "zh-TW": {
    undo: "復原", redo: "重做", binding: "裝訂方向:", leftBinding: "左翻 (目錄/手冊)", rightBinding: "右翻 (漫畫/同人誌)",
    totalPages: "總頁數:", invite: "✉️ 邀請成員", bgChange: "🖼️ 更換背景", addCard: "+ 新增卡片", exportPdf: "匯出 PDF", exportJpg: "匯出 JPG",
    exportJson: "備份(JSON)", importJson: "還原(JSON)",
    collaborators: "👥 協同編輯成員", wakugai: "📦 頁外/未分配區", chushi: "🛑 停用/未放置",
    editModalTitle: "編輯卡片詳細資料", dropPlaceholder: "拖放 圖片/PDF<br>或點擊選擇檔案", deleteImage: "刪除圖片",
    cardTitle: "標題/頁面名稱", category: "分類/區域", status: "進度狀態", layoutStyle: "版面樣式",
    styleNormal: "一般 (單頁全幅)", styleSpread: "跨頁 (跨雙頁)", styleStack: "堆疊 (垂直放置)", styleSide: "並排 (水平放置)",
    assignee: "負責人", links: "🔗 相關連結", addLink: "+ 新增", memo: "詳細備註 (可直接拖放附件檔案)",
    deleteCard: "刪除卡片", save: "儲存", inviteTitle: "✉️ 邀請協同編輯成員", inviteEmail: "成員電子郵件",
    inviteMsg: "邀請訊息", cancel: "取消", sendInvite: "傳送邀請", conflictTitle: "🔀 選擇放置方式",
    conflictMsg: "目標頁面已有卡片，請選擇處理方式：", shiftOpt: "➡️ 後續頁面依序後移 1P",
    swapOpt: "🔄 對調卡片位置", stackOpt: "🥞 堆疊 (同一頁垂直)", sideOpt: "⏸️ 並排 (同一頁水平)",
    spreadLabel: "（跨頁）", coverLabel: "封面・封底", frontCover: "封面(H1)", backCover: "封底(H4)",
    badgeImage: "圖片", badgePdf: "PDF", badgeUnset: "未設定", youOwner: "您 (建立者)"
  },
  ko: {
    undo: "실행취소", redo: "다시실행", binding: "제본방향:", leftBinding: "좌측제본 (카탈로그)", rightBinding: "우측제본 (만화/동인지)",
    totalPages: "총 페이지 수:", invite: "✉️ 멤버 초대", bgChange: "🖼️ 배경 변경", addCard: "+ 카드 추가", exportPdf: "PDF 내보내기", exportJpg: "JPG 내보내기",
    exportJson: "저장(JSON)", importJson: "복원(JSON)",
    collaborators: "👥 공동 편집 멤버", wakugai: "📦 미배치 카드 보관함", chushi: "🛑 중단/미사용",
    editModalTitle: "카드 상세 편집", dropPlaceholder: "이미지/PDF를 드래그&드롭<br>또는 클릭하여 선택", deleteImage: "이미지 삭제",
    cardTitle: "제목/코스명", category: "카테고리/영역", status: "진행 상태", layoutStyle: "배치 스타일",
    styleNormal: "일반 (1P 전체)", styleSpread: "펼침면 (2P 양면)", styleStack: "포개기 (세로 중첩)", sideOpt: "나란히 (가로 배치)",
    assignee: "담당자", links: "🔗 관련 링크", addLink: "+ 추가", memo: "상세 메모 (첨부파일 직접 드롭 가능)",
    deleteCard: "카드 삭제", save: "저장하기", inviteTitle: "✉️ 공동 편집 멤버 초대", inviteEmail: "초대할 이메일",
    inviteMsg: "초대 메시지", cancel: "취소", sendInvite: "발송", conflictTitle: "🔀 이동 위치 배치 방법 선택",
    conflictMsg: "이동 위치에 이미 카드가 존재합니다. 어떻게 배치하시겠습니까?", shiftOpt: "➡️ 이후 페이지를 뒤로 1P씩 밀기",
    swapOpt: "🔄 카드 위치 서로 바꾸기", stackOpt: "포개기 (같은 페이지 세로)", sideOpt: "나란히 (같은 페이지 가로)",
    spreadLabel: " (펼침면)", coverLabel: "표지・뒷표지", frontCover: "표지(H1)", backCover: "뒷표지(H4)",
    badgeImage: "이미지", badgePdf: "PDF", badgeUnset: "미설정", youOwner: "나 (소유자)"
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
      cards: [
        { id: "c1", title: "表紙イラスト", page: "H1", category: "カラー", status: "校了", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] }
      ]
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

  // プロジェクト削除機能修復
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

  // バックアップ保存・復元イベント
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
        } else {
          alert("無効なデータ形式です。");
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
        links: [],
        chats: []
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

  const sendChatBtn = document.getElementById("sendChatBtn");
  const chatMsgInput = document.getElementById("chatMsgInput");

  const postChatMessage = () => {
    const user = document.getElementById("chatUserInput").value.trim() || "担当者";
    const msg = chatMsgInput.value.trim();
    if (!msg) return;

    const now = new Date();
    const timeStr = `${now.getMonth()+1}/${now.getDate()} ${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;

    tempChatsList.push({ user: user, msg: msg, time: timeStr });
    chatMsgInput.value = "";
    renderChatThread();
  };

  sendChatBtn.addEventListener("click", postChatMessage);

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

// サムネイル画像・PDF変換関数
function processFileToImage(file, callback) {
  if (!file) {
    callback("");
    return;
  }

  // 1. PDF ファイル処理
  if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
    if (window.pdfjsLib) {
      try {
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
              }).catch((e) => {
                console.error("PDF page render error:", e);
                callback("");
              });
            }).catch((e) => {
              console.error("PDF getPage error:", e);
              callback("");
            });
          }).catch((e) => {
            console.error("PDF getDocument error:", e);
            callback("");
          });
        };
        fileReader.readAsArrayBuffer(file);
        return;
      } catch(e) {
        console.error("PDF.js processing error:", e);
      }
    }
    callback("");
    return;
  }

  // 2. 画像（JPG/PNG/WebP）処理
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement("canvas");
      const MAX_WIDTH = 800;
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
      callback(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = function() {
      callback(e.target.result);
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
}

function openModal(card) {
  currentEditingCard = card;
  tempThumbnailBase64 = card.thumbnail || "";
  tempChatsList = card.chats ? [...card.chats] : [];
  tempLinksList = card.links ? [...card.links] : [];

  document.getElementById("editCardId").value = card.id;
  document.getElementById("editTitle").value = card.title || "";
  document.getElementById("editCategory").value = card.category || "";
  document.getElementById("editAssignee").value = card.assignee || "";
  document.getElementById("editMemo").value = card.memo || "";
  document.getElementById("editLayoutType").value = card.layoutType || "normal";

  populateStatusOptions(card.status || "未設定");
  renderChatThread();
  renderLinksList();

  const dict = i18nDict[currentLang] || i18nDict["ja"];
  const pageBadge = document.getElementById("modalPageBadge");
  if (pageBadge) {
    pageBadge.innerText = card.page === "H1" ? `${dict.frontCover || "表紙"}(H1)` : card.page === "H4" ? `${dict.backCover || "裏表紙"}(H4)` : `${card.page} P`;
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
  currentEditingCard.chats = tempChatsList;
  currentEditingCard.links = tempLinksList;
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
      for (let p = projectState.totalPages - 3; p >= targetP; p--) {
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
  } else if (actionType === "stack" || actionType === "side") {
    draggedCardIds.forEach(id => {
      const card = projectState.cards.find(c => c.id === id);
      if (card) {
        card.page = targetPageNum;
        card.layoutType = actionType;
      }
    });
  }

  document.getElementById("conflictModal").classList.remove("active");
  pendingDropAction = null;
  selectedCardIds.clear();
  saveAndRender();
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
      if (activeProj) {
        projectState = activeProj;
      } else {
        projectState = allProjectsStore.projects[0];
        allProjectsStore.currentProjectId = projectState.id;
      }
      document.getElementById("pageSelect").value = projectState.totalPages;
      document.getElementById("bindingSelect").value = projectState.binding || "left";
    } catch (e) {
      console.error(e);
    }
  }
}

function saveAndRender() {
  saveToLocalStorage();
  renderGrid();
}

function renderGrid() {
  document.getElementById("projectTitle").innerText = projectState.title || "📖 PageLayout";

  const dict = i18nDict[currentLang] || i18nDict["ja"];

  const memberList = document.getElementById("memberList");
  memberList.innerHTML = "";
  projectState.collaborators.forEach((mem, idx) => {
    const tag = document.createElement("span");
    tag.className = "member-tag";
    const nameText = idx === 0 ? (dict.youOwner || "あなた (作成者)") : mem.name;
    tag.innerText = `👤 ${nameText}`;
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
    pairsData.push({ labelL: `${dict.frontCover || "表紙"}(H1)`, labelR: `${dict.backCover || "裏表紙"}(H4)`, pageL: "H1", pageR: "H4", title: dict.coverLabel || "表紙・裏表紙" });

    for (let i = 1; i <= honbunCount; i += 2) {
      const pageA = String(i);
      const pageB = String(i + 1);
      pairsData.push({ labelL: `${pageB} P`, labelR: `${pageA} P`, pageL: pageB, pageR: pageA, title: `${pageA} - ${pageB} P${dict.spreadLabel || "（見開き）"}` });
    }

    grid.style.direction = "rtl";

  } else {
    pairsData.push({ labelL: `${dict.backCover || "裏表紙"}(H4)`, labelR: `${dict.frontCover || "表紙"}(H1)`, pageL: "H4", pageR: "H1", title: dict.coverLabel || "表紙・裏表紙" });
    for (let i = 1; i <= honbunCount; i += 2) {
      const pageA = String(i);
      const pageB = String(i + 1);
      pairsData.push({ labelL: `${pageA} P`, labelR: `${pageB} P`, pageL: pageA, pageR: pageB, title: `${pageA} - ${pageB} P${dict.spreadLabel || "（見開き）"}` });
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

  let imgHtml = card.thumbnail ? `<img src="${card.thumbnail}" class="card-thumb-img" alt="サムネイル">` : "";

  let catText = card.category || "未設定";
  if (catText === "画像") catText = dict.badgeImage || "画像";
  else if (catText === "PDF" || catText === "ファイル") catText = dict.badgePdf || "PDF";
  else if (catText === "未設定") catText = dict.badgeUnset || "未設定";

  let statusHtml = card.status && card.status !== "未設定" ? `<span class="card-badge card-badge-status">${card.status}</span>` : "";

  el.innerHTML = `
    ${checkboxHtml}
    ${imgHtml}
    <div class="card-badges-row">
      <span class="card-badge">${catText}</span>
      ${statusHtml}
    </div>
    <div class="card-title">${card.title}</div>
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
    if (e.target.classList.contains("card-checkbox")) return;
    openModal(card);
  });

  return el;
}

// ファイルドロップ時のサムネイル生成
function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);

  element.addEventListener("dragover", (e) => {
    e.preventDefault();
    e.stopPropagation();
  });

  element.addEventListener("dragenter", (e) => {
    e.preventDefault();
    element.classList.add("drag-over");
  });

  element.addEventListener("dragleave", () => {
    element.classList.remove("drag-over");
  });

  element.addEventListener("drop", (e) => {
    e.preventDefault();
    e.stopPropagation();
    element.classList.remove("drag-over");

    // PCからのファイル直接ドロップ時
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

      // 非同期サムネイル生成
      processFileToImage(file, (base64) => {
        if (base64) {
          newCard.thumbnail = base64;
        }
        saveAndRender();
      });

      saveAndRender();
      return;
    }

    // 画面内カードのドラッグ移動時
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
