/* Copyright (c) 2026 PageLayout. All rights reserved. */
if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

var SUPABASE_URL = 'https://ljkdezzgexmcjkfqydvh.supabase.co';
var SUPABASE_KEY = 'sb_publishable_ae2OJ-oienvWuEAcC6hPsQ_rjf9gi9V';
var supabaseClient = null;

function getSupabaseClient() {
  if (supabaseClient) return supabaseClient;
  if (window.supabase && typeof window.supabase.createClient === 'function') {
    try {
      supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { persistSession: true, autoRefreshToken: true }
      });
      return supabaseClient;
    } catch (err) { return null; }
  }
  return null;
}

var STORAGE_KEY = 'pagelayout_store';
var currentUser = null;

var i18nDict = {
  ja: {
    undo: "戻る", redo: "進む", binding: "綴じ方向:",
    leftBinding: "左開き (カタログ・パンフ・資料)",
    rightBinding: "右開き (マンガ・同人誌・縦書き)",
    totalPages: "総ページ数:", invite: "メンバー招待", bgChange: "背景変更",
    addCard: "+ 新規カード追加", exportPdf: "PDF出力", exportJpg: "JPG出力",
    exportJson: "保存(JSON)", importJson: "復元(JSON)", sortModalBtn: "📋 順序変更",
    collaborators: "👥 共同編集メンバー", wakugai: "📦 枠外・未配置カード置き場",
    chushi: "🛑 中止コース / 未使用", editModalTitle: "カードの詳細編集",
    dropPlaceholder: "画像・PDFをドラッグ＆ドロップ<br>またはクリックして選択",
    deleteImage: "画像を削除", cardTitle: "タイトル・ファイル名",
    category: "カテゴリ / エリア", status: "ステータス (進行状況)",
    layoutStyle: "配置スタイル (重ね/見開き)", styleNormal: "通常 (1P 全幅)",
    styleSpread: "見開き (2Pにまたがる)", styleStack: "重ねる (縦積み)",
    assignee: "担当者", links: "🔗 関連Webリンク・データフォルダ", addLink: "+ 追加",
    memo: "詳細メモ・指示事項",
    memoPlaceholder: "注意事項や文字校正などのメモ...",
    chat: "💬 チャット・コメントスレッド", send: "送信", deleteCard: "カード削除",
    save: "自動保存中...", inviteTitle: "✉️ 共同編集メンバー招待",
    inviteEmail: "招待するメンバーのメールアドレス", inviteMsg: "挨拶文・招待メッセージ",
    cancel: "キャンセル", sendInvite: "招待メール送信", conflictTitle: "🔀 移動先の配置方法を選択",
    conflictMsg: "移動先には既にカードが配置されています。どのように配置しますか？",
    shiftOpt: "➡️ 以降の各ページを後ろにずらす", swapOpt: "🔄 カードの位置を入れ替える",
    stackOpt: "🥞 重ねる (同じページに縦積み)", coverLabel: "表紙・裏表紙",
    frontCover: "表紙", backCover: "裏表紙", spreadLabel: "", youOwner: "あなた (作成者)",
    statusUnset: "未設定", statusRough: "作成中", status1st: "一次確認",
    status2nd: "修正中", statusCheck: "完了", statusDone: "承認済",
    sortModalTitle: "📋 リスト表示でページ順を並び替え",
    sortModalDesc: "行を上下にドラッグ＆ドロップして順序を入れ替えてください。",
    sortSaveBtn: "順序を確定する", emptyPageTitle: "(空白ページ)", btnUp: "▲ 上へ",
    btnDown: "▼ 下へ", spreadTag: "[見開き]", blankThumb: "白紙",
    menuExport: "⚙️ 書き出し / 保存 ▾", menuTools: "🛠️ ツール ▾",
    addNewProj: "+ 新規プロジェクト作成...", planStandard: "(スタンダード)",
    planPremium: "(プレミアム)", addCustomPage: "+ カスタムページ数を指定..."
  },
  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:",
    leftBinding: "Left-to-Right", rightBinding: "Right-to-Left",
    totalPages: "Total Pages:", invite: "Invite Members", bgChange: "Change BG",
    addCard: "+ Add Card", exportPdf: "Export PDF", exportJpg: "Export JPG",
    exportJson: "Save (JSON)", importJson: "Load (JSON)", sortModalBtn: "Sort Pages",
    collaborators: "Collaborators", wakugai: "Unplaced Cards",
    chushi: "Unused Cards", editModalTitle: "Card Details",
    dropPlaceholder: "Drag & Drop Image/PDF<br>or Click to Select",
    deleteImage: "Delete Image", cardTitle: "Title / Filename",
    category: "Category", status: "Status",
    layoutStyle: "Layout Style", styleNormal: "Normal (1P)",
    styleSpread: "Spread (2P)", styleStack: "Stack",
    assignee: "Assignee", links: "Links", addLink: "+ Add",
    memo: "Memo / Instructions", memoPlaceholder: "Notes, corrections...",
    chat: "Chat / Comments", send: "Send", deleteCard: "Delete Card",
    save: "Saving...", inviteTitle: "Invite Collaborators",
    inviteEmail: "Email Address", inviteMsg: "Message",
    cancel: "Cancel", sendInvite: "Send Invite", conflictTitle: "Conflict Resolution",
    conflictMsg: "There is already a card here.",
    shiftOpt: "Shift pages", swapOpt: "Swap cards",
    stackOpt: "Stack cards", coverLabel: "Covers",
    frontCover: "Front Cover", backCover: "Back Cover", spreadLabel: "", youOwner: "You (Owner)",
    statusUnset: "Unset", statusRough: "Rough", status1st: "1st Check",
    status2nd: "Revising", statusCheck: "Done", statusDone: "Approved",
    sortModalTitle: "Sort Pages", sortModalDesc: "Drag to reorder.",
    sortSaveBtn: "Save Order", emptyPageTitle: "(Empty)", btnUp: "Up",
    btnDown: "Down", spreadTag: "[Spread]", blankThumb: "Blank",
    menuExport: "Export ▾", menuTools: "Tools ▾",
    addNewProj: "+ New Project...", planStandard: "(Standard)",
    planPremium: "(Premium)", addCustomPage: "+ Custom Pages..."
  }
};

