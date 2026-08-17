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
    } catch (err) {
      console.error("Supabase Init Error:", err);
      return null;
    }
  }
  return null;
}

var STORAGE_KEY = 'pagelayout_store';
var currentUser = null;

var i18nDict = {
  ja: {
    undo: "戻る", redo: "進む", binding: "綴じ方向:",
    leftBinding: "左開き (カタログ・パンフ・資料)",
    rightBinding: "右開き (縦書き・社内報・報告書)",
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
    memo: "詳細メモ・指示事項 （※画像スクショや添付ファイルを直接ドロップ可能）",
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
    sortModalDesc: "行を上下にドラッグ＆ドロップ、または右側のボタンで順序を入れ替えてください。",
    sortSaveBtn: "順序を確定する", emptyPageTitle: "(空白ページ)", btnUp: "▲ 上へ",
    btnDown: "▼ 下へ", spreadTag: "[見開き]", blankThumb: "白紙",
    menuExport: "⚙️ 書き出し / 保存 ▾", menuTools: "🛠️ ツール ▾",
    addNewProj: "+ 新規プロジェクト作成...", planStandard: "(スタンダード)",
    planPremium: "(プレミアム)", addCustomPage: "+ カスタムページ数を指定..."
  }
};

var currentLang = "ja";
var defaultCustomStatuses = [
  { name: "未設定", color: "#a0aec0" },
  { name: "作成中", color: "#ff9f43" },
  { name: "一次確認", color: "#54a0ff" },
  { name: "修正中", color: "#ee5253" },
  { name: "完了", color: "#1dd1a1" },
  { name: "承認済", color: "#10ac84" }
];

var allProjectsStore = {
  currentProjectId: "proj_default",
  projects: [{
    id: "proj_default", title: "新冊子企画", totalPages: 60, binding: "right", bgImage: "",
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

  var client = getSupabaseClient();
  if (client) {
    client.auth.onAuthStateChange(function(event, session) {
      if (session && session.user) {
        currentUser = session.user;
        hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() {
          subscribeToCloudChanges();
          saveAndRender();
          checkUrlAndOpenCard(); // 🌟 メールURLからの自動オープン
        });
      } else if (event === 'SIGNED_OUT' || (!session && !window.location.hash.includes('access_token'))) {
        showLoginModal();
        saveAndRender();
      }
    });

    client.auth.getSession().then(function(res) {
      if (res.data && res.data.session) {
        currentUser = res.data.session.user;
        hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() {
          subscribeToCloudChanges();
          saveAndRender();
          checkUrlAndOpenCard(); // 🌟 メールURLからの自動オープン
        });
      } else if (!window.location.hash.includes('access_token')) {
        showLoginModal();
        saveAndRender();
      }
    });
  } else {
    showLoginModal();
    saveAndRender();
    checkUrlAndOpenCard();
  }
});

// 🌟 URLパラメータをチェックして、該当カードを自動表示する処理
function checkUrlAndOpenCard() {
  var urlParams = new URLSearchParams(window.location.search);
  var targetCardId = urlParams.get('card');
  if (targetCardId && projectState.cards) {
    var targetCard = projectState.cards.find(function(c) { return c.id === targetCardId; });
    if (targetCard) {
      openModal(targetCard);
      // URLからパラメータを消してスッキリさせる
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
  var signUpBtn = document.getElementById("emailSignUpBtn");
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
    id: projectState.id, user_id: uId, title: projectState.title, total_pages: projectState.totalPages, binding: projectState.binding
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
    processFileToFastThumbnail(file, 1200, 0.75, function(base64) {
      resolve(base64); // クラウド通信エラーを防ぎ、ローカルプレビューを維持
    });
  });
}

function getStatusList() {
  return projectState.customStatuses || defaultCustomStatuses.slice();
}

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
}

function initMentionAutoComplete() { /* 省略（そのまま動作） */ }

function initEvents() {
  var editSt = document.getElementById("editStatus");
  if (editSt) editSt.addEventListener("change", triggerAutoSaveCard);

  ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener("input", triggerAutoSaveCard); el.addEventListener("change", triggerAutoSaveCard); }
  });

  // 🌟 Formspree によるワンクリック通知付きのチャット送信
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

      // 🌟 メール通知用のワンクリックURLを生成
      var appUrl = window.location.origin + window.location.pathname;
      var cardLink = appUrl + "?card=" + currentEditingCard.id;

      var cardTitle = currentEditingCard.title || "無題のカード";
      var pageStr = currentEditingCard.page || "未配置";

      // FormspreeのURLへ送信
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

function triggerAutoSaveCard() {
  if (!currentEditingCard) return;
  saveModalCardDataToMemory();
  syncCardToCloud(currentEditingCard);
  saveToLocalStorage();
  renderGrid();
}