var currentLang = "ja";

// 🌟 画像に基づき初期ステータスをアップデート
var defaultCustomStatuses = [
  { name: "未設定", color: "#a0aec0" },
  { name: "ラフ", color: "#ff9f43" },
  { name: "初校", color: "#54a0ff" },
  { name: "再校", color: "#2e86de" },
  { name: "責了", color: "#1dd1a1" },
  { name: "校了", color: "#10ac84" }
];

var allProjectsStore = {
  currentProjectId: "proj_default",
  projects: [{
    id: "proj_default", title: "新冊子企画", totalPages: 20, binding: "right", bgImage: "",
    collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }],
    customStatuses: defaultCustomStatuses, cards: []
  }]
};

var projectState = allProjectsStore.projects[0];
var undoStack = []; var redoStack = [];
var currentEditingCard = null;
var tempThumbnailBase64 = ""; var tempFilesList = []; var tempLinksList = []; var tempChatsList = [];
var selectedCardIds = new Set(); 

document.addEventListener("DOMContentLoaded", function() {
  loadFromLocalStorage();
  initEvents(); 
  initAuthEvents();
  initMentionAutoComplete();
  initModalBackdropEvents();
  updateUndoRedoButtons(); // 戻る・進むボタンの表示更新

  var client = getSupabaseClient();
  if (client) {
    client.auth.onAuthStateChange(function(event, session) {
      if (session && session.user) {
        currentUser = session.user;
        hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() {
          subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard();
        });
      } else if (event === 'SIGNED_OUT' || (!session && !window.location.hash.includes('access_token'))) {
        showLoginModal(); saveAndRender();
      }
    });
    client.auth.getSession().then(function(res) {
      if (res.data && res.data.session) {
        currentUser = res.data.session.user;
        hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() {
          subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard();
        });
      } else if (!window.location.hash.includes('access_token')) {
        showLoginModal(); saveAndRender();
      }
    });
  } else {
    showLoginModal(); saveAndRender(); checkUrlAndOpenCard();
  }
});

function checkUrlAndOpenCard() {
  var urlParams = new URLSearchParams(window.location.search);
  var targetCardId = urlParams.get('card');
  if (targetCardId && projectState.cards) {
    var targetCard = projectState.cards.find(function(c) { return c.id === targetCardId; });
    if (targetCard) {
      openModal(targetCard);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }
}

function initModalBackdropEvents() {
  document.querySelectorAll(".modal-backdrop, .modal-overlay, #editModal, #sortModal, #conflictModal, #inviteModal").forEach(function(modal) {
    modal.addEventListener("click", function(e) {
      if (e.target === modal) {
        modal.classList.remove("active");
        if (modal.style) modal.style.display = "none";
        currentEditingCard = null;
      }
    });
  });
}

function showLoginModal() {
  var lm = document.getElementById("loginModal");
  if (lm) { lm.classList.add("active"); lm.style.display = "flex"; }
}
function hideLoginModal() {
  var lm = document.getElementById("loginModal");
  if (lm) { lm.classList.remove("active"); lm.style.display = "none"; }
}

function initAuthEvents() {
  var signInBtn = document.getElementById("emailSignInBtn");
  if (signInBtn) {
    signInBtn.addEventListener("click", function() {
      var email = document.getElementById("loginEmail").value.trim();
      var password = document.getElementById("loginPassword").value.trim();
      if (!email || !password) return alert("メールアドレスとパスワードを入力してください。");
      var client = getSupabaseClient();
      if (!client) return alert("Supabase初期化エラー");
      client.auth.signInWithPassword({ email: email, password: password }).then(function(res) {
        if (!res.error) { currentUser = res.data.user; hideLoginModal(); fetchProjectAndCardsFromCloud().then(function() { saveAndRender(); checkUrlAndOpenCard(); }); }
      });
    });
  }
}

function fetchProjectAndCardsFromCloud() {
  var client = getSupabaseClient();
  if (!client || !currentUser) return Promise.resolve();

  return client.from('projects').select('*').limit(1).then(function(pRes) {
    if (pRes.data && pRes.data[0]) {
      var p = pRes.data[0];
      projectState.id = p.id || projectState.id;
      projectState.title = p.title || projectState.title;
      projectState.totalPages = p.total_pages || projectState.totalPages;
      projectState.binding = p.binding || projectState.binding;
      projectState.bgImage = p.bg_image || projectState.bgImage;
    }
    return client.from('cards').select('*').eq('project_id', projectState.id).then(function(cRes) {
      if (cRes.data && cRes.data.length > 0) {
        var localCards = projectState.cards || [];
        projectState.cards = cRes.data.map(function(c) {
          var existing = localCards.find(function(lc) { return lc.id === c.id; }) || {};
          return {
            id: c.id, title: c.title || existing.title || "無題", page: c.page || existing.page || "枠外", 
            category: c.category || existing.category || "未設定", status: c.status || existing.status || "未設定",
            layoutType: c.layout_type || existing.layoutType || "normal", assignee: c.assignee || existing.assignee || "", 
            memo: c.memo || existing.memo || "", thumbnail: c.thumbnail_url || existing.thumbnail || "",
            files: c.files || existing.files || [], links: c.links || existing.links || [], chats: c.chats || existing.chats || []
          };
        });
      }
    });
  });
}

function subscribeToCloudChanges() {
  var client = getSupabaseClient();
  if (!client) return;
  client.removeAllChannels();
  client.channel('realtime_all_' + projectState.id)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() { fetchProjectAndCardsFromCloud().then(function() { saveAndRender(); }); })
    .subscribe();
}

function syncAllCardsToCloudWithDetails() {
  var client = getSupabaseClient();
  if (!client) return Promise.resolve({ success: false });
  var uId = currentUser ? currentUser.id : "43845eac-f74e-a47b-a56c-e2c6547a8b37";

  return client.from('projects').upsert({
    id: projectState.id, user_id: uId, title: projectState.title, total_pages: projectState.totalPages, binding: projectState.binding, bg_image: projectState.bgImage
  }).then(function(pRes) {
    if (!projectState.cards || projectState.cards.length === 0) return { success: true };
    var cardRecords = projectState.cards.map(function(c) {
      return { id: c.id, project_id: projectState.id, title: c.title, page: c.page, category: c.category, status: c.status, layout_type: c.layoutType, assignee: c.assignee, memo: c.memo };
    });
    return client.from('cards').upsert(cardRecords).then(function() { return { success: true }; });
  });
}

function syncProjectToCloud() { syncAllCardsToCloudWithDetails(); }
function syncCardToCloud(c) { syncAllCardsToCloudWithDetails(); }

function deleteCardFromCloud(id) {
  var client = getSupabaseClient();
  if (client) client.from('cards').delete().eq('id', id);
}

function uploadCompressedImageToSupabase(file, cardId) {
  return new Promise(function(resolve) {
    processFileToFastThumbnail(file, 1200, 0.75, function(base64) { resolve(base64); });
  });
}

function getStatusList() { return projectState.customStatuses || defaultCustomStatuses.slice(); }
function getStatusColor(statusName) {
  var list = getStatusList();
  var found = list.find(function(s) { return (typeof s === 'object') ? s.name === statusName : s === statusName; });
  if (found && typeof found === 'object' && found.color) return found.color;
  return "#718096";
}

function populateStatusOptions(selVal) {
  var s = document.getElementById("editStatus"); if (!s) return;
  s.innerHTML = "";
  var list = getStatusList();
  list.forEach(function(stObj) {
    var name = typeof stObj === 'object' ? stObj.name : stObj;
    var o = document.createElement("option"); o.value = name; o.innerText = name;
    if (name === selVal) o.selected = true; s.appendChild(o);
  });
  
  // カスタマイズ用の選択肢
  var addOpt = document.createElement("option");
  addOpt.value = "__add_new_status__";
  addOpt.innerText = "+ カスタマイズ (追加・色変更)...";
  s.appendChild(addOpt);
}

function initMentionAutoComplete() {}

// 🌟 元に戻す・やり直すのロジック 🌟
function pushUndo() { 
  undoStack.push(JSON.stringify(projectState)); 
  redoStack = []; 
  updateUndoRedoButtons(); 
}
function performUndo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(projectState));
  projectState = JSON.parse(undoStack.pop());
  updateUndoRedoButtons();
  syncProjectToCloud();
  saveAndRender();
}
function performRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(projectState));
  projectState = JSON.parse(redoStack.pop());
  updateUndoRedoButtons();
  syncProjectToCloud();
  saveAndRender();
}