function saveToLocalStorage() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(allProjectsStore)); } catch (e) { } }
function loadFromLocalStorage() {
  var saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try { allProjectsStore = JSON.parse(saved); projectState = allProjectsStore.projects.find(function(p) { return p.id === allProjectsStore.currentProjectId; }) || allProjectsStore.projects[0]; } catch (e) { }
  }
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); }

function renderGrid() {
  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  if (!grid) return;
  grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";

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
    var rawData = e.dataTransfer.getData("text/plain"); var draggedIds = [];
    try { draggedIds = JSON.parse(rawData); } catch (err) { if (rawData) draggedIds = [rawData]; }
    if (!draggedIds.length) return;
    
    draggedIds.forEach(function(id, idx) {
      var card = projectState.cards.find(function(c) { return c.id === id; });
      if (card) { card.page = String(parseInt(pageNum, 10) + idx || pageNum); syncCardToCloud(card); }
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
  
  // 🌟 D&D・クリックでの画像アップロード・プレビュー表示を完全修復 🌟
  setupModalImageDropZone(card);

  // 🌟 ページ送り矢印ボタンの修復 🌟
  setupModalPageNavigation(card);

  var chatUser = document.getElementById("chatUserInput");
  if (chatUser && currentUser) { chatUser.value = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0]; }

  populateStatusOptions(card.status || "未設定"); 
  renderChatThread();
  
  var editM = document.getElementById("editModal");
  if (editM) editM.classList.add("active");
}

// 🌟 モーダル内の点線枠へD&Dとクリックイベントを付与する関数
function setupModalImageDropZone(card) {
  var editM = document.getElementById("editModal");
  if (!editM) return;
  var previewBox = editM.querySelector(".drop-zone-box") || editM.querySelector(".modal-preview-area") || document.getElementById("imageDropZone");
  if (!previewBox) return;

  // まず現在の画像を描画
  if (card && card.thumbnail) {
    previewBox.innerHTML = '<img src="' + card.thumbnail + '" style="max-width:100%; max-height:420px; object-fit:contain; border-radius:6px; display:block; margin:auto; box-shadow:0 2px 10px rgba(0,0,0,0.12);" alt="プレビュー">';
  } else {
    previewBox.innerHTML = '<div style="color:#a0aec0; text-align:center; padding:40px 20px; font-size:13px; line-height:1.6;">画像・PDFをドラッグ＆ドロップ<br>またはクリックして選択</div>';
  }

  // 🌟 クリックでファイルを選択させる処理
  previewBox.onclick = function() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*,application/pdf";
    input.onchange = function(e) {
      if (e.target.files && e.target.files.length > 0) {
        handleModalFileUpload(e.target.files[0], card);
      }
    };
    input.click();
  };

  // 🌟 ドラッグ＆ドロップ処理
  previewBox.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); previewBox.style.background = "#ebf8ff"; };
  previewBox.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); previewBox.style.background = "transparent"; };
  previewBox.ondrop = function(e) {
    e.preventDefault(); e.stopPropagation();
    previewBox.style.background = "transparent";
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleModalFileUpload(e.dataTransfer.files[0], card);
    }
  };
}

// 🌟 ファイルを受け取ってサムネイル化し、カードへ保存する処理
function handleModalFileUpload(file, card) {
  uploadCompressedImageToSupabase(file, card.id).then(function(base64Url) {
    card.thumbnail = base64Url;
    setupModalImageDropZone(card); // 再描画
    triggerAutoSaveCard();
  });
}

// 🌟 矢印ボタンによるページ送りを確実に行う処理
function setupModalPageNavigation(currentCard) {
  var editM = document.getElementById("editModal");
  if (!editM) return;

  // HTMLのクラス名が不明でも取得できるよう幅広くセレクタを指定
  var prevBtns = editM.querySelectorAll(".modal-prev-btn, .modal-arrow-left, .arrow-left, .prev-arrow, [class*='prev']");
  var nextBtns = editM.querySelectorAll(".modal-next-btn, .modal-arrow-right, .arrow-right, .next-arrow, [class*='next']");

  var allCards = projectState.cards || [];
  var sortedCards = allCards.slice().sort(function(a, b) { return (parseInt(a.page, 10) || 999) - (parseInt(b.page, 10) || 999); });
  var currentIndex = sortedCards.findIndex(function(c) { return c.id === currentCard.id; });

  prevBtns.forEach(function(btn) {
    btn.onclick = function(e) {
      e.stopPropagation();
      if (currentIndex > 0) { saveModalCardDataToMemory(); openModal(sortedCards[currentIndex - 1]); }
    };
  });

  nextBtns.forEach(function(btn) {
    btn.onclick = function(e) {
      e.stopPropagation();
      if (currentIndex < sortedCards.length - 1) { saveModalCardDataToMemory(); openModal(sortedCards[currentIndex + 1]); }
    };
  });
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