function updateUndoRedoButtons() {
  var allBtns = Array.from(document.querySelectorAll("button, .btn"));
  var uBtn = document.getElementById("undoBtn") || allBtns.find(b => b.innerText && b.innerText.includes("戻る"));
  var rBtn = document.getElementById("redoBtn") || allBtns.find(b => b.innerText && b.innerText.includes("進む"));
  
  if (uBtn) {
    uBtn.id = "undoBtn";
    uBtn.innerText = "戻る (" + undoStack.length + ")";
    uBtn.onclick = performUndo;
    uBtn.style.opacity = undoStack.length > 0 ? "1" : "0.5";
  }
  if (rBtn) {
    rBtn.id = "redoBtn";
    rBtn.innerText = "進む (" + redoStack.length + ")";
    rBtn.onclick = performRedo;
    rBtn.style.opacity = redoStack.length > 0 ? "1" : "0.5";
  }
}

// 🌟 メニューと各ボタンのイベント 🌟
function initEvents() {
  // --- 言語とプロジェクト ---
  var langSel = document.getElementById("langSelect");
  if (langSel) langSel.addEventListener("change", function(e) { applyLanguage(e.target.value); renderGrid(); });

  var ps = document.getElementById("projectSelect");
  if (ps) {
    ps.addEventListener("change", function(e) {
      if (e.target.value === "__add_new_project__") {
        var pTitle = prompt("新プロジェクト名:", "新冊子企画");
        if (pTitle && pTitle.trim() !== "") {
          var newProj = {
            id: "proj_" + Date.now(), title: pTitle.trim(), totalPages: 20, binding: "right", bgImage: "",
            collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: defaultCustomStatuses.slice(), cards: []
          };
          allProjectsStore.projects.push(newProj);
          allProjectsStore.currentProjectId = newProj.id;
          projectState = newProj;
          syncProjectToCloud();
          saveAndRender();
        } else { ps.value = allProjectsStore.currentProjectId; }
      } else {
        allProjectsStore.currentProjectId = e.target.value;
        projectState = allProjectsStore.projects.find(function(p) { return p.id === e.target.value; }) || allProjectsStore.projects[0];
        fetchProjectAndCardsFromCloud();
        saveAndRender();
      }
    });
  }

  // --- ページ数と綴じ方向 ---
  var bindSel = document.getElementById("bindingSelect");
  if (bindSel) bindSel.addEventListener("change", function(e) { pushUndo(); projectState.binding = e.target.value; syncProjectToCloud(); saveAndRender(); });

  var pageSel = document.getElementById("pageSelect");
  if (pageSel) pageSel.addEventListener("change", function(e) {
    if (e.target.value === "__custom__") {
      var val = prompt("総ページ数を入力してください (例: 120)", projectState.totalPages);
      val = parseInt(val, 10);
      if (!isNaN(val) && val > 0) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); } 
      else { e.target.value = projectState.totalPages; }
    } else {
      var val = parseInt(e.target.value, 10);
      if (!isNaN(val)) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); }
    }
  });

  // --- 上部３つボタン (順序変更・書き出し・ツール) ドロップダウン対応 ---
  var allBtns = Array.from(document.querySelectorAll("button, .btn"));
  allBtns.forEach(function(btn) {
    var txt = btn.innerText || "";
    // 順序変更
    if (txt.includes("順序変更") || btn.id === "sortModalBtn") {
      btn.onclick = function() { alert("順序変更はリスト表示時、または各ページのドラッグ＆ドロップで行えます。"); };
    }
    // 書き出しとツール (ドロップダウンのトグル)
    if (txt.includes("書き出し") || txt.includes("保存") || txt.includes("ツール")) {
      btn.onclick = function(e) {
        var menu = btn.nextElementSibling;
        if (menu && menu.classList.contains("dropdown-menu")) {
          var isBlock = menu.style.display === "block";
          document.querySelectorAll(".dropdown-menu").forEach(m => m.style.display = "none");
          menu.style.display = isBlock ? "none" : "block";
          e.stopPropagation();
        }
      };
    }
  });

  // 画面外クリックでドロップダウンを閉じる
  document.addEventListener("click", function(e) {
    document.querySelectorAll(".dropdown-menu").forEach(function(m) {
      if (!m.previousElementSibling.contains(e.target) && !m.contains(e.target)) {
        m.style.display = "none";
      }
    });
  });

  // メンバー招待と背景変更
  document.addEventListener("click", function(e) {
    if(e.target.innerText && e.target.innerText.includes("メンバー招待")) {
      var im = document.getElementById("inviteModal");
      if (im) { im.classList.add("active"); im.style.display = "flex"; }
    }
    if(e.target.innerText && e.target.innerText.includes("背景変更")) {
      var url = prompt("背景画像のURLを入力してください\n(空欄にすると背景をリセットします):", projectState.bgImage || "");
      if (url !== null) { projectState.bgImage = url.trim(); syncProjectToCloud(); saveAndRender(); }
    }
  });

  // --- カード追加と編集 ---
  var addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", function() {
      var t = prompt("カード名:", "新規カード");
      if (t) {
        pushUndo();
        var nc = { id: "c_" + Date.now(), title: t, page: "枠外", category: "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] };
        projectState.cards.push(nc); syncCardToCloud(nc); saveAndRender();
      }
    });
  }

  // ステータスのカスタマイズ
  var editSt = document.getElementById("editStatus");
  if (editSt) {
    editSt.addEventListener("change", function(e) {
      if (e.target.value === "__add_new_status__") {
        var newSt = promptAddNewStatus();
        if (newSt) { 
          populateStatusOptions(newSt); 
          if(currentEditingCard) currentEditingCard.status = newSt;
          triggerAutoSaveCard(); 
        }
        else { e.target.value = currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定"; }
      } else { triggerAutoSaveCard(); }
    });
  }

  ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener("input", triggerAutoSaveCard); el.addEventListener("change", triggerAutoSaveCard); }
  });

  // --- チャット送信 ---
  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) {
    sendBtn.addEventListener("click", function() {
      if (!currentEditingCard) return;
      var u = document.getElementById("chatUserInput").value.trim() || "担当者";
      var m = document.getElementById("chatMsgInput").value.trim();
      if (!m) return;
      var d = new Date();
      var timeStr = (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + String(d.getMinutes()).padStart(2, '0');
      
      tempChatsList.push({ user: u, msg: m, time: timeStr });
      document.getElementById("chatMsgInput").value = ""; 
      renderChatThread();
      triggerAutoSaveCard();

      var appUrl = window.location.origin + window.location.pathname;
      var cardLink = appUrl + "?card=" + currentEditingCard.id;
      var cardTitle = currentEditingCard.title || "無題のカード";
      var pageStr = currentEditingCard.page || "未配置";

      fetch("https://formspree.io/f/xoealopw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: "【PageLayout】" + pageStr + "P「" + cardTitle + "」に新着コメント",
          sender: u + " さん",
          message: m,
          link: "👇 確認・返信するにはこちらのURLを開いてください 👇\n" + cardLink
        })
      }).catch(function(err){ console.error("Formspree Error:", err); });
    });
  }

  var mClose = document.getElementById("modalCloseBtn");
  if (mClose) mClose.addEventListener("click", closeModal);
  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.addEventListener("click", deleteModalCard);
}

// 🌟 ステータスカスタマイズ用関数
function promptAddNewStatus() {
  var statusName = prompt("新しいステータス名を入力してください:\n（※既存のステータス名を入力すると、その色を変更できます）");
  if (!statusName || statusName.trim() === "") return null;
  statusName = statusName.trim();

  var colorHex = prompt("ステータスの色（Hex形式）を指定してください:\n例: #ff4757, #2ed573, #1e90ff", "#1e90ff");
  if (!colorHex || colorHex.trim() === "") colorHex = "#1e90ff";

  var currentList = getStatusList();
  var existsIdx = currentList.findIndex(function(s) { return (typeof s === 'object' ? s.name : s) === statusName; });
  
  if (existsIdx >= 0) {
    currentList[existsIdx] = { name: statusName, color: colorHex.trim() }; // 更新
  } else {
    currentList.push({ name: statusName, color: colorHex.trim() }); // 新規追加
  }
  
  projectState.customStatuses = currentList;
  syncProjectToCloud();
  return statusName;
}

// 🌟 自動保存のUI表示 🌟
function triggerAutoSaveCard() {
  if (!currentEditingCard) return;
  saveModalCardDataToMemory();
  syncCardToCloud(currentEditingCard);
  saveToLocalStorage();
  renderGrid();

  // 自動保存中のテキストを画面端のボタン等に表示する
  var saveIndicator = document.getElementById("saveCardBtn") || document.querySelector(".save-indicator");
  if (saveIndicator) {
    saveIndicator.style.cssText = "background:none; border:none; color:#a0aec0; font-size:12px; cursor:default; padding: 4px 12px;";
    saveIndicator.innerText = "自動保存中...";
    setTimeout(function() { saveIndicator.innerText = "✓ 保存完了"; }, 800);
  }
}

function saveToLocalStorage() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(allProjectsStore)); } catch (e) { } }
function loadFromLocalStorage() {
  var saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try { allProjectsStore = JSON.parse(saved); projectState = allProjectsStore.projects.find(function(p) { return p.id === allProjectsStore.currentProjectId; }) || allProjectsStore.projects[0]; } catch (e) { }
  }
}

function applyLanguage(lang) {
  currentLang = lang;
  var dict = i18nDict[lang] || i18nDict.ja;
  document.querySelectorAll("[data-i18n]").forEach(function(el) {
    var key = el.getAttribute("data-i18n");
    if (dict[key]) el.innerHTML = dict[key];
  });
  renderProjectDropdown();
  renderPageSelectOptions();
}

function renderProjectDropdown() {
  var ps = document.getElementById("projectSelect"); if (!ps) return; ps.innerHTML = "";
  var dict = i18nDict[currentLang] || i18nDict.ja;
  allProjectsStore.projects.forEach(function(p) {
    var opt = document.createElement("option"); opt.value = p.id; opt.innerText = p.title || "無題のプロジェクト";
    if (p.id === allProjectsStore.currentProjectId) opt.selected = true; ps.appendChild(opt);
  });
  var addOpt = document.createElement("option"); addOpt.value = "__add_new_project__"; addOpt.innerText = dict.addNewProj || "+ 新規プロジェクト作成..."; ps.appendChild(addOpt);
}

// 🌟 プランに応じたページ数プルダウンの生成 🌟
function renderPageSelectOptions() {
  var ps = document.getElementById("pageSelect"); if (!ps) return;
  var currentVal = projectState.totalPages || 20;
  ps.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  // フリープラン
  [16, 20].forEach(function(p) {
    var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P";
    if (p === currentVal) opt.selected = true; ps.appendChild(opt);
  });
  // スタンダードプラン (最大48P)
  [24, 28, 32, 36, 40, 48].forEach(function(p) {
    var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planStandard || "(スタンダード)");
    if (p === currentVal) opt.selected = true; ps.appendChild(opt);
  });
  // プレミアムプラン (無制限)
  [52, 60, 64, 100].forEach(function(p) {
    var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planPremium || "(プレミアム)");
    if (p === currentVal) opt.selected = true; ps.appendChild(opt);
  });
  
  // 選択値がリストにない場合
  if (![16,20,24,28,32,36,40,48,52,60,64,100].includes(currentVal)) {
    var opt = document.createElement("option"); opt.value = currentVal; opt.innerText = currentVal + " P";
    opt.selected = true; ps.appendChild(opt);
  }
  
  var customOpt = document.createElement("option"); customOpt.value = "__custom__"; customOpt.innerText = d.addCustomPage || "+ カスタムページ数を指定...";
  ps.appendChild(customOpt);
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); applyLanguage(currentLang); updateUndoRedoButtons(); }

function renderGrid() {
  renderProjectDropdown();
  renderPageSelectOptions();
  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  if (!grid) return;
  grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";
  
  // 背景画像の設定
  if (projectState.bgImage) {
    document.body.style.backgroundImage = "url('" + projectState.bgImage + "')";
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundPosition = "center";
  } else {
    document.body.style.backgroundImage = "none";
  }

  var pairsData = []; var isRight = projectState.binding === "right", honbun = projectState.totalPages - 2;
  
  if (isRight) {
    pairsData.push({ labelL: "6 P", labelR: "5 P", pageL: "6", pageR: "5", title: "5 - 6 P" });
    pairsData.push({ labelL: "4 P", labelR: "3 P", pageL: "4", pageR: "3", title: "3 - 4 P" });
    pairsData.push({ labelL: "2 P", labelR: "1 P", pageL: "2", pageR: "1", title: "1 - 2 P" });
    pairsData.push({ labelL: "表紙(H1)", labelR: "裏表紙(H4)", pageL: "H1", pageR: "H4", title: "表紙・裏表紙" });
    for (var i = 7; i <= honbun; i += 2) { pairsData.push({ labelL: (i + 1) + " P", labelR: i + " P", pageL: String(i + 1), pageR: String(i), title: i + " - " + (i + 1) + " P" }); }
  } else {
    pairsData.push({ labelL: "裏表紙(H4)", labelR: "表紙(H1)", pageL: "H4", pageR: "H1", title: "表紙・裏表紙" });
    for (var j = 1; j <= honbun; j += 2) { pairsData.push({ labelL: j + " P", labelR: (j + 1) + " P", pageL: String(j), pageR: String(j + 1), title: j + " - " + (j + 1) + " P" }); }
  }

  pairsData.forEach(function(p) { createPairContainer(grid, p.labelL, p.labelR, p.pageL, p.pageR, p.title); });
  if (wg) { setupDropZone(wg, "枠外"); projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); }); }
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  var container = document.createElement("div"); container.className = "pair-container";
  var header = document.createElement("div"); header.className = "pair-header"; header.innerText = pairTitle;
  var body = document.createElement("div"); body.className = "pair-body";
  body.appendChild(createPageBox(pageValL, labelL, false));
  body.appendChild(createPageBox(pageValR, labelR, false));
  container.appendChild(header); container.appendChild(body); targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText, hasSpread) {
  var box = document.createElement("div"); box.className = "page-box";
  box.innerHTML = '<div class="page-label">' + labelText + '</div>';
  setupDropZone(box, pageNum);
  projectState.cards.filter(function(c) { return c.page === pageNum; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
  return box;
}

function createCardElement(card) {
  var el = document.createElement("div"); el.className = "layout-card";
  el.draggable = true; el.id = card.id;

  var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img" alt="サムネイル">') : "";
  var statusColor = getStatusColor(card.status);
  var statusHtml = card.status ? ('<span class="card-badge card-badge-status" style="background-color:' + statusColor + '; color:#fff;">' + card.status + '</span>') : "";

  el.innerHTML = imgHtml + '<div class="card-badges-row"><span class="card-badge">' + (card.category || "未設定") + '</span>' + statusHtml + '</div><div class="card-title">' + card.title + '</div>';
  
  el.addEventListener("dragstart", function(e) {
    selectedCardIds.clear(); selectedCardIds.add(card.id);
    e.dataTransfer.setData("text/plain", JSON.stringify(Array.from(selectedCardIds)));
  });
  el.addEventListener("click", function() { openModal(card); });
  return el;
}

function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);
  element.addEventListener("dragover", function(e) { e.preventDefault(); e.stopPropagation(); });
  element.addEventListener("drop", function(e) {
    e.preventDefault(); e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      var file = e.dataTransfer.files[0]; 
      pushUndo();
      var isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
      var newCardId = "c_" + Date.now();
      var nc = { 
        id: newCardId, title: file.name.replace(/\.[^/.]+$/, ""), page: pageNum, 
        category: isPdf ? "PDF" : "画像", status: "未設定", layoutType: "normal", 
        assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] 
      };
      projectState.cards.push(nc); 
      saveAndRender();
      
      uploadCompressedImageToSupabase(file, newCardId).then(function(url) {
        nc.thumbnail = url; syncCardToCloud(nc); saveAndRender();
      });
      return;
    }

    var rawData = e.dataTransfer.getData("text/plain"); var draggedIds = [];
    try { draggedIds = JSON.parse(rawData); } catch (err) { if (rawData) draggedIds = [rawData]; }
    if (!draggedIds.length) return;
    
    pushUndo();
    var targetP = parseInt(pageNum, 10);
    draggedIds.forEach(function(id, idx) {
      var card = projectState.cards.find(function(c) { return c.id === id; });
      if (card) { 
        if (!isNaN(targetP)) card.page = String(targetP + idx);
        else card.page = pageNum;
        syncCardToCloud(card); 
      }
    });
    selectedCardIds.clear(); saveAndRender();
  });
}

function openModal(card) {
  currentEditingCard = card; 
  tempThumbnailBase64 = card.thumbnail || "";
  tempChatsList = card.chats ? card.chats.slice() : [];
  
  var tEl = document.getElementById("editTitle"); if (tEl) tEl.value = card.title || ""; 
  var cEl = document.getElementById("editCategory"); if (cEl) cEl.value = card.category || "";
  var aEl = document.getElementById("editAssignee"); if (aEl) aEl.value = card.assignee || ""; 
  var mEl = document.getElementById("editMemo"); if (mEl) mEl.value = card.memo || ""; 
  
  setupModalImageDropZone(card);
  setupModalPageNavigation(card);

  var chatUser = document.getElementById("chatUserInput");
  if (chatUser && currentUser) { chatUser.value = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0]; }

  populateStatusOptions(card.status || "未設定"); 
  renderChatThread();
  
  var editM = document.getElementById("editModal");
  if (editM) editM.classList.add("active");
}

function renderModalPreviewImage(card) {
  var previewContainer = document.getElementById("thumbPreviewContainer");
  if (!previewContainer) return;
  if (card && card.thumbnail) {
    previewContainer.innerHTML = '<img src="' + card.thumbnail + '" style="width:100%; height:100%; object-fit:contain; border-radius:4px;" alt="プレビュー">';
  } else {
    previewContainer.innerHTML = '<span class="thumb-placeholder">画像・PDFをドラッグ＆ドロップ<br>またはクリックして選択</span>';
  }
}

function setupModalImageDropZone(card) {
  var dropzone = document.getElementById("thumbDropzone");
  var fileInput = document.getElementById("thumbFileInput");
  if (!dropzone) return;
  renderModalPreviewImage(card);

  dropzone.onclick = function(e) {
    if(e.target.id === 'removeThumbBtn') return; 
    if (fileInput) fileInput.click();
  };
  if (fileInput) {
    fileInput.onchange = function(e) {
      if (e.target.files && e.target.files.length > 0) handleModalFileUpload(e.target.files[0], card);
    };
  }

  dropzone.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "#ebf8ff"; };
  dropzone.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; };
  dropzone.ondrop = function(e) {
    e.preventDefault(); e.stopPropagation();
    dropzone.style.background = "transparent";
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) handleModalFileUpload(e.dataTransfer.files[0], card);
  };
}

function handleModalFileUpload(file, card) {
  uploadCompressedImageToSupabase(file, card.id).then(function(base64Url) {
    card.thumbnail = base64Url;
    setupModalImageDropZone(card); 
    triggerAutoSaveCard();
  });
}

function getPageSortValue(pageStr) {
  if (!pageStr) return 9999;
  var p = String(pageStr).toUpperCase();
  if (p === "H1" || p === "表紙") return -2;
  if (p === "H2" || p === "表紙裏") return -1;
  if (p === "H3" || p === "裏表紙裏") return 9997;
  if (p === "H4" || p === "裏表紙") return 9998;
  if (p === "枠外") return 10000;
  if (p === "中止") return 10001;
  var num = parseInt(p, 10);
  return isNaN(num) ? 9999 : num;
}

// 🌟 左開き/右開きの逆転に対応したループ移動ロジック 🌟
function setupModalPageNavigation(currentCard) {
  var prevBtn = document.getElementById("prevPageBtn");
  var nextBtn = document.getElementById("nextPageBtn");
  var allCards = projectState.cards || [];
  
  // H1 -> 1 -> 2 ... -> H4 の順
  var sortedCards = allCards.slice().sort(function(a, b) { 
    return getPageSortValue(a.page) - getPageSortValue(b.page); 
  });
  
  var currentIndex = sortedCards.findIndex(function(c) { return c.id === currentCard.id; });
  if (currentIndex === -1) return;
  var len = sortedCards.length;
  var isRightBinding = projectState.binding === "right";

  if (prevBtn) {
    prevBtn.onclick = function(e) {
      e.stopPropagation();
      // 右開き：左を押すとページが増える(進む) / 左開き：左を押すとページが減る(戻る)
      var nextIndex = isRightBinding ? (currentIndex + 1) % len : (currentIndex - 1 + len) % len;
      saveModalCardDataToMemory(); openModal(sortedCards[nextIndex]);
    };
  }
  if (nextBtn) {
    nextBtn.onclick = function(e) {
      e.stopPropagation();
      // 右開き：右を押すとページが減る(戻る) / 左開き：右を押すとページが増える(進む)
      var nextIndex = isRightBinding ? (currentIndex - 1 + len) % len : (currentIndex + 1) % len;
      saveModalCardDataToMemory(); openModal(sortedCards[nextIndex]);
    };
  }
}

function renderChatThread() {
  var b = document.getElementById("chatThreadBox"); if (!b) return; b.innerHTML = "";
  if (tempChatsList.length) {
    tempChatsList.forEach(function(c) {
      var item = document.createElement("div"); item.className = "chat-message-item";
      item.innerHTML = '<div class="chat-msg-header"><span>👤 ' + c.user + '</span><span class="chat-msg-time">' + c.time + '</span></div><div>' + c.msg + '</div>';
      b.appendChild(item);
    });
    b.scrollTop = b.scrollHeight;
  } else { b.innerHTML = '<span style="font-size:11px;color:#a0aec0;text-align:center;">コメントなし</span>'; }
}

function saveModalCardDataToMemory() {
  if (!currentEditingCard) return;
  var targetCard = projectState.cards.find(function(c) { return c.id === currentEditingCard.id; });
  if (!targetCard) targetCard = currentEditingCard;

  var tEl = document.getElementById("editTitle"); if (tEl) targetCard.title = tEl.value.trim() || "無題";
  var cEl = document.getElementById("editCategory"); if (cEl) targetCard.category = cEl.value.trim() || "未設定";
  var sEl = document.getElementById("editStatus"); if (sEl) targetCard.status = sEl.value || "未設定";
  var aEl = document.getElementById("editAssignee"); if (aEl) targetCard.assignee = aEl.value.trim() || "";
  var mEl = document.getElementById("editMemo"); if (mEl) targetCard.memo = mEl.value.trim();
  targetCard.chats = tempChatsList;
}

function closeModal() { 
  var editM = document.getElementById("editModal");
  if (editM) editM.classList.remove("active"); 
  currentEditingCard = null; 
}

function deleteModalCard() {
  if (!currentEditingCard) return;
  if (confirm("カードを削除しますか？")) {
    deleteCardFromCloud(currentEditingCard.id);
    projectState.cards = projectState.cards.filter(function(c) { return c.id !== currentEditingCard.id; });
    closeModal(); saveAndRender();
  }
}

function processFileToFastThumbnail(file, maxPx, quality, cb) {
  if (!file) return cb("");
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var cv = document.createElement("canvas"); 
      var w = img.width, h = img.height;
      if (w > maxPx) { h *= maxPx / w; w = maxPx; } 
      cv.width = w; cv.height = h;
      cv.getContext("2d").drawImage(img, 0, 0, w, h); 
      cb(cv.toDataURL("image/jpeg", quality));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}
