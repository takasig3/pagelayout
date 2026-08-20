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
    leftBinding: "左開き (カタログ・パンフ・提案資料)", 
    rightBinding: "右開き (縦書き・書籍・報告書)",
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
    memo: "詳細メモ・指示事項", memoPlaceholder: "注意事項や文字校正などのメモ...",
    chat: "💬 チャット・コメントスレッド", send: "送信", deleteCard: "カード削除",
    save: "自動保存中...", cancel: "キャンセル", sendInvite: "招待メール送信",
    frontCover: "表紙", backCover: "裏表紙", spreadLabel: "", youOwner: "あなた (作成者)",
    statusUnset: "未設定", statusRough: "ラフ", status1st: "初校",
    status2nd: "再校", statusCheck: "責了", statusDone: "校了",
    sortModalTitle: "📋 リスト表示でページ順を並び替え",
    sortModalDesc: "行を上下にドラッグ＆ドロップして順序を入れ替えてください。(空白ページも含みます)",
    sortSaveBtn: "順序を確定する", emptyPageTitle: "(空白ページ)",
    menuExport: "⚙️ 書き出し / 保存 ▾", menuTools: "🛠️ ツール ▾",
    addNewProj: "+ 新規プロジェクト作成...", planStandard: "(スタンダード)",
    planPremium: "(プレミアム)", addCustomPage: "+ カスタムページ数を指定...",
    addCardPrompt: "カード名を入力してください:", addCardDefault: "新規カード",
    newProjectPrompt: "新プロジェクト名を入力してください:", newProjectDefault: "新冊子企画",
    renameProjectPrompt: "プロジェクト名を変更:", confirmDeleteCard: "このカードを削除しますか？",
    conflictTitle: "🔀 移動先の配置方法を選択",
    conflictMsg: "移動先には既にカードが配置されています。どのように配置しますか？",
    shiftOpt: "➡️ 以降の各ページを後ろにずらす", swapOpt: "🔄 カードの位置を入れ替える",
    stackOpt: "🥞 重ねる (同じページに縦積み)"
  },
  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:",
    leftBinding: "Left-to-Right (Catalogs, Pamphlets)", 
    rightBinding: "Right-to-Left (Vertical, Books, Reports)",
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
    save: "Saving...", cancel: "Cancel", sendInvite: "Send Invite",
    frontCover: "Front Cover", backCover: "Back Cover", spreadLabel: "", youOwner: "You (Owner)",
    statusUnset: "Unset", statusRough: "Rough", status1st: "1st Check",
    status2nd: "Revising", statusCheck: "Done", statusDone: "Approved",
    sortModalTitle: "Sort Pages", sortModalDesc: "Drag and drop to reorder pages (including empty pages).",
    sortSaveBtn: "Save Order", emptyPageTitle: "(Empty Page)",
    menuExport: "Export ▾", menuTools: "Tools ▾",
    addNewProj: "+ New Project...", planStandard: "(Standard)",
    planPremium: "(Premium)", addCustomPage: "+ Custom Pages...",
    addCardPrompt: "Enter Card Name:", addCardDefault: "New Card",
    newProjectPrompt: "Enter New Project Name:", newProjectDefault: "New Project",
    renameProjectPrompt: "Change Project Title:", confirmDeleteCard: "Delete this card?",
    conflictTitle: "Conflict Resolution",
    conflictMsg: "There is already a card on this page.",
    shiftOpt: "Shift remaining pages", swapOpt: "Swap card locations",
    stackOpt: "Stack together"
  }
};

var currentLang = "ja";

var defaultCustomStatuses = [
  { name: "未設定", color: "#a0aec0" }, { name: "ラフ", color: "#f1c40f" },
  { name: "初校", color: "#3498db" }, { name: "再校", color: "#e74c3c" },
  { name: "責了", color: "#2ecc71" }, { name: "校了", color: "#9b59b6" }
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
var tempSortItemsList = []; var draggedSortIndex = null;

document.addEventListener("DOMContentLoaded", function() {
  loadFromLocalStorage();
  
  document.querySelectorAll(".dropdown-menu").forEach(function(m) { m.remove(); });
  document.querySelectorAll("span, i, a, div").forEach(function(e) {
    if (e.innerText && e.innerText.trim() === "✏️") e.remove();
  });

  initEvents(); 
  initModalBackdropEvents();
  updateUndoRedoButtons(); 

  var client = getSupabaseClient();
  if (client) {
    client.auth.onAuthStateChange(function(event, session) {
      if (session && session.user) {
        currentUser = session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
      } else if (event === 'SIGNED_OUT' || (!session && !window.location.hash.includes('access_token'))) {
        showLoginModal(); saveAndRender();
      }
    });
    client.auth.getSession().then(function(res) {
      if (res.data && res.data.session) {
        currentUser = res.data.session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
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
  document.addEventListener("click", function(e) {
    if (e.target.classList.contains("modal-backdrop") || e.target.classList.contains("modal-overlay") || e.target.id === "inviteModal" || e.target.id === "sortModal" || e.target.id === "editModal" || e.target.id === "imageViewerModal" || e.target.id === "conflictModal") {
      e.target.classList.remove("active"); e.target.style.display = "none";
      if(e.target.id === "editModal") currentEditingCard = null;
    }
    if (e.target.closest(".close-btn") || e.target.closest(".modal-close") || e.target.innerText === "×" || e.target.innerText === "✖") {
      var modal = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (modal) { modal.classList.remove("active"); modal.style.display = "none"; if(modal.id === "editModal") currentEditingCard = null; }
    }
    if (e.target.innerText && e.target.innerText.includes("キャンセル")) {
      var m = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (m) { m.classList.remove("active"); m.style.display = "none"; }
    }
  });
}

function showLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.add("active"); lm.style.display = "flex"; } }
function hideLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.remove("active"); lm.style.display = "none"; } }

function initAuthEvents() { /* 認証初期化 */ }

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
      if (p.collaborators) {
        try { projectState.collaborators = typeof p.collaborators === 'string' ? JSON.parse(p.collaborators) : p.collaborators; } catch(e){}
      }
      if (p.custom_statuses) {
        try { projectState.customStatuses = typeof p.custom_statuses === 'string' ? JSON.parse(p.custom_statuses) : p.custom_statuses; } catch(e){}
      }
    }
    return client.from('cards').select('*').eq('project_id', projectState.id).then(function(cRes) {
      if (cRes.data && cRes.data.length > 0) {
        var localCards = projectState.cards || [];
        projectState.cards = cRes.data.map(function(c) {
          var existing = localCards.find(function(lc) { return lc.id === c.id; }) || {};
          
          var parsedFiles = c.files || [];
          var parsedLinks = c.links || [];
          var parsedChats = c.chats || [];
          if (typeof c.files === 'string') try { parsedFiles = JSON.parse(c.files); } catch(e){}
          if (typeof c.links === 'string') try { parsedLinks = JSON.parse(c.links); } catch(e){}
          if (typeof c.chats === 'string') try { parsedChats = JSON.parse(c.chats); } catch(e){}

          return {
            id: c.id, title: c.title || existing.title || "無題", page: c.page || existing.page || "枠外", 
            category: c.category || existing.category || "未設定", status: c.status || existing.status || "未設定",
            layoutType: c.layout_type || existing.layoutType || "normal", assignee: c.assignee || existing.assignee || "", 
            memo: c.memo || existing.memo || "", thumbnail: c.thumbnail_url || existing.thumbnail || "",
            files: parsedFiles, links: parsedLinks, chats: parsedChats
          };
        });
      }
    });
  }).catch(function(err){ console.warn("Cloud Fetch Warn:", err); });
}

function subscribeToCloudChanges() {
  var client = getSupabaseClient(); if (!client) return;
  client.removeAllChannels();
  client.channel('realtime_all_' + projectState.id).on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() { 
    fetchProjectAndCardsFromCloud().then(function() { 
      saveAndRender(); 
      if(currentEditingCard) {
        var updatedCard = projectState.cards.find(function(c) { return c.id === currentEditingCard.id; });
        if(updatedCard) {
          tempFilesList = updatedCard.files || [];
          tempLinksList = updatedCard.links || [];
          renderMemoImagePreviews();
        }
      }
    }); 
  }).subscribe();
}

function syncAllCardsToCloudWithDetails() {
  var client = getSupabaseClient(); if (!client) return Promise.resolve({ success: false });
  var uId = currentUser ? currentUser.id : "43845eac-f74e-a47b-a56c-e2c6547a8b37";

  return client.from('projects').upsert({ 
    id: projectState.id, user_id: uId, title: projectState.title, total_pages: projectState.totalPages, 
    binding: projectState.binding, bg_image: projectState.bgImage,
    collaborators: projectState.collaborators || [],
    custom_statuses: projectState.customStatuses || defaultCustomStatuses
  }).then(function(pRes) {
    if (pRes.error) console.warn("Project Sync Error:", pRes.error.message);
    if (!projectState.cards || projectState.cards.length === 0) return { success: true };
    var cardRecords = projectState.cards.map(function(c) { 
      return { 
        id: c.id, project_id: projectState.id, title: c.title || "無題", 
        page: String(c.page || "枠外"), status: c.status || "未設定",
        memo: c.memo || "", thumbnail_url: c.thumbnail || "",
        files: c.files || [],
        links: c.links || [],
        chats: c.chats || []
      }; 
    });
    return client.from('cards').upsert(cardRecords).then(function(cRes) {
      if (cRes.error) console.warn("Cards Sync Error:", cRes.error.message);
      return { success: true }; 
    }).catch(function(err){ console.warn("Cards Sync Exception:", err); });
  }).catch(function(err){ console.warn("Projects Sync Exception:", err); });
}

function syncProjectToCloud() { syncAllCardsToCloudWithDetails(); }
function syncCardToCloud(c) { syncAllCardsToCloudWithDetails(); }
function deleteCardFromCloud(id) { var client = getSupabaseClient(); if (client) client.from('cards').delete().eq('id', id).catch(function(){}); }

function processFileToFastThumbnail(file, maxPx, quality, cb) {
  if (!file) return cb("");
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var cv = document.createElement("canvas"); 
      var w = img.width, h = img.height;
      if (w > maxPx || h > maxPx) {
        if (w > h) { h = Math.round(h * maxPx / w); w = maxPx; }
        else { w = Math.round(w * maxPx / h); h = maxPx; }
      }
      cv.width = w; cv.height = h;
      var ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      cb(cv.toDataURL("image/jpeg", quality));
    };
    img.onerror = function() { cb(""); };
    img.src = e.target.result;
  };
  reader.onerror = function() { cb(""); };
  reader.readAsDataURL(file);
}

function uploadCompressedImageToSupabase(file, cardId) {
  return new Promise(function(resolve) { processFileToFastThumbnail(file, 800, 0.65, function(base64) { resolve(base64); }); });
}

function getStatusList() { return projectState.customStatuses || defaultCustomStatuses; }

function getStatusColor(statusName) {
  var list = getStatusList();
  var found = list.find(function(s) { return (typeof s === 'object') ? (s.name === statusName) : (s === statusName); });
  if (found && typeof found === 'object' && found.color) return found.color;
  return "#718096";
}

function populateStatusOptions(selVal) {
  var s = document.getElementById("editStatus"); if (!s) return;
  s.innerHTML = "";
  var list = getStatusList();
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  list.forEach(function(stObj) {
    var name = typeof stObj === 'object' ? stObj.name : stObj;
    var o = document.createElement("option"); o.value = name; o.innerText = d[name] || name;
    if (name === selVal) o.selected = true; s.appendChild(o);
  });

  var addOpt = document.createElement("option");
  addOpt.value = "__add_new_status__";
  addOpt.innerText = "+ 新規ステータス追加...";
  s.appendChild(addOpt);

  var currentColor = getStatusColor(selVal);
  s.style.backgroundColor = (selVal === "未設定") ? "#fff" : currentColor;
  s.style.color = (selVal === "未設定") ? "#2d3748" : "#fff";
  s.style.fontWeight = "bold";

  var existingPalette = document.getElementById("miniColorPalette");
  if(existingPalette) existingPalette.remove();

  var palette = document.createElement("div");
  palette.id = "miniColorPalette";
  palette.style.cssText = "display:flex; flex-wrap:wrap; width:220px; gap:6px; margin-top:8px;";
  
  var colors = ["#2ecc71", "#f1c40f", "#f39c12", "#ff6b81", "#a29bfe", "#54a0ff", "#48dbfb", "#8dc63f", "#e056fd", "#7f8c8d"];

  colors.forEach(function(c) {
    var dot = document.createElement("div");
    dot.style.cssText = "width:32px; height:24px; border-radius:4px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:bold; background-color:" + c + "; transition:transform 0.1s;";
    
    if (c === currentColor && selVal !== "未設定") {
      dot.innerHTML = "✓";
      dot.style.boxShadow = "0 0 0 2px #fff, 0 0 0 2px " + c;
    }
    
    dot.onclick = function(e) {
      e.stopPropagation();
      if(selVal === "未設定") return;
      
      var stList = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
      var st = stList.find(function(x) { return x.name === selVal; });
      if(st) { st.color = c; } 
      else { stList.push({ name: selVal, color: c }); }
      
      projectState.customStatuses = stList;
      syncProjectToCloud();
      populateStatusOptions(selVal); 
      saveAndRender(); 
      triggerAutoSaveCard();
    };
    dot.onmouseover = function() { dot.style.transform = "scale(1.1)"; };
    dot.onmouseout = function() { dot.style.transform = "scale(1)"; };
    palette.appendChild(dot);
  });
  
  s.parentNode.appendChild(palette);
}

function pushUndo() { undoStack.push(JSON.stringify(projectState)); redoStack = []; updateUndoRedoButtons(); }
function performUndo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(undoStack.pop());
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}
function performRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(redoStack.pop()));
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}

function updateUndoRedoButtons() {
  var allBtns = Array.from(document.querySelectorAll("button, .btn, span, a, div"));
  var uBtn = document.getElementById("undoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("戻る"); });
  var rBtn = document.getElementById("redoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("進む"); });
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (uBtn) {
    uBtn.id = "undoBtn"; uBtn.innerText = d.undo + " (" + undoStack.length + ")"; uBtn.onclick = performUndo;
    if (undoStack.length > 0) { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold; margin-right:8px;"; } 
    else { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default; margin-right:8px;"; }
  }
  if (rBtn) {
    rBtn.id = "redoBtn"; rBtn.innerText = d.redo + " (" + redoStack.length + ")"; rBtn.onclick = performRedo;
    if (redoStack.length > 0) { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold;"; } 
    else { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default;"; }
  }
}

function exportToPdf() { window.print(); }
function exportToJpg() {
  var grid = document.getElementById("daiwariGrid") || document.body;
  if (window.html2canvas) {
    html2canvas(grid).then(function(canvas) {
      var link = document.createElement('a');
      link.download = (projectState.title || 'PageLayout') + '.jpg';
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
    });
  } else { window.print(); }
}

function toggleDropdownPopover(targetBtn, menuType) {
  var existing = document.getElementById("activeDropdownPopover");
  if (existing) {
    var same = existing.dataset.type === menuType;
    existing.remove();
    if (same) return;
  }

  var rect = targetBtn.getBoundingClientRect();
  var menu = document.createElement("div");
  menu.id = "activeDropdownPopover";
  menu.dataset.type = menuType;
  menu.style.cssText = "position:fixed; top:" + (rect.bottom + 4) + "px; left:" + rect.left + "px; background:#fff; border:1px solid #cbd5e0; border-radius:8px; box-shadow:0 10px 25px rgba(0,0,0,0.15); z-index:10000; display:flex; flex-direction:column; min-width:160px; overflow:hidden; padding:4px 0;";

  var d = i18nDict[currentLang] || i18nDict.ja;
  var items = [
    { label: "📄 " + d.exportPdf, action: exportToPdf },
    { label: "🖼️ " + d.exportJpg, action: exportToJpg },
    { label: "💾 " + d.exportJson, action: exportProjectJson },
    { label: "📂 " + d.importJson, action: importProjectJson }
  ];

  items.forEach(function(it) {
    var row = document.createElement("div");
    row.style.cssText = "padding:10px 16px; font-size:13px; color:#2d3748; cursor:pointer; transition:background 0.1s;";
    row.innerText = it.label;
    row.onmouseover = function() { row.style.background = "#ebf8ff"; };
    row.onmouseout = function() { row.style.background = "#fff"; };
    row.onclick = function(e) {
      e.stopPropagation();
      menu.remove();
      it.action();
    };
    menu.appendChild(row);
  });

  document.body.appendChild(menu);
}

function exportProjectJson() {
  var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectState, null, 2));
  var downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", (projectState.title || "pagelayout") + ".json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function importProjectJson() {
  var fileInput = document.createElement("input");
  fileInput.type = "file"; fileInput.accept = ".json";
  fileInput.onchange = function(e) {
    if (e.target.files && e.target.files[0]) {
      var reader = new FileReader();
      reader.onload = function(evt) {
        try {
          var imported = JSON.parse(evt.target.result);
          if (imported && imported.id) {
            pushUndo();
            projectState = imported;
            syncProjectToCloud();
            saveAndRender();
            alert("JSONファイルからプロジェクトを復元しました！");
          }
        } catch(err) { alert("JSONファイルの読み込みに失敗しました。"); }
      };
      reader.readAsText(e.target.files[0]);
    }
  };
  fileInput.click();
}

function renameCurrentProject() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var newTitle = prompt(d.renameProjectPrompt || "プロジェクト名を変更:", projectState.title || "新冊子企画");
  if (newTitle && newTitle.trim()) {
    pushUndo();
    projectState.title = newTitle.trim();
    syncProjectToCloud();
    saveAndRender();
  }
}

// 🌟 メンバー招待送信 & 共同編集メンバー自動追加
function sendInviteEmail(email, message) {
  if (!email || !email.includes("@")) return alert("有効なメールアドレスを入力してください。");

  var projSelectEl = document.querySelector('#projectSelect option:checked');
  var currentProjectName = (projSelectEl ? projSelectEl.text : null) || projectState.title || 'new test';

  var im = document.getElementById("inviteModal");
  if (im) { im.style.display = "none"; im.classList.remove("active"); }

  invokeSendEmailFunction({
    to_email: email,
    type: 'invite',
    project_name: currentProjectName,
    html: message ? ("<p>" + message + "</p>") : undefined
  }).then(function(res) {
    if (res && res.error) {
      console.error('招待メール送信エラー:', res.error);
      alert('招待メール送信エラー: ' + (res.error.message || res.error));
    } else {
      alert('招待メールを送信しました！');

      pushUndo();
      if (!projectState.collaborators) {
        projectState.collaborators = [];
      }
      var existingIndex = projectState.collaborators.findIndex(function(c) { return c.email === email; });
      if (existingIndex === -1) {
        var defaultName = email.split('@')[0];
        projectState.collaborators.push({
          email: email,
          name: defaultName
        });
        syncProjectToCloud();
        saveAndRender();
      }
    }
  });
}

// 🌟 共同編集メンバー一覧の表示・名前変更・削除機能
function renderCollaborators() {
  var memberListContainer = document.getElementById("memberList");
  if (!memberListContainer) return;
  memberListContainer.innerHTML = "";

  var collabs = projectState.collaborators || [];
  if (collabs.length === 0) {
    collabs = [{ email: "owner@co.com", name: "あなた (作成者)" }];
    projectState.collaborators = collabs;
  }

  collabs.forEach(function(member, index) {
    var tag = document.createElement("div");
    tag.className = "member-tag";
    tag.style.cssText = "background:#e6f7ff; color:#0079bf; font-weight:bold; font-size:12px; padding:4px 10px; border-radius:12px; border:1px solid #bae7ff; display:inline-flex; align-items:center; gap:6px; cursor:pointer; margin-right:6px; margin-bottom:6px;";
    
    var nameSpan = document.createElement("span");
    nameSpan.innerText = "👤 " + (member.name || member.email);
    nameSpan.title = "クリックして名前を変更";
    nameSpan.onclick = function() {
      var newName = prompt("メンバーの名前を変更:", member.name || member.email);
      if (newName && newName.trim() !== "") {
        pushUndo();
        member.name = newName.trim();
        syncProjectToCloud();
        saveAndRender();
      }
    };

    var removeBtn = document.createElement("button");
    removeBtn.className = "remove-member-btn";
    removeBtn.innerText = "×";
    removeBtn.title = "メンバーを削除";
    removeBtn.style.cssText = "color:#ff4757; border:none; background:none; font-weight:bold; cursor:pointer; font-size:12px; margin-left:4px;";
    removeBtn.onclick = function(e) {
      e.stopPropagation();
      if (confirm("「" + (member.name || member.email) + "」を共同編集メンバーから削除しますか？")) {
        pushUndo();
        projectState.collaborators.splice(index, 1);
        syncProjectToCloud();
        saveAndRender();
      }
    };

    tag.appendChild(nameSpan);
    tag.appendChild(removeBtn);
    memberListContainer.appendChild(tag);
  });
}

function initEvents() {
  var langSel = document.getElementById("langSelect");
  if (langSel) langSel.addEventListener("change", function(e) { applyLanguage(e.target.value); });

  var ps = document.getElementById("projectSelect");
  if (ps) {
    ps.addEventListener("change", function(e) {
      if (e.target.value === "__add_new_project__") {
        var d = i18nDict[currentLang] || i18nDict.ja;
        var pTitle = prompt(d.newProjectPrompt || "新プロジェクト名を入力してください:", d.newProjectDefault || "新冊子企画");
        if (pTitle && pTitle.trim() !== "") {
          var newProj = { id: "proj_" + Date.now(), title: pTitle.trim(), totalPages: 20, binding: "right", bgImage: "", collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: defaultCustomStatuses.slice(), cards: [] };
          allProjectsStore.projects.push(newProj); allProjectsStore.currentProjectId = newProj.id; projectState = newProj; syncProjectToCloud(); saveAndRender();
        } else { ps.value = allProjectsStore.currentProjectId; }
      } else {
        allProjectsStore.currentProjectId = e.target.value; projectState = allProjectsStore.projects.find(function(p) { return p.id === e.target.value; }) || allProjectsStore.projects[0];
        fetchProjectAndCardsFromCloud(); saveAndRender();
      }
    });
  }

  var bindSel = document.getElementById("bindingSelect");
  if (bindSel) {
    var d = i18nDict[currentLang] || i18nDict.ja;
    if(bindSel.options && bindSel.options.length >= 2) {
      bindSel.options[0].text = d.rightBinding;
      bindSel.options[1].text = d.leftBinding;
    }
    bindSel.addEventListener("change", function(e) { pushUndo(); projectState.binding = e.target.value; syncProjectToCloud(); saveAndRender(); });
  }

  var pageSel = document.getElementById("pageSelect");
  if (pageSel) pageSel.addEventListener("change", function(e) {
    if (e.target.value === "__custom__") {
      var val = parseInt(prompt("総ページ数を入力してください (例: 120)", projectState.totalPages), 10);
      if (!isNaN(val) && val > 0) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); } else { e.target.value = projectState.totalPages; }
    } else {
      var val = parseInt(e.target.value, 10);
      if (!isNaN(val)) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); }
    }
  });

  document.addEventListener("click", function(e) {
    var target = e.target;
    var elem = target.closest("button, .btn, div, span, a");
    var txt = elem ? (elem.innerText || "").trim() : "";
    var elemId = elem ? elem.id : "";

    if (target.id === "projectTitle" || target.classList.contains("edit-project-title")) {
      renameCurrentProject();
      return;
    }

    if (txt.includes("順序変更") || elemId === "openSortModalBtn" || elemId === "sortModalBtn") {
      e.preventDefault(); e.stopPropagation();
      createAndShowSortModal();
      return;
    }

    if (txt.includes("書き出し") || txt.includes("保存 ▾") || txt.includes("Export")) {
      e.preventDefault(); e.stopPropagation();
      toggleDropdownPopover(elem, "export");
      return;
    }

    if (elemId === "sendInviteSubmitBtn" || txt.includes("招待メール送信") || txt.includes("Send Invite")) {
      e.preventDefault(); e.stopPropagation();
      var im = document.getElementById("inviteModal");
      if (im) {
        var emailInput = im.querySelector("input[type='email']") || im.querySelector("#inviteEmailInput");
        var msgInput = im.querySelector("textarea") || im.querySelector("#inviteMsgInput");
        sendInviteEmail(emailInput ? emailInput.value : "", msgInput ? msgInput.value : "");
      }
      return;
    }

    if (!target.closest("#activeDropdownPopover")) {
      var pop = document.getElementById("activeDropdownPopover");
      if(pop) pop.remove();
    }
  });

  document.addEventListener("click", function(e) {
    if(e.target.innerText && (e.target.innerText.includes("メンバー招待") || e.target.innerText.includes("Invite"))) {
      var im = document.getElementById("inviteModal");
      if (!im) {
        im = document.createElement("div"); im.id = "inviteModal"; im.className = "modal-overlay";
        im.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
        im.innerHTML = '<div style="background:#fff;padding:24px;border-radius:8px;width:350px;">' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:16px;"><b>✉️ 共同編集メンバー招待</b><span class="close-btn" style="cursor:pointer;font-size:20px;">✖</span></div>' +
          '<input type="email" id="inviteEmailInput" placeholder="メールアドレス" style="width:100%;padding:8px;margin-bottom:12px;box-sizing:border-box;">' +
          '<textarea id="inviteMsgInput" placeholder="台割の共同編集をお願いします！" style="width:100%;height:60px;padding:8px;margin-bottom:12px;box-sizing:border-box;border:1px solid #ccc;border-radius:4px;"></textarea>' +
          '<button id="sendInviteSubmitBtn" style="width:100%;padding:10px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;">招待メール送信</button>' +
        '</div>';
        document.body.appendChild(im);
      }
      im.classList.add("active"); im.style.display = "flex";
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
    }
    if(e.target.innerText && (e.target.innerText.includes("背景変更") || e.target.innerText.includes("Change BG"))) {
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
      var fileInput = document.createElement("input");
      fileInput.type = "file"; fileInput.accept = "image/*";
      fileInput.onchange = function(evt) {
        if(evt.target.files && evt.target.files.length > 0) {
          uploadCompressedImageToSupabase(evt.target.files[0], "bg_" + Date.now()).then(function(url) { projectState.bgImage = url; syncProjectToCloud(); saveAndRender(); });
        }
      };
      fileInput.click();
    }
  });

  var addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", function() {
      var d = i18nDict[currentLang] || i18nDict.ja;
      var t = prompt(d.addCardPrompt || "カード名を入力してください:", d.addCardDefault || "新規カード");
      if (t) { pushUndo(); var nc = { id: "c_" + Date.now(), title: t, page: "枠外", category: "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] }; projectState.cards.push(nc); syncCardToCloud(nc); saveAndRender(); }
    });
  }

  var editSt = document.getElementById("editStatus");
  if (editSt) {
    editSt.addEventListener("change", function(e) { 
      if (e.target.value === "__add_new_status__") {
        var newName = prompt("新しいステータス名を入力してください:");
        if (newName && newName.trim()) {
           var list = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
           list.push({ name: newName.trim(), color: "#3498db" });
           projectState.customStatuses = list; 
           syncProjectToCloud(); 
           populateStatusOptions(newName.trim());
           if(currentEditingCard) { currentEditingCard.status = newName.trim(); triggerAutoSaveCard(); }
        } else { populateStatusOptions(currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定"); }
      } else {
        triggerAutoSaveCard(); 
        populateStatusOptions(e.target.value); 
      }
    });
  }

  ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener("input", triggerAutoSaveCard); el.addEventListener("change", triggerAutoSaveCard); }
  });

  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) {
    sendBtn.addEventListener("click", function() {
      if (!currentEditingCard) return;
      var u = document.getElementById("chatUserInput").value.trim() || "担当者";
      var m = document.getElementById("chatMsgInput").value.trim();
      if (!m) return;
      var d = new Date(); var timeStr = (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + String(d.getMinutes()).padStart(2, '0');
      
      tempChatsList.push({ user: u, msg: m, time: timeStr });
      document.getElementById("chatMsgInput").value = ""; 
      renderChatThread(); triggerAutoSaveCard();

      invokeSendEmailFunction({
        type: 'update',
        project_name: projectState.title || "新冊子企画",
        title: currentEditingCard.title || "無題",
        recipient: currentUser ? currentUser.email : undefined,
        html: "<p><strong>" + u + "</strong> さんよりコメントが追加されました:</p><blockquote style=\"background:#f4f5f7;padding:8px 12px;border-left:4px solid #0066cc;\">" + m + "</blockquote>"
      });
    });
  }

  var mClose = document.getElementById("modalCloseBtn");
  if (mClose) mClose.addEventListener("click", closeModal);
  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.addEventListener("click", deleteModalCard);
}

function getAllProjectPageSlots() {
  var pages = [];
  pages.push("H1");
  var honbun = projectState.totalPages - 2;
  for (var i = 1; i <= honbun; i++) {
    pages.push(String(i));
  }
  pages.push("H4");
  return pages;
}

function createAndShowSortModal() {
  var sm = document.getElementById("sortModal");
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (!sm) {
    sm = document.createElement("div"); sm.id = "sortModal"; sm.className = "modal-overlay";
    document.body.appendChild(sm);
  }

  sm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
  
  sm.innerHTML = 
    '<div style="background:#fff;padding:24px;border-radius:8px;width:420px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
        '<h3 id="sortTitle" style="margin:0;font-size:16px;">' + d.sortModalTitle + '</h3>' +
        '<button class="close-btn" style="border:none;background:none;font-size:24px;cursor:pointer;color:#a0aec0;">&times;</button>' +
      '</div>' +
      '<p id="sortDesc" style="font-size:12px;color:#718096;margin-top:0;">' + d.sortModalDesc + '</p>' +
      '<div id="sortItemsContainer" style="flex:1;overflow-y:auto;border:1px solid #e2e8f0;border-radius:6px;padding:8px;background:#f7fafc;display:flex;flex-direction:column;"></div>' +
      '<div style="margin-top:16px;text-align:right;">' +
        '<button id="saveSortBtn" style="padding:10px 20px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;">' + d.sortSaveBtn + '</button>' +
      '</div>' +
    '</div>';

  sm.querySelector(".close-btn").onclick = function() { sm.style.display = "none"; sm.classList.remove("active"); };
  sm.querySelector("#saveSortBtn").onclick = function() { saveSortedOrder(); sm.style.display = "none"; sm.classList.remove("active"); };

  sm.style.display = "flex";
  sm.classList.add("active");
  renderSortItems();
}

function renderSortItems() {
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  
  var slots = getAllProjectPageSlots();
  var itemsList = [];

  slots.forEach(function(pageVal) {
    var cardsOnPage = (projectState.cards || []).filter(function(c) { return String(c.page) === pageVal; });
    if (cardsOnPage.length > 0) {
      cardsOnPage.forEach(function(c) { itemsList.push({ pageVal: pageVal, card: c, isBlank: false }); });
    } else {
      itemsList.push({ pageVal: pageVal, card: null, isBlank: true });
    }
  });

  tempSortItemsList = itemsList;
  renderSortItemsWithArray(tempSortItemsList);
}

function renderSortItemsWithArray(arr) {
  tempSortItemsList = arr;
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;

  arr.forEach(function(itemData, index) {
    var item = document.createElement("div");
    item.draggable = true;
    item.style.cssText = "padding:10px;margin-bottom:6px;background:#fff;border:1px solid #cbd5e0;border-radius:6px;cursor:grab;display:flex;align-items:center;gap:12px;box-shadow:0 1px 2px rgba(0,0,0,0.05);";
    
    var pageLabel = itemData.pageVal === "H1" ? (d.frontCover + "(H1)") : (itemData.pageVal === "H4" ? (d.backCover + "(H4)") : (itemData.pageVal + "P"));

    if (!itemData.isBlank && itemData.card) {
      var thumb = itemData.card.thumbnail ? ('<img src="' + itemData.card.thumbnail + '" style="width:36px;height:36px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;">') : '<div style="width:36px;height:36px;background:#edf2f7;border-radius:4px;border:1px solid #e2e8f0;"></div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + thumb + '<div style="flex:1;font-size:13px;font-weight:500;">' + (itemData.card.title || "無題") + ' <span style="color:#3182ce;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    } else {
      var emptyThumb = '<div style="width:36px;height:36px;background:#f7fafc;border:1px dashed #cbd5e0;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#a0aec0;font-size:10px;">白紙</div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + emptyThumb + '<div style="flex:1;font-size:13px;color:#a0aec0;">' + (d.emptyPageTitle || "(空白ページ)") + ' <span style="color:#718096;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    }

    item.ondragstart = function(e) { draggedSortIndex = index; item.style.opacity = "0.4"; };
    item.ondragover = function(e) { e.preventDefault(); item.style.borderTop = "3px solid #3182ce"; };
    item.ondragleave = function(e) { item.style.borderTop = "1px solid #cbd5e0"; };
    item.ondrop = function(e) {
      e.preventDefault(); item.style.borderTop = "1px solid #cbd5e0";
      if (draggedSortIndex !== null && draggedSortIndex !== index) {
        var draggedItem = tempSortItemsList.splice(draggedSortIndex, 1)[0];
        tempSortItemsList.splice(index, 0, draggedItem);
        renderSortItemsWithArray(tempSortItemsList);
      }
    };
    item.ondragend = function() { item.style.opacity = "1"; };
    container.appendChild(item);
  });
}

function saveSortedOrder() {
  pushUndo();
  var slots = getAllProjectPageSlots();
  tempSortItemsList.forEach(function(itemData, idx) {
    var assignedPage = slots[idx] || slots[slots.length - 1];
    if (!itemData.isBlank && itemData.card) {
      var targetCard = projectState.cards.find(function(pc) { return pc.id === itemData.card.id; });
      if (targetCard) targetCard.page = assignedPage;
    }
  });
  syncProjectToCloud(); saveAndRender();
}

function showConflictModal(draggedCardIds, targetPageNum, isNewFile) {
  var cm = document.getElementById("conflictModal");
  var d = i18nDict[currentLang] || i18nDict.ja;

  if (!cm) {
    cm = document.createElement("div"); cm.id = "conflictModal"; cm.className = "modal-overlay";
    cm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;";
    cm.innerHTML = 
      '<div style="background:#fff;padding:24px;border-radius:8px;width:380px;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
        '<h3 style="margin-top:0;font-size:16px;">' + d.conflictTitle + '</h3>' +
        '<p style="font-size:13px;color:#4a5568;">' + d.conflictMsg + '</p>' +
        '<div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;">' +
          '<button id="conflictShiftBtn" style="padding:10px;background:#3182ce;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.shiftOpt + '</button>' +
          '<button id="conflictSwapBtn" style="padding:10px;background:#2b6cb0;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.swapOpt + '</button>' +
          '<button id="conflictStackBtn" style="padding:10px;background:#4a5568;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.stackOpt + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(cm);
  }

  cm.style.display = "flex"; cm.classList.add("active");

  cm.querySelector("#conflictShiftBtn").onclick = function() { executeConflictResolution("shift", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictSwapBtn").onclick = function() { executeConflictResolution("swap", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictStackBtn").onclick = function() { executeConflictResolution("stack", draggedCardIds, targetPageNum); cm.style.display = "none"; };
}

function executeConflictResolution(mode, draggedCardIds, targetPageNum) {
  pushUndo();
  var targetP = parseInt(targetPageNum, 10);
  var cards = projectState.cards || [];

  if (mode === "stack") {
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "swap") {
    var existingCard = cards.find(function(x) { return String(x.page) === String(targetPageNum) && !draggedCardIds.includes(x.id); });
    var firstDragged = cards.find(function(x) { return x.id === draggedCardIds[0]; });
    var sourcePage = firstDragged ? firstDragged.page : "枠外";
    if (existingCard) existingCard.page = sourcePage;
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "shift") {
    if (!isNaN(targetP)) {
      cards.forEach(function(c) {
        var pNum = parseInt(c.page, 10);
        if (!isNaN(pNum) && pNum >= targetP && !draggedCardIds.includes(c.id)) { c.page = String(pNum + 1); }
      });
    }
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  }

  syncProjectToCloud(); saveAndRender();
}

function triggerAutoSaveCard() {
  if (!currentEditingCard) return;
  saveModalCardDataToMemory(); syncCardToCloud(currentEditingCard); saveToLocalStorage(); renderGrid();

  var saveBtn = document.getElementById("saveCardBtn") || document.querySelector("button.save-btn");
  if (saveBtn) {
    saveBtn.className = ""; 
    saveBtn.style.cssText = "background:transparent !important; border:none !important; color:#718096 !important; font-size:13px !important; box-shadow:none !important; cursor:default; pointer-events:none; padding:0; display:block; width:100%; text-align:right;";
    saveBtn.innerText = (currentLang === "en") ? "Saving..." : "自動保存中...";
    setTimeout(function() { saveBtn.innerText = (currentLang === "en") ? "✓ Saved" : "✓ 保存完了"; }, 800);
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
  
  translateModal(); renderProjectDropdown(); renderPageSelectOptions(); renderGrid(); updateUndoRedoButtons();
}

function translateModal() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var editM = document.getElementById("editModal");
  if (!editM) return;

  var labels = editM.querySelectorAll("label, div, span, b, h3");
  labels.forEach(function(l) {
     var t = l.innerText.trim();
     if (t === "タイトル・ファイル名" || t === "Title / Filename") l.innerText = d.cardTitle;
     if (t === "カテゴリ / エリア" || t === "Category") l.innerText = d.category;
     if (t === "ステータス (進行状況)" || t === "Status") l.innerText = d.status;
     if (t === "配置スタイル (重ね/見開き)" || t === "Layout Style") l.innerText = d.layoutStyle;
     if (t === "担当者" || t === "Assignee") l.innerText = d.assignee;
     if (t === "詳細メモ・指示事項" || t === "Memo / Instructions") l.innerText = d.memo;
     if (t === "チャット・コメントスレッド" || t === "Chat / Comments") l.innerText = d.chat;
     if (t === "カードの詳細編集" || t === "Card Details") l.innerText = d.editModalTitle;
  });

  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.innerText = d.deleteCard;
  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) sendBtn.innerText = d.send;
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

function renderPageSelectOptions() {
  var ps = document.getElementById("pageSelect"); if (!ps) return;
  var currentVal = projectState.totalPages || 20;
  ps.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  [16, 20].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P"; if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [24, 28, 32, 36, 40, 48].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planStandard || "(スタンダード)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [52, 60, 64, 100].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planPremium || "(プレミアム)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  
  if (![16,20,24,28,32,36,40,48,52,60,64,100].includes(currentVal)) { var opt = document.createElement("option"); opt.value = currentVal; opt.innerText = currentVal + " P"; opt.selected = true; ps.appendChild(opt); }
  var customOpt = document.createElement("option"); customOpt.value = "__custom__"; customOpt.innerText = d.addCustomPage || "+ カスタムページ数を指定..."; ps.appendChild(customOpt);
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); updateUndoRedoButtons(); }

function renderGrid() {
  renderProjectDropdown(); renderPageSelectOptions(); renderCollaborators();
  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  if (!grid) return;
  grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";
  
  var titleEl = document.getElementById("projectTitle");
  if (titleEl) {
    titleEl.innerText = projectState.title || "新冊子企画";
    titleEl.style.cursor = "pointer";
  }

  var logoEl = document.querySelector(".app-logo, .logo");
  if (logoEl) { logoEl.innerHTML = "<b style='font-size:18px;'>PageLayout</b>"; }

  if (projectState.bgImage) {
    document.body.style.backgroundImage = "url('" + projectState.bgImage + "')";
    document.body.style.backgroundSize = "cover"; document.body.style.backgroundPosition = "center";
  } else { document.body.style.backgroundImage = "none"; }

  var isRight = projectState.binding === "right";
  var honbun = projectState.totalPages - 2;
  var d = i18nDict[currentLang] || i18nDict.ja;
  var pairsData = [];
  
  if (isRight) {
    grid.style.direction = "rtl";
    pairsData.push({ labelL: d.backCover+"(H4)", labelR: d.frontCover+"(H1)", pageL: "H4", pageR: "H1", title: d.coverLabel || "表紙・裏表紙" });
    for (var i = 1; i <= honbun; i += 2) { 
      pairsData.push({ labelL: (i + 1) + " P", labelR: i + " P", pageL: String(i + 1), pageR: String(i), title: i + " - " + (i + 1) + " P" }); 
    }
  } else {
    grid.style.direction = "ltr";
    pairsData.push({ labelL: d.frontCover+"(H1)", labelR: d.backCover+"(H4)", pageL: "H1", pageR: "H4", title: d.coverLabel || "表紙・裏表紙" });
    for (var j = 1; j <= honbun; j += 2) { 
      pairsData.push({ labelL: j + " P", labelR: (j + 1) + " P", pageL: String(j), pageR: String(j + 1), title: j + " - " + (j + 1) + " P" }); 
    }
  }

  pairsData.forEach(function(p) { createPairContainer(grid, p.labelL, p.labelR, p.pageL, p.pageR, p.title); });
  if (wg) { setupDropZone(wg, "枠外"); projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); }); }
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  var container = document.createElement("div"); container.className = "pair-container";
  container.style.direction = "ltr"; 
  var header = document.createElement("div"); header.className = "pair-header"; header.innerText = pairTitle;
  var body = document.createElement("div"); body.className = "pair-body";
  body.appendChild(createPageBox(pageValL, labelL, false)); body.appendChild(createPageBox(pageValR, labelR, false));
  container.appendChild(header); container.appendChild(body); targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText, hasSpread) {
  var box = document.createElement("div"); box.className = "page-box"; box.innerHTML = '<div class="page-label">' + labelText + '</div>';
  setupDropZone(box, pageNum); projectState.cards.filter(function(c) { return c.page === pageNum; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
  return box;
}

function createCardElement(card) {
  var el = document.createElement("div"); el.className = "layout-card"; el.draggable = true; el.id = card.id;
  var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img" alt="サムネイル">') : "";
  var statusColor = getStatusColor(card.status);
  var d = i18nDict[currentLang] || i18nDict.ja;
  var dispStatus = d[card.status] || card.status;
  
  var statusHtml = card.status ? ('<span class="card-badge card-badge-status" style="background-color:' + statusColor + '; color:#fff;">' + dispStatus + '</span>') : "";
  el.innerHTML = imgHtml + '<div class="card-badges-row">' + statusHtml + '</div><div class="card-title">' + card.title + '</div>';
  
  el.addEventListener("dragstart", function(e) { selectedCardIds.clear(); selectedCardIds.add(card.id); e.dataTransfer.setData("text/plain", JSON.stringify(Array.from(selectedCardIds))); });
  el.addEventListener("click", function() { openModal(card); });
  return el;
}

function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);
  element.addEventListener("dragover", function(e) { e.preventDefault(); e.stopPropagation(); });
  element.addEventListener("drop", function(e) {
    e.preventDefault(); e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      var file = e.dataTransfer.files[0]; pushUndo();
      var isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
      var newCardId = "c_" + Date.now();
      var nc = { id: newCardId, title: file.name.replace(/\.[^/.]+$/, ""), page: pageNum, category: isPdf ? "PDF" : "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] };
      
      var existingCards = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum); });
      projectState.cards.push(nc); saveAndRender();

      uploadCompressedImageToSupabase(file, newCardId).then(function(url) {
        nc.thumbnail = url;
        if (existingCards.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
          showConflictModal([newCardId], pageNum, true);
        } else { syncCardToCloud(nc); saveAndRender(); }
      });
      return;
    }

    var rawData = e.dataTransfer.getData("text/plain"); var draggedIds = [];
    try { draggedIds = JSON.parse(rawData); } catch (err) { if (rawData) draggedIds = [rawData]; }
    if (!draggedIds.length) return;
    
    var existingCardsOnTarget = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum) && !draggedIds.includes(c.id); });

    if (existingCardsOnTarget.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
      showConflictModal(draggedIds, pageNum, false);
    } else {
      pushUndo(); var targetP = parseInt(pageNum, 10);
      draggedIds.forEach(function(id, idx) {
        var card = projectState.cards.find(function(c) { return c.id === id; });
        if (card) { if (!isNaN(targetP)) card.page = String(targetP + idx); else card.page = pageNum; syncCardToCloud(card); }
      });
      selectedCardIds.clear(); saveAndRender();
    }
  });
}

function openModal(card) {
  currentEditingCard = card; tempThumbnailBase64 = card.thumbnail || ""; tempChatsList = card.chats ? card.chats.slice() : [];
  tempLinksList = card.links ? card.links.slice() : []; tempFilesList = card.files ? card.files.slice() : [];

  var tEl = document.getElementById("editTitle"); if (tEl) tEl.value = card.title || ""; 
  var cEl = document.getElementById("editCategory"); if (cEl) cEl.value = card.category || "";
  var aEl = document.getElementById("editAssignee"); if (aEl) aEl.value = card.assignee || ""; 
  var mEl = document.getElementById("editMemo"); if (mEl) mEl.value = card.memo || ""; 
  
  if (cEl && cEl.closest(".form-group, div")) cEl.closest(".form-group, div").style.display = "none";
  if (aEl && aEl.closest(".form-group, div")) aEl.closest(".form-group, div").style.display = "none";
  
  if (mEl) {
    var memoBox = mEl.parentElement;
    var previewContainer = document.getElementById("memoImagePreviews");
    if (!previewContainer) {
      previewContainer = document.createElement("div"); previewContainer.id = "memoImagePreviews";
      previewContainer.style.cssText = "display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;";
      memoBox.insertBefore(previewContainer, mEl);
    }
    renderMemoImagePreviews();

    mEl.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "#ebf8ff"; };
    mEl.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = ""; };
    mEl.ondrop = function(e) {
      e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "";
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        Array.from(e.dataTransfer.files).forEach(function(file) {
          if (file.type.startsWith("image/")) {
            uploadCompressedImageToSupabase(file, "file_" + Date.now()).then(function(url) {
              tempFilesList.push(url); card.files = tempFilesList;
              renderMemoImagePreviews(); triggerAutoSaveCard();
            });
          }
        });
      }
    };
  }

  setupLinkAddLogic(card); setupModalImageDropZone(card); setupModalPageNavigation(card);
  var chatUser = document.getElementById("chatUserInput");
  if (chatUser && currentUser) { chatUser.value = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0]; }
  
  populateStatusOptions(card.status || "未設定"); renderChatThread();
  var editM = document.getElementById("editModal"); if (editM) editM.classList.add("active");
  
  document.querySelectorAll("#editModal button").forEach(function(b) {
    if (b.innerText && (b.innerText.includes("保存する") || b.innerText.includes("Save"))) { b.style.display = "none"; }
  });
}

function showLargeImageModal(imageUrl) {
  var viewer = document.getElementById("imageViewerModal");
  if (!viewer) {
    viewer = document.createElement("div"); viewer.id = "imageViewerModal"; viewer.className = "modal-overlay";
    viewer.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:10000; display:flex; align-items:center; justify-content:center; cursor:zoom-out;";
    viewer.innerHTML = '<div style="position:relative; max-width:90%; max-height:90%;"><img id="largeImageElement" style="max-width:100%; max-height:85vh; object-fit:contain; border-radius:6px; box-shadow:0 4px 20px rgba(0,0,0,0.5);"><span class="close-btn" style="position:absolute; top:-30px; right:-10px; color:#fff; font-size:30px; cursor:pointer;">&times;</span></div>';
    document.body.appendChild(viewer);
  }
  document.getElementById("largeImageElement").src = imageUrl;
  viewer.style.display = "flex"; viewer.classList.add("active");
}

function renderMemoImagePreviews() {
  var container = document.getElementById("memoImagePreviews"); if (!container) return;
  container.innerHTML = "";
  tempFilesList.forEach(function(url, idx) {
    if(!url) return;
    var wrapper = document.createElement("div");
    wrapper.style.cssText = "position:relative; display:inline-block; cursor:pointer;";
    var img = document.createElement("img");
    img.src = url; img.style.cssText = "width:60px; height:60px; object-fit:cover; border-radius:4px; border:1px solid #cbd5e0; transition:transform 0.1s;";
    img.title = "クリックして拡大"; img.onclick = function(e) { e.stopPropagation(); showLargeImageModal(url); };
    
    var delBtn = document.createElement("span"); delBtn.innerText = "×";
    delBtn.style.cssText = "position:absolute; top:-6px; right:-6px; background:#e74c3c; color:#fff; border-radius:50%; width:16px; height:16px; font-size:10px; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:2;";
    delBtn.onclick = function(e) {
      e.stopPropagation(); tempFilesList.splice(idx, 1);
      if(currentEditingCard) currentEditingCard.files = tempFilesList;
      renderMemoImagePreviews(); triggerAutoSaveCard();
    };
    wrapper.appendChild(img); wrapper.appendChild(delBtn); container.appendChild(wrapper);
  });
}

function setupLinkAddLogic(card) {
  var inputs = Array.from(document.querySelectorAll("#editModal input"));
  var linkNameInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("リンク名"); });
  var linkUrlInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("URL"); });
  var addBtn = Array.from(document.querySelectorAll("#editModal button, #editModal .btn")).find(function(b) { return b.innerText && (b.innerText.includes("追加") || b.innerText.includes("Add")); });

  var listContainer = document.getElementById("linksListContainer");
  if (!listContainer && linkUrlInput) {
    listContainer = document.createElement("div"); listContainer.id = "linksListContainer";
    listContainer.style.cssText = "margin-top:8px; display:flex; flex-direction:column; gap:4px;";
    linkUrlInput.closest(".form-group, div").appendChild(listContainer);
  }

  var renderLinks = function() {
    if (!listContainer) return;
    listContainer.innerHTML = "";
    tempLinksList.forEach(function(l, idx) {
      var item = document.createElement("div");
      item.style.cssText = "display:flex; align-items:center; justify-content:space-between; background:#edf2f7; padding:4px 8px; border-radius:4px; font-size:12px;";
      item.innerHTML = '<a href="' + l.url + '" target="_blank" style="color:#3182ce; text-decoration:underline;">🔗 ' + (l.title || l.url) + '</a><span style="color:#e74c3c; cursor:pointer; font-weight:bold; margin-left:8px;">×</span>';
      item.querySelector("span").onclick = function() { tempLinksList.splice(idx, 1); card.links = tempLinksList; renderLinks(); triggerAutoSaveCard(); };
      listContainer.appendChild(item);
    });
  };

  if (addBtn) {
    addBtn.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var title = linkNameInput ? linkNameInput.value.trim() : ""; var url = linkUrlInput ? linkUrlInput.value.trim() : "";
      if (!url) return; if (!url.startsWith("http")) url = "https://" + url;
      tempLinksList.push({ title: title || url, url: url }); card.links = tempLinksList;
      if (linkNameInput) linkNameInput.value = ""; if (linkUrlInput) linkUrlInput.value = "";
      renderLinks(); triggerAutoSaveCard();
    };
  }
  renderLinks();
}

function renderModalPreviewImage(card) {
  var previewContainer = document.getElementById("thumbPreviewContainer"); if (!previewContainer) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (card && card.thumbnail) { previewContainer.innerHTML = '<img src="' + card.thumbnail + '" style="width:100%; height:100%; object-fit:contain; border-radius:4px; cursor:pointer;" alt="プレビュー" title="クリックして拡大">'; } 
  else { previewContainer.innerHTML = '<span class="thumb-placeholder">' + (d.dropPlaceholder || "画像・PDFをドラッグ＆ドロップ") + '</span>'; }
}

function setupModalImageDropZone(card) {
  var dropzone = document.getElementById("thumbDropzone"); var fileInput = document.getElementById("thumbFileInput");
  if (!dropzone) return;
  renderModalPreviewImage(card);
  dropzone.onclick = function(e) { 
    if(e.target.id === 'removeThumbBtn') return; 
    if(card && card.thumbnail && e.target.tagName === 'IMG') { showLargeImageModal(card.thumbnail); return; }
    if (fileInput) fileInput.click(); 
  };
  if (fileInput) { fileInput.onchange = function(e) { if (e.target.files && e.target.files.length > 0) handleModalFileUpload(e.target.files[0], card); }; }
  dropzone.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "#ebf8ff"; };
  dropzone.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; };
  dropzone.ondrop = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; if (e.dataTransfer.files && e.dataTransfer.files.length > 0) handleModalFileUpload(e.dataTransfer.files[0], card); };
}

function handleModalFileUpload(file, card) {
  uploadCompressedImageToSupabase(file, card.id).then(function(base64Url) { card.thumbnail = base64Url; setupModalImageDropZone(card); triggerAutoSaveCard(); });
}

function getPageSortValue(pageStr) {
  if (!pageStr) return 9999;
  var p = String(pageStr).toUpperCase();
  if (p === "H1" || p === "表紙") return -2; if (p === "H2" || p === "表紙裏") return -1;
  if (p === "H3" || p === "裏表紙裏") return 9997; if (p === "H4" || p === "裏表紙") return 9998;
  if (p === "枠外") return 10000; if (p === "中止") return 10001;
  var num = parseInt(p, 10); return isNaN(num) ? 9999 : num;
}

function setupModalPageNavigation(currentCard) {
  var prevBtn = document.getElementById("prevPageBtn") || document.querySelector(".left-arrow"); 
  var nextBtn = document.getElementById("nextPageBtn") || document.querySelector(".right-arrow");
  var allCards = projectState.cards || [];
  var sortedCards = allCards.slice().sort(function(a, b) { return getPageSortValue(a.page) - getPageSortValue(b.page); });
  var currentIndex = sortedCards.findIndex(function(c) { return c.id === currentCard.id; });
  if (currentIndex === -1) return;
  var len = sortedCards.length; var isRightBinding = projectState.binding === "right";

  if (prevBtn) {
    var newPrev = prevBtn.cloneNode(true); prevBtn.parentNode.replaceChild(newPrev, prevBtn);
    newPrev.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var nextIndex = isRightBinding ? (currentIndex + 1) % len : (currentIndex - 1 + len) % len;
      saveModalCardDataToMemory(); openModal(sortedCards[nextIndex]);
    };
  }
  if (nextBtn) {
    var newNext = nextBtn.cloneNode(true); nextBtn.parentNode.replaceChild(newNext, nextBtn);
    newNext.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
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
  } else {
    var d = i18nDict[currentLang] || i18nDict.ja;
    b.innerHTML = '<span style="font-size:11px;color:#a0aec0;text-align:center;">' + (d.statusUnset==="Unset" ? "No comments" : "コメントなし") + '</span>'; 
  }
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
  targetCard.chats = tempChatsList; targetCard.links = tempLinksList; targetCard.files = tempFilesList;
}

function closeModal() { var editM = document.getElementById("editModal"); if (editM) editM.classList.remove("active"); currentEditingCard = null; }
function deleteModalCard() {
  if (!currentEditingCard) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (confirm(d.confirmDeleteCard || "このカードを削除しますか？")) { deleteCardFromCloud(currentEditingCard.id); projectState.cards = projectState.cards.filter(function(c) { return c.id !== currentEditingCard.id; }); closeModal(); saveAndRender(); }
}

// 🌟 Supabase Edge Functions (send-email) 呼び出し用共通関数
function invokeSendEmailFunction(payload) {
  var client = getSupabaseClient();
  if (!client) {
    console.warn("Supabase client is not initialized.");
    return Promise.resolve({ success: false, error: "Supabase Client 未初期化" });
  }
  return client.functions.invoke('send-email', {
    body: payload
  }).then(function(res) {
    if (res.error) {
      console.error("Edge Function Invoke Error:", res.error);
      return { success: false, error: res.error.message || res.error };
    }
    return res.data || { success: true };
  }).catch(function(err) {
    console.error("Edge Function Call Exception:", err);
    return { success: false, error: err.message || err };
  });
}  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:",
    leftBinding: "Left-to-Right (Catalogs, Pamphlets)", 
    rightBinding: "Right-to-Left (Vertical, Books, Reports)",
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
    save: "Saving...", cancel: "Cancel", sendInvite: "Send Invite",
    frontCover: "Front Cover", backCover: "Back Cover", spreadLabel: "", youOwner: "You (Owner)",
    statusUnset: "Unset", statusRough: "Rough", status1st: "1st Check",
    status2nd: "Revising", statusCheck: "Done", statusDone: "Approved",
    sortModalTitle: "Sort Pages", sortModalDesc: "Drag and drop to reorder pages (including empty pages).",
    sortSaveBtn: "Save Order", emptyPageTitle: "(Empty Page)",
    menuExport: "Export ▾", menuTools: "Tools ▾",
    addNewProj: "+ New Project...", planStandard: "(Standard)",
    planPremium: "(Premium)", addCustomPage: "+ Custom Pages...",
    addCardPrompt: "Enter Card Name:", addCardDefault: "New Card",
    newProjectPrompt: "Enter New Project Name:", newProjectDefault: "New Project",
    renameProjectPrompt: "Change Project Title:", confirmDeleteCard: "Delete this card?",
    conflictTitle: "Conflict Resolution",
    conflictMsg: "There is already a card on this page.",
    shiftOpt: "Shift remaining pages", swapOpt: "Swap card locations",
    stackOpt: "Stack together"
  }
};

var currentLang = "ja";

var defaultCustomStatuses = [
  { name: "未設定", color: "#a0aec0" }, { name: "ラフ", color: "#f1c40f" },
  { name: "初校", color: "#3498db" }, { name: "再校", color: "#e74c3c" },
  { name: "責了", color: "#2ecc71" }, { name: "校了", color: "#9b59b6" }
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
var tempSortItemsList = []; var draggedSortIndex = null;

document.addEventListener("DOMContentLoaded", function() {
  loadFromLocalStorage();
  
  document.querySelectorAll(".dropdown-menu").forEach(function(m) { m.remove(); });
  document.querySelectorAll("span, i, a, div").forEach(function(e) {
    if (e.innerText && e.innerText.trim() === "✏️") e.remove();
  });

  initEvents(); 
  initModalBackdropEvents();
  updateUndoRedoButtons(); 

  var client = getSupabaseClient();
  if (client) {
    client.auth.onAuthStateChange(function(event, session) {
      if (session && session.user) {
        currentUser = session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
      } else if (event === 'SIGNED_OUT' || (!session && !window.location.hash.includes('access_token'))) {
        showLoginModal(); saveAndRender();
      }
    });
    client.auth.getSession().then(function(res) {
      if (res.data && res.data.session) {
        currentUser = res.data.session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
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
  document.addEventListener("click", function(e) {
    if (e.target.classList.contains("modal-backdrop") || e.target.classList.contains("modal-overlay") || e.target.id === "inviteModal" || e.target.id === "sortModal" || e.target.id === "editModal" || e.target.id === "imageViewerModal" || e.target.id === "conflictModal") {
      e.target.classList.remove("active"); e.target.style.display = "none";
      if(e.target.id === "editModal") currentEditingCard = null;
    }
    if (e.target.closest(".close-btn") || e.target.closest(".modal-close") || e.target.innerText === "×" || e.target.innerText === "✖") {
      var modal = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (modal) { modal.classList.remove("active"); modal.style.display = "none"; if(modal.id === "editModal") currentEditingCard = null; }
    }
    if (e.target.innerText && e.target.innerText.includes("キャンセル")) {
      var m = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (m) { m.classList.remove("active"); m.style.display = "none"; }
    }
  });
}

function showLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.add("active"); lm.style.display = "flex"; } }
function hideLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.remove("active"); lm.style.display = "none"; } }

function initAuthEvents() { /* 認証初期化 */ }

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
      if (p.collaborators) {
        try { projectState.collaborators = typeof p.collaborators === 'string' ? JSON.parse(p.collaborators) : p.collaborators; } catch(e){}
      }
      if (p.custom_statuses) {
        try { projectState.customStatuses = typeof p.custom_statuses === 'string' ? JSON.parse(p.custom_statuses) : p.custom_statuses; } catch(e){}
      }
    }
    return client.from('cards').select('*').eq('project_id', projectState.id).then(function(cRes) {
      if (cRes.data && cRes.data.length > 0) {
        var localCards = projectState.cards || [];
        projectState.cards = cRes.data.map(function(c) {
          var existing = localCards.find(function(lc) { return lc.id === c.id; }) || {};
          
          var parsedFiles = c.files || [];
          var parsedLinks = c.links || [];
          var parsedChats = c.chats || [];
          if (typeof c.files === 'string') try { parsedFiles = JSON.parse(c.files); } catch(e){}
          if (typeof c.links === 'string') try { parsedLinks = JSON.parse(c.links); } catch(e){}
          if (typeof c.chats === 'string') try { parsedChats = JSON.parse(c.chats); } catch(e){}

          return {
            id: c.id, title: c.title || existing.title || "無題", page: c.page || existing.page || "枠外", 
            category: c.category || existing.category || "未設定", status: c.status || existing.status || "未設定",
            layoutType: c.layout_type || existing.layoutType || "normal", assignee: c.assignee || existing.assignee || "", 
            memo: c.memo || existing.memo || "", thumbnail: c.thumbnail_url || existing.thumbnail || "",
            files: parsedFiles, links: parsedLinks, chats: parsedChats
          };
        });
      }
    });
  }).catch(function(err){ console.warn("Cloud Fetch Warn:", err); });
}

function subscribeToCloudChanges() {
  var client = getSupabaseClient(); if (!client) return;
  client.removeAllChannels();
  client.channel('realtime_all_' + projectState.id).on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() { 
    fetchProjectAndCardsFromCloud().then(function() { 
      saveAndRender(); 
      if(currentEditingCard) {
        var updatedCard = projectState.cards.find(function(c) { return c.id === currentEditingCard.id; });
        if(updatedCard) {
          tempFilesList = updatedCard.files || [];
          tempLinksList = updatedCard.links || [];
          renderMemoImagePreviews();
        }
      }
    }); 
  }).subscribe();
}

function syncAllCardsToCloudWithDetails() {
  var client = getSupabaseClient(); if (!client) return Promise.resolve({ success: false });
  var uId = currentUser ? currentUser.id : "43845eac-f74e-a47b-a56c-e2c6547a8b37";

  return client.from('projects').upsert({ 
    id: projectState.id, user_id: uId, title: projectState.title, total_pages: projectState.totalPages, 
    binding: projectState.binding, bg_image: projectState.bgImage,
    collaborators: projectState.collaborators || [],
    custom_statuses: projectState.customStatuses || defaultCustomStatuses
  }).then(function(pRes) {
    if (pRes.error) console.warn("Project Sync Error:", pRes.error.message);
    if (!projectState.cards || projectState.cards.length === 0) return { success: true };
    var cardRecords = projectState.cards.map(function(c) { 
      return { 
        id: c.id, project_id: projectState.id, title: c.title || "無題", 
        page: String(c.page || "枠外"), status: c.status || "未設定",
        memo: c.memo || "", thumbnail_url: c.thumbnail || "",
        files: c.files || [],
        links: c.links || [],
        chats: c.chats || []
      }; 
    });
    return client.from('cards').upsert(cardRecords).then(function(cRes) {
      if (cRes.error) console.warn("Cards Sync Error:", cRes.error.message);
      return { success: true }; 
    }).catch(function(err){ console.warn("Cards Sync Exception:", err); });
  }).catch(function(err){ console.warn("Projects Sync Exception:", err); });
}

function syncProjectToCloud() { syncAllCardsToCloudWithDetails(); }
function syncCardToCloud(c) { syncAllCardsToCloudWithDetails(); }
function deleteCardFromCloud(id) { var client = getSupabaseClient(); if (client) client.from('cards').delete().eq('id', id).catch(function(){}); }

function processFileToFastThumbnail(file, maxPx, quality, cb) {
  if (!file) return cb("");
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var cv = document.createElement("canvas"); 
      var w = img.width, h = img.height;
      if (w > maxPx || h > maxPx) {
        if (w > h) { h = Math.round(h * maxPx / w); w = maxPx; }
        else { w = Math.round(w * maxPx / h); h = maxPx; }
      }
      cv.width = w; cv.height = h;
      var ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      cb(cv.toDataURL("image/jpeg", quality));
    };
    img.onerror = function() { cb(""); };
    img.src = e.target.result;
  };
  reader.onerror = function() { cb(""); };
  reader.readAsDataURL(file);
}

function uploadCompressedImageToSupabase(file, cardId) {
  return new Promise(function(resolve) { processFileToFastThumbnail(file, 800, 0.65, function(base64) { resolve(base64); }); });
}

function getStatusList() { return projectState.customStatuses || defaultCustomStatuses; }

function getStatusColor(statusName) {
  var list = getStatusList();
  var found = list.find(function(s) { return (typeof s === 'object') ? (s.name === statusName) : (s === statusName); });
  if (found && typeof found === 'object' && found.color) return found.color;
  return "#718096";
}

function populateStatusOptions(selVal) {
  var s = document.getElementById("editStatus"); if (!s) return;
  s.innerHTML = "";
  var list = getStatusList();
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  list.forEach(function(stObj) {
    var name = typeof stObj === 'object' ? stObj.name : stObj;
    var o = document.createElement("option"); o.value = name; o.innerText = d[name] || name;
    if (name === selVal) o.selected = true; s.appendChild(o);
  });

  var addOpt = document.createElement("option");
  addOpt.value = "__add_new_status__";
  addOpt.innerText = "+ 新規ステータス追加...";
  s.appendChild(addOpt);

  var currentColor = getStatusColor(selVal);
  s.style.backgroundColor = (selVal === "未設定") ? "#fff" : currentColor;
  s.style.color = (selVal === "未設定") ? "#2d3748" : "#fff";
  s.style.fontWeight = "bold";

  var existingPalette = document.getElementById("miniColorPalette");
  if(existingPalette) existingPalette.remove();

  var palette = document.createElement("div");
  palette.id = "miniColorPalette";
  palette.style.cssText = "display:flex; flex-wrap:wrap; width:220px; gap:6px; margin-top:8px;";
  
  var colors = ["#2ecc71", "#f1c40f", "#f39c12", "#ff6b81", "#a29bfe", "#54a0ff", "#48dbfb", "#8dc63f", "#e056fd", "#7f8c8d"];

  colors.forEach(function(c) {
    var dot = document.createElement("div");
    dot.style.cssText = "width:32px; height:24px; border-radius:4px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:bold; background-color:" + c + "; transition:transform 0.1s;";
    
    if (c === currentColor && selVal !== "未設定") {
      dot.innerHTML = "✓";
      dot.style.boxShadow = "0 0 0 2px #fff, 0 0 0 2px " + c;
    }
    
    dot.onclick = function(e) {
      e.stopPropagation();
      if(selVal === "未設定") return;
      
      var stList = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
      var st = stList.find(function(x) { return x.name === selVal; });
      if(st) { st.color = c; } 
      else { stList.push({ name: selVal, color: c }); }
      
      projectState.customStatuses = stList;
      syncProjectToCloud();
      populateStatusOptions(selVal); 
      saveAndRender(); 
      triggerAutoSaveCard();
    };
    dot.onmouseover = function() { dot.style.transform = "scale(1.1)"; };
    dot.onmouseout = function() { dot.style.transform = "scale(1)"; };
    palette.appendChild(dot);
  });
  
  s.parentNode.appendChild(palette);
}

function pushUndo() { undoStack.push(JSON.stringify(projectState)); redoStack = []; updateUndoRedoButtons(); }
function performUndo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(undoStack.pop());
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}
function performRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(redoStack.pop()));
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}

function updateUndoRedoButtons() {
  var allBtns = Array.from(document.querySelectorAll("button, .btn, span, a, div"));
  var uBtn = document.getElementById("undoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("戻る"); });
  var rBtn = document.getElementById("redoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("進む"); });
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (uBtn) {
    uBtn.id = "undoBtn"; uBtn.innerText = d.undo + " (" + undoStack.length + ")"; uBtn.onclick = performUndo;
    if (undoStack.length > 0) { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold; margin-right:8px;"; } 
    else { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default; margin-right:8px;"; }
  }
  if (rBtn) {
    rBtn.id = "redoBtn"; rBtn.innerText = d.redo + " (" + redoStack.length + ")"; rBtn.onclick = performRedo;
    if (redoStack.length > 0) { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold;"; } 
    else { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default;"; }
  }
}

function exportToPdf() { window.print(); }
function exportToJpg() {
  var grid = document.getElementById("daiwariGrid") || document.body;
  if (window.html2canvas) {
    html2canvas(grid).then(function(canvas) {
      var link = document.createElement('a');
      link.download = (projectState.title || 'PageLayout') + '.jpg';
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
    });
  } else { window.print(); }
}

function toggleDropdownPopover(targetBtn, menuType) {
  var existing = document.getElementById("activeDropdownPopover");
  if (existing) {
    var same = existing.dataset.type === menuType;
    existing.remove();
    if (same) return;
  }

  var rect = targetBtn.getBoundingClientRect();
  var menu = document.createElement("div");
  menu.id = "activeDropdownPopover";
  menu.dataset.type = menuType;
  menu.style.cssText = "position:fixed; top:" + (rect.bottom + 4) + "px; left:" + rect.left + "px; background:#fff; border:1px solid #cbd5e0; border-radius:8px; box-shadow:0 10px 25px rgba(0,0,0,0.15); z-index:10000; display:flex; flex-direction:column; min-width:160px; overflow:hidden; padding:4px 0;";

  var d = i18nDict[currentLang] || i18nDict.ja;
  var items = [
    { label: "📄 " + d.exportPdf, action: exportToPdf },
    { label: "🖼️ " + d.exportJpg, action: exportToJpg },
    { label: "💾 " + d.exportJson, action: exportProjectJson },
    { label: "📂 " + d.importJson, action: importProjectJson }
  ];

  items.forEach(function(it) {
    var row = document.createElement("div");
    row.style.cssText = "padding:10px 16px; font-size:13px; color:#2d3748; cursor:pointer; transition:background 0.1s;";
    row.innerText = it.label;
    row.onmouseover = function() { row.style.background = "#ebf8ff"; };
    row.onmouseout = function() { row.style.background = "#fff"; };
    row.onclick = function(e) {
      e.stopPropagation();
      menu.remove();
      it.action();
    };
    menu.appendChild(row);
  });

  document.body.appendChild(menu);
}

function exportProjectJson() {
  var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectState, null, 2));
  var downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", (projectState.title || "pagelayout") + ".json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function importProjectJson() {
  var fileInput = document.createElement("input");
  fileInput.type = "file"; fileInput.accept = ".json";
  fileInput.onchange = function(e) {
    if (e.target.files && e.target.files[0]) {
      var reader = new FileReader();
      reader.onload = function(evt) {
        try {
          var imported = JSON.parse(evt.target.result);
          if (imported && imported.id) {
            pushUndo();
            projectState = imported;
            syncProjectToCloud();
            saveAndRender();
            alert("JSONファイルからプロジェクトを復元しました！");
          }
        } catch(err) { alert("JSONファイルの読み込みに失敗しました。"); }
      };
      reader.readAsText(e.target.files[0]);
    }
  };
  fileInput.click();
}

function renameCurrentProject() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var newTitle = prompt(d.renameProjectPrompt || "プロジェクト名を変更:", projectState.title || "新冊子企画");
  if (newTitle && newTitle.trim()) {
    pushUndo();
    projectState.title = newTitle.trim();
    syncProjectToCloud();
    saveAndRender();
  }
}

// 🌟 メンバー招待送信 & 共同編集メンバー自動追加
function sendInviteEmail(email, message) {
  if (!email || !email.includes("@")) return alert("有効なメールアドレスを入力してください。");

  var projSelectEl = document.querySelector('#projectSelect option:checked');
  var currentProjectName = (projSelectEl ? projSelectEl.text : null) || projectState.title || 'new test';

  var im = document.getElementById("inviteModal");
  if (im) { im.style.display = "none"; im.classList.remove("active"); }

  invokeSendEmailFunction({
    to_email: email,
    type: 'invite',
    project_name: currentProjectName,
    html: message ? ("<p>" + message + "</p>") : undefined
  }).then(function(res) {
    if (res && res.error) {
      console.error('招待メール送信エラー:', res.error);
      alert('招待メール送信エラー: ' + (res.error.message || res.error));
    } else {
      alert('招待メールを送信しました！');

      pushUndo();
      if (!projectState.collaborators) {
        projectState.collaborators = [];
      }
      var existingIndex = projectState.collaborators.findIndex(function(c) { return c.email === email; });
      if (existingIndex === -1) {
        var defaultName = email.split('@')[0];
        projectState.collaborators.push({
          email: email,
          name: defaultName
        });
        syncProjectToCloud();
        saveAndRender();
      }
    }
  });
}

// 🌟 共同編集メンバー一覧の表示・名前変更・削除機能
function renderCollaborators() {
  var memberListContainer = document.getElementById("memberList");
  if (!memberListContainer) return;
  memberListContainer.innerHTML = "";

  var collabs = projectState.collaborators || [];
  if (collabs.length === 0) {
    collabs = [{ email: "owner@co.com", name: "あなた (作成者)" }];
    projectState.collaborators = collabs;
  }

  collabs.forEach(function(member, index) {
    var tag = document.createElement("div");
    tag.className = "member-tag";
    tag.style.cssText = "background:#e6f7ff; color:#0079bf; font-weight:bold; font-size:12px; padding:4px 10px; border-radius:12px; border:1px solid #bae7ff; display:inline-flex; align-items:center; gap:6px; cursor:pointer; margin-right:6px; margin-bottom:6px;";
    
    var nameSpan = document.createElement("span");
    nameSpan.innerText = "👤 " + (member.name || member.email);
    nameSpan.title = "クリックして名前を変更";
    nameSpan.onclick = function() {
      var newName = prompt("メンバーの名前を変更:", member.name || member.email);
      if (newName && newName.trim() !== "") {
        pushUndo();
        member.name = newName.trim();
        syncProjectToCloud();
        saveAndRender();
      }
    };

    var removeBtn = document.createElement("button");
    removeBtn.className = "remove-member-btn";
    removeBtn.innerText = "×";
    removeBtn.title = "メンバーを削除";
    removeBtn.style.cssText = "color:#ff4757; border:none; background:none; font-weight:bold; cursor:pointer; font-size:12px; margin-left:4px;";
    removeBtn.onclick = function(e) {
      e.stopPropagation();
      if (confirm("「" + (member.name || member.email) + "」を共同編集メンバーから削除しますか？")) {
        pushUndo();
        projectState.collaborators.splice(index, 1);
        syncProjectToCloud();
        saveAndRender();
      }
    };

    tag.appendChild(nameSpan);
    tag.appendChild(removeBtn);
    memberListContainer.appendChild(tag);
  });
}

function initEvents() {
  var langSel = document.getElementById("langSelect");
  if (langSel) langSel.addEventListener("change", function(e) { applyLanguage(e.target.value); });

  var ps = document.getElementById("projectSelect");
  if (ps) {
    ps.addEventListener("change", function(e) {
      if (e.target.value === "__add_new_project__") {
        var d = i18nDict[currentLang] || i18nDict.ja;
        var pTitle = prompt(d.newProjectPrompt || "新プロジェクト名を入力してください:", d.newProjectDefault || "新冊子企画");
        if (pTitle && pTitle.trim() !== "") {
          var newProj = { id: "proj_" + Date.now(), title: pTitle.trim(), totalPages: 20, binding: "right", bgImage: "", collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: defaultCustomStatuses.slice(), cards: [] };
          allProjectsStore.projects.push(newProj); allProjectsStore.currentProjectId = newProj.id; projectState = newProj; syncProjectToCloud(); saveAndRender();
        } else { ps.value = allProjectsStore.currentProjectId; }
      } else {
        allProjectsStore.currentProjectId = e.target.value; projectState = allProjectsStore.projects.find(function(p) { return p.id === e.target.value; }) || allProjectsStore.projects[0];
        fetchProjectAndCardsFromCloud(); saveAndRender();
      }
    });
  }

  var bindSel = document.getElementById("bindingSelect");
  if (bindSel) {
    var d = i18nDict[currentLang] || i18nDict.ja;
    if(bindSel.options && bindSel.options.length >= 2) {
      bindSel.options[0].text = d.rightBinding;
      bindSel.options[1].text = d.leftBinding;
    }
    bindSel.addEventListener("change", function(e) { pushUndo(); projectState.binding = e.target.value; syncProjectToCloud(); saveAndRender(); });
  }

  var pageSel = document.getElementById("pageSelect");
  if (pageSel) pageSel.addEventListener("change", function(e) {
    if (e.target.value === "__custom__") {
      var val = parseInt(prompt("総ページ数を入力してください (例: 120)", projectState.totalPages), 10);
      if (!isNaN(val) && val > 0) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); } else { e.target.value = projectState.totalPages; }
    } else {
      var val = parseInt(e.target.value, 10);
      if (!isNaN(val)) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); }
    }
  });

  document.addEventListener("click", function(e) {
    var target = e.target;
    var elem = target.closest("button, .btn, div, span, a");
    var txt = elem ? (elem.innerText || "").trim() : "";
    var elemId = elem ? elem.id : "";

    if (target.id === "projectTitle" || target.classList.contains("edit-project-title")) {
      renameCurrentProject();
      return;
    }

    if (txt.includes("順序変更") || elemId === "openSortModalBtn" || elemId === "sortModalBtn") {
      e.preventDefault(); e.stopPropagation();
      createAndShowSortModal();
      return;
    }

    if (txt.includes("書き出し") || txt.includes("保存 ▾") || txt.includes("Export")) {
      e.preventDefault(); e.stopPropagation();
      toggleDropdownPopover(elem, "export");
      return;
    }

    if (elemId === "sendInviteSubmitBtn" || txt.includes("招待メール送信") || txt.includes("Send Invite")) {
      e.preventDefault(); e.stopPropagation();
      var im = document.getElementById("inviteModal");
      if (im) {
        var emailInput = im.querySelector("input[type='email']") || im.querySelector("#inviteEmailInput");
        var msgInput = im.querySelector("textarea") || im.querySelector("#inviteMsgInput");
        sendInviteEmail(emailInput ? emailInput.value : "", msgInput ? msgInput.value : "");
      }
      return;
    }

    if (!target.closest("#activeDropdownPopover")) {
      var pop = document.getElementById("activeDropdownPopover");
      if(pop) pop.remove();
    }
  });

  document.addEventListener("click", function(e) {
    if(e.target.innerText && (e.target.innerText.includes("メンバー招待") || e.target.innerText.includes("Invite"))) {
      var im = document.getElementById("inviteModal");
      if (!im) {
        im = document.createElement("div"); im.id = "inviteModal"; im.className = "modal-overlay";
        im.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
        im.innerHTML = '<div style="background:#fff;padding:24px;border-radius:8px;width:350px;">' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:16px;"><b>✉️ 共同編集メンバー招待</b><span class="close-btn" style="cursor:pointer;font-size:20px;">✖</span></div>' +
          '<input type="email" id="inviteEmailInput" placeholder="メールアドレス" style="width:100%;padding:8px;margin-bottom:12px;box-sizing:border-box;">' +
          '<textarea id="inviteMsgInput" placeholder="台割の共同編集をお願いします！" style="width:100%;height:60px;padding:8px;margin-bottom:12px;box-sizing:border-box;border:1px solid #ccc;border-radius:4px;"></textarea>' +
          '<button id="sendInviteSubmitBtn" style="width:100%;padding:10px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;">招待メール送信</button>' +
        '</div>';
        document.body.appendChild(im);
      }
      im.classList.add("active"); im.style.display = "flex";
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
    }
    if(e.target.innerText && (e.target.innerText.includes("背景変更") || e.target.innerText.includes("Change BG"))) {
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
      var fileInput = document.createElement("input");
      fileInput.type = "file"; fileInput.accept = "image/*";
      fileInput.onchange = function(evt) {
        if(evt.target.files && evt.target.files.length > 0) {
          uploadCompressedImageToSupabase(evt.target.files[0], "bg_" + Date.now()).then(function(url) { projectState.bgImage = url; syncProjectToCloud(); saveAndRender(); });
        }
      };
      fileInput.click();
    }
  });

  var addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", function() {
      var d = i18nDict[currentLang] || i18nDict.ja;
      var t = prompt(d.addCardPrompt || "カード名を入力してください:", d.addCardDefault || "新規カード");
      if (t) { pushUndo(); var nc = { id: "c_" + Date.now(), title: t, page: "枠外", category: "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] }; projectState.cards.push(nc); syncCardToCloud(nc); saveAndRender(); }
    });
  }

  var editSt = document.getElementById("editStatus");
  if (editSt) {
    editSt.addEventListener("change", function(e) { 
      if (e.target.value === "__add_new_status__") {
        var newName = prompt("新しいステータス名を入力してください:");
        if (newName && newName.trim()) {
           var list = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
           list.push({ name: newName.trim(), color: "#3498db" });
           projectState.customStatuses = list; 
           syncProjectToCloud(); 
           populateStatusOptions(newName.trim());
           if(currentEditingCard) { currentEditingCard.status = newName.trim(); triggerAutoSaveCard(); }
        } else { populateStatusOptions(currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定"); }
      } else {
        triggerAutoSaveCard(); 
        populateStatusOptions(e.target.value); 
      }
    });
  }

  ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener("input", triggerAutoSaveCard); el.addEventListener("change", triggerAutoSaveCard); }
  });

  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) {
    sendBtn.addEventListener("click", function() {
      if (!currentEditingCard) return;
      var u = document.getElementById("chatUserInput").value.trim() || "担当者";
      var m = document.getElementById("chatMsgInput").value.trim();
      if (!m) return;
      var d = new Date(); var timeStr = (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + String(d.getMinutes()).padStart(2, '0');
      
      tempChatsList.push({ user: u, msg: m, time: timeStr });
      document.getElementById("chatMsgInput").value = ""; 
      renderChatThread(); triggerAutoSaveCard();

      invokeSendEmailFunction({
        type: 'update',
        project_name: projectState.title || "新冊子企画",
        title: currentEditingCard.title || "無題",
        recipient: currentUser ? currentUser.email : undefined,
        html: "<p><strong>" + u + "</strong> さんよりコメントが追加されました:</p><blockquote style=\"background:#f4f5f7;padding:8px 12px;border-left:4px solid #0066cc;\">" + m + "</blockquote>"
      });
    });
  }

  var mClose = document.getElementById("modalCloseBtn");
  if (mClose) mClose.addEventListener("click", closeModal);
  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.addEventListener("click", deleteModalCard);
}

function getAllProjectPageSlots() {
  var pages = [];
  pages.push("H1");
  var honbun = projectState.totalPages - 2;
  for (var i = 1; i <= honbun; i++) {
    pages.push(String(i));
  }
  pages.push("H4");
  return pages;
}

function createAndShowSortModal() {
  var sm = document.getElementById("sortModal");
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (!sm) {
    sm = document.createElement("div"); sm.id = "sortModal"; sm.className = "modal-overlay";
    document.body.appendChild(sm);
  }

  sm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
  
  sm.innerHTML = 
    '<div style="background:#fff;padding:24px;border-radius:8px;width:420px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
        '<h3 id="sortTitle" style="margin:0;font-size:16px;">' + d.sortModalTitle + '</h3>' +
        '<button class="close-btn" style="border:none;background:none;font-size:24px;cursor:pointer;color:#a0aec0;">&times;</button>' +
      '</div>' +
      '<p id="sortDesc" style="font-size:12px;color:#718096;margin-top:0;">' + d.sortModalDesc + '</p>' +
      '<div id="sortItemsContainer" style="flex:1;overflow-y:auto;border:1px solid #e2e8f0;border-radius:6px;padding:8px;background:#f7fafc;display:flex;flex-direction:column;"></div>' +
      '<div style="margin-top:16px;text-align:right;">' +
        '<button id="saveSortBtn" style="padding:10px 20px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;">' + d.sortSaveBtn + '</button>' +
      '</div>' +
    '</div>';

  sm.querySelector(".close-btn").onclick = function() { sm.style.display = "none"; sm.classList.remove("active"); };
  sm.querySelector("#saveSortBtn").onclick = function() { saveSortedOrder(); sm.style.display = "none"; sm.classList.remove("active"); };

  sm.style.display = "flex";
  sm.classList.add("active");
  renderSortItems();
}

function renderSortItems() {
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  
  var slots = getAllProjectPageSlots();
  var itemsList = [];

  slots.forEach(function(pageVal) {
    var cardsOnPage = (projectState.cards || []).filter(function(c) { return String(c.page) === pageVal; });
    if (cardsOnPage.length > 0) {
      cardsOnPage.forEach(function(c) { itemsList.push({ pageVal: pageVal, card: c, isBlank: false }); });
    } else {
      itemsList.push({ pageVal: pageVal, card: null, isBlank: true });
    }
  });

  tempSortItemsList = itemsList;
  renderSortItemsWithArray(tempSortItemsList);
}

function renderSortItemsWithArray(arr) {
  tempSortItemsList = arr;
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;

  arr.forEach(function(itemData, index) {
    var item = document.createElement("div");
    item.draggable = true;
    item.style.cssText = "padding:10px;margin-bottom:6px;background:#fff;border:1px solid #cbd5e0;border-radius:6px;cursor:grab;display:flex;align-items:center;gap:12px;box-shadow:0 1px 2px rgba(0,0,0,0.05);";
    
    var pageLabel = itemData.pageVal === "H1" ? (d.frontCover + "(H1)") : (itemData.pageVal === "H4" ? (d.backCover + "(H4)") : (itemData.pageVal + "P"));

    if (!itemData.isBlank && itemData.card) {
      var thumb = itemData.card.thumbnail ? ('<img src="' + itemData.card.thumbnail + '" style="width:36px;height:36px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;">') : '<div style="width:36px;height:36px;background:#edf2f7;border-radius:4px;border:1px solid #e2e8f0;"></div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + thumb + '<div style="flex:1;font-size:13px;font-weight:500;">' + (itemData.card.title || "無題") + ' <span style="color:#3182ce;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    } else {
      var emptyThumb = '<div style="width:36px;height:36px;background:#f7fafc;border:1px dashed #cbd5e0;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#a0aec0;font-size:10px;">白紙</div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + emptyThumb + '<div style="flex:1;font-size:13px;color:#a0aec0;">' + (d.emptyPageTitle || "(空白ページ)") + ' <span style="color:#718096;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    }

    item.ondragstart = function(e) { draggedSortIndex = index; item.style.opacity = "0.4"; };
    item.ondragover = function(e) { e.preventDefault(); item.style.borderTop = "3px solid #3182ce"; };
    item.ondragleave = function(e) { item.style.borderTop = "1px solid #cbd5e0"; };
    item.ondrop = function(e) {
      e.preventDefault(); item.style.borderTop = "1px solid #cbd5e0";
      if (draggedSortIndex !== null && draggedSortIndex !== index) {
        var draggedItem = tempSortItemsList.splice(draggedSortIndex, 1)[0];
        tempSortItemsList.splice(index, 0, draggedItem);
        renderSortItemsWithArray(tempSortItemsList);
      }
    };
    item.ondragend = function() { item.style.opacity = "1"; };
    container.appendChild(item);
  });
}

function saveSortedOrder() {
  pushUndo();
  var slots = getAllProjectPageSlots();
  tempSortItemsList.forEach(function(itemData, idx) {
    var assignedPage = slots[idx] || slots[slots.length - 1];
    if (!itemData.isBlank && itemData.card) {
      var targetCard = projectState.cards.find(function(pc) { return pc.id === itemData.card.id; });
      if (targetCard) targetCard.page = assignedPage;
    }
  });
  syncProjectToCloud(); saveAndRender();
}

function showConflictModal(draggedCardIds, targetPageNum, isNewFile) {
  var cm = document.getElementById("conflictModal");
  var d = i18nDict[currentLang] || i18nDict.ja;

  if (!cm) {
    cm = document.createElement("div"); cm.id = "conflictModal"; cm.className = "modal-overlay";
    cm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;";
    cm.innerHTML = 
      '<div style="background:#fff;padding:24px;border-radius:8px;width:380px;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
        '<h3 style="margin-top:0;font-size:16px;">' + d.conflictTitle + '</h3>' +
        '<p style="font-size:13px;color:#4a5568;">' + d.conflictMsg + '</p>' +
        '<div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;">' +
          '<button id="conflictShiftBtn" style="padding:10px;background:#3182ce;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.shiftOpt + '</button>' +
          '<button id="conflictSwapBtn" style="padding:10px;background:#2b6cb0;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.swapOpt + '</button>' +
          '<button id="conflictStackBtn" style="padding:10px;background:#4a5568;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.stackOpt + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(cm);
  }

  cm.style.display = "flex"; cm.classList.add("active");

  cm.querySelector("#conflictShiftBtn").onclick = function() { executeConflictResolution("shift", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictSwapBtn").onclick = function() { executeConflictResolution("swap", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictStackBtn").onclick = function() { executeConflictResolution("stack", draggedCardIds, targetPageNum); cm.style.display = "none"; };
}

function executeConflictResolution(mode, draggedCardIds, targetPageNum) {
  pushUndo();
  var targetP = parseInt(targetPageNum, 10);
  var cards = projectState.cards || [];

  if (mode === "stack") {
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "swap") {
    var existingCard = cards.find(function(x) { return String(x.page) === String(targetPageNum) && !draggedCardIds.includes(x.id); });
    var firstDragged = cards.find(function(x) { return x.id === draggedCardIds[0]; });
    var sourcePage = firstDragged ? firstDragged.page : "枠外";
    if (existingCard) existingCard.page = sourcePage;
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "shift") {
    if (!isNaN(targetP)) {
      cards.forEach(function(c) {
        var pNum = parseInt(c.page, 10);
        if (!isNaN(pNum) && pNum >= targetP && !draggedCardIds.includes(c.id)) { c.page = String(pNum + 1); }
      });
    }
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  }

  syncProjectToCloud(); saveAndRender();
}

function triggerAutoSaveCard() {
  if (!currentEditingCard) return;
  saveModalCardDataToMemory(); syncCardToCloud(currentEditingCard); saveToLocalStorage(); renderGrid();

  var saveBtn = document.getElementById("saveCardBtn") || document.querySelector("button.save-btn");
  if (saveBtn) {
    saveBtn.className = ""; 
    saveBtn.style.cssText = "background:transparent !important; border:none !important; color:#718096 !important; font-size:13px !important; box-shadow:none !important; cursor:default; pointer-events:none; padding:0; display:block; width:100%; text-align:right;";
    saveBtn.innerText = (currentLang === "en") ? "Saving..." : "自動保存中...";
    setTimeout(function() { saveBtn.innerText = (currentLang === "en") ? "✓ Saved" : "✓ 保存完了"; }, 800);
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
  
  translateModal(); renderProjectDropdown(); renderPageSelectOptions(); renderGrid(); updateUndoRedoButtons();
}

function translateModal() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var editM = document.getElementById("editModal");
  if (!editM) return;

  var labels = editM.querySelectorAll("label, div, span, b, h3");
  labels.forEach(function(l) {
     var t = l.innerText.trim();
     if (t === "タイトル・ファイル名" || t === "Title / Filename") l.innerText = d.cardTitle;
     if (t === "カテゴリ / エリア" || t === "Category") l.innerText = d.category;
     if (t === "ステータス (進行状況)" || t === "Status") l.innerText = d.status;
     if (t === "配置スタイル (重ね/見開き)" || t === "Layout Style") l.innerText = d.layoutStyle;
     if (t === "担当者" || t === "Assignee") l.innerText = d.assignee;
     if (t === "詳細メモ・指示事項" || t === "Memo / Instructions") l.innerText = d.memo;
     if (t === "チャット・コメントスレッド" || t === "Chat / Comments") l.innerText = d.chat;
     if (t === "カードの詳細編集" || t === "Card Details") l.innerText = d.editModalTitle;
  });

  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.innerText = d.deleteCard;
  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) sendBtn.innerText = d.send;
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

function renderPageSelectOptions() {
  var ps = document.getElementById("pageSelect"); if (!ps) return;
  var currentVal = projectState.totalPages || 20;
  ps.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  [16, 20].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P"; if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [24, 28, 32, 36, 40, 48].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planStandard || "(スタンダード)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [52, 60, 64, 100].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planPremium || "(プレミアム)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  
  if (![16,20,24,28,32,36,40,48,52,60,64,100].includes(currentVal)) { var opt = document.createElement("option"); opt.value = currentVal; opt.innerText = currentVal + " P"; opt.selected = true; ps.appendChild(opt); }
  var customOpt = document.createElement("option"); customOpt.value = "__custom__"; customOpt.innerText = d.addCustomPage || "+ カスタムページ数を指定..."; ps.appendChild(customOpt);
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); updateUndoRedoButtons(); }

function renderGrid() {
  renderProjectDropdown(); renderPageSelectOptions(); renderCollaborators();
  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  if (!grid) return;
  grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";
  
  var titleEl = document.getElementById("projectTitle");
  if (titleEl) {
    titleEl.innerText = projectState.title || "新冊子企画";
    titleEl.style.cursor = "pointer";
  }

  var logoEl = document.querySelector(".app-logo, .logo");
  if (logoEl) { logoEl.innerHTML = "<b style='font-size:18px;'>PageLayout</b>"; }

  if (projectState.bgImage) {
    document.body.style.backgroundImage = "url('" + projectState.bgImage + "')";
    document.body.style.backgroundSize = "cover"; document.body.style.backgroundPosition = "center";
  } else { document.body.style.backgroundImage = "none"; }

  var isRight = projectState.binding === "right";
  var honbun = projectState.totalPages - 2;
  var d = i18nDict[currentLang] || i18nDict.ja;
  var pairsData = [];
  
  if (isRight) {
    grid.style.direction = "rtl";
    pairsData.push({ labelL: d.backCover+"(H4)", labelR: d.frontCover+"(H1)", pageL: "H4", pageR: "H1", title: d.coverLabel || "表紙・裏表紙" });
    for (var i = 1; i <= honbun; i += 2) { 
      pairsData.push({ labelL: (i + 1) + " P", labelR: i + " P", pageL: String(i + 1), pageR: String(i), title: i + " - " + (i + 1) + " P" }); 
    }
  } else {
    grid.style.direction = "ltr";
    pairsData.push({ labelL: d.frontCover+"(H1)", labelR: d.backCover+"(H4)", pageL: "H1", pageR: "H4", title: d.coverLabel || "表紙・裏表紙" });
    for (var j = 1; j <= honbun; j += 2) { 
      pairsData.push({ labelL: j + " P", labelR: (j + 1) + " P", pageL: String(j), pageR: String(j + 1), title: j + " - " + (j + 1) + " P" }); 
    }
  }

  pairsData.forEach(function(p) { createPairContainer(grid, p.labelL, p.labelR, p.pageL, p.pageR, p.title); });
  if (wg) { setupDropZone(wg, "枠外"); projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); }); }
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  var container = document.createElement("div"); container.className = "pair-container";
  container.style.direction = "ltr"; 
  var header = document.createElement("div"); header.className = "pair-header"; header.innerText = pairTitle;
  var body = document.createElement("div"); body.className = "pair-body";
  body.appendChild(createPageBox(pageValL, labelL, false)); body.appendChild(createPageBox(pageValR, labelR, false));
  container.appendChild(header); container.appendChild(body); targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText, hasSpread) {
  var box = document.createElement("div"); box.className = "page-box"; box.innerHTML = '<div class="page-label">' + labelText + '</div>';
  setupDropZone(box, pageNum); projectState.cards.filter(function(c) { return c.page === pageNum; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
  return box;
}

function createCardElement(card) {
  var el = document.createElement("div"); el.className = "layout-card"; el.draggable = true; el.id = card.id;
  var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img" alt="サムネイル">') : "";
  var statusColor = getStatusColor(card.status);
  var d = i18nDict[currentLang] || i18nDict.ja;
  var dispStatus = d[card.status] || card.status;
  
  var statusHtml = card.status ? ('<span class="card-badge card-badge-status" style="background-color:' + statusColor + '; color:#fff;">' + dispStatus + '</span>') : "";
  el.innerHTML = imgHtml + '<div class="card-badges-row">' + statusHtml + '</div><div class="card-title">' + card.title + '</div>';
  
  el.addEventListener("dragstart", function(e) { selectedCardIds.clear(); selectedCardIds.add(card.id); e.dataTransfer.setData("text/plain", JSON.stringify(Array.from(selectedCardIds))); });
  el.addEventListener("click", function() { openModal(card); });
  return el;
}

function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);
  element.addEventListener("dragover", function(e) { e.preventDefault(); e.stopPropagation(); });
  element.addEventListener("drop", function(e) {
    e.preventDefault(); e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      var file = e.dataTransfer.files[0]; pushUndo();
      var isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
      var newCardId = "c_" + Date.now();
      var nc = { id: newCardId, title: file.name.replace(/\.[^/.]+$/, ""), page: pageNum, category: isPdf ? "PDF" : "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] };
      
      var existingCards = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum); });
      projectState.cards.push(nc); saveAndRender();

      uploadCompressedImageToSupabase(file, newCardId).then(function(url) {
        nc.thumbnail = url;
        if (existingCards.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
          showConflictModal([newCardId], pageNum, true);
        } else { syncCardToCloud(nc); saveAndRender(); }
      });
      return;
    }

    var rawData = e.dataTransfer.getData("text/plain"); var draggedIds = [];
    try { draggedIds = JSON.parse(rawData); } catch (err) { if (rawData) draggedIds = [rawData]; }
    if (!draggedIds.length) return;
    
    var existingCardsOnTarget = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum) && !draggedIds.includes(c.id); });

    if (existingCardsOnTarget.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
      showConflictModal(draggedIds, pageNum, false);
    } else {
      pushUndo(); var targetP = parseInt(pageNum, 10);
      draggedIds.forEach(function(id, idx) {
        var card = projectState.cards.find(function(c) { return c.id === id; });
        if (card) { if (!isNaN(targetP)) card.page = String(targetP + idx); else card.page = pageNum; syncCardToCloud(card); }
      });
      selectedCardIds.clear(); saveAndRender();
    }
  });
}

function openModal(card) {
  currentEditingCard = card; tempThumbnailBase64 = card.thumbnail || ""; tempChatsList = card.chats ? card.chats.slice() : [];
  tempLinksList = card.links ? card.links.slice() : []; tempFilesList = card.files ? card.files.slice() : [];

  var tEl = document.getElementById("editTitle"); if (tEl) tEl.value = card.title || ""; 
  var cEl = document.getElementById("editCategory"); if (cEl) cEl.value = card.category || "";
  var aEl = document.getElementById("editAssignee"); if (aEl) aEl.value = card.assignee || ""; 
  var mEl = document.getElementById("editMemo"); if (mEl) mEl.value = card.memo || ""; 
  
  if (cEl && cEl.closest(".form-group, div")) cEl.closest(".form-group, div").style.display = "none";
  if (aEl && aEl.closest(".form-group, div")) aEl.closest(".form-group, div").style.display = "none";
  
  if (mEl) {
    var memoBox = mEl.parentElement;
    var previewContainer = document.getElementById("memoImagePreviews");
    if (!previewContainer) {
      previewContainer = document.createElement("div"); previewContainer.id = "memoImagePreviews";
      previewContainer.style.cssText = "display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;";
      memoBox.insertBefore(previewContainer, mEl);
    }
    renderMemoImagePreviews();

    mEl.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "#ebf8ff"; };
    mEl.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = ""; };
    mEl.ondrop = function(e) {
      e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "";
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        Array.from(e.dataTransfer.files).forEach(function(file) {
          if (file.type.startsWith("image/")) {
            uploadCompressedImageToSupabase(file, "file_" + Date.now()).then(function(url) {
              tempFilesList.push(url); card.files = tempFilesList;
              renderMemoImagePreviews(); triggerAutoSaveCard();
            });
          }
        });
      }
    };
  }

  setupLinkAddLogic(card); setupModalImageDropZone(card); setupModalPageNavigation(card);
  var chatUser = document.getElementById("chatUserInput");
  if (chatUser && currentUser) { chatUser.value = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0]; }
  
  populateStatusOptions(card.status || "未設定"); renderChatThread();
  var editM = document.getElementById("editModal"); if (editM) editM.classList.add("active");
  
  document.querySelectorAll("#editModal button").forEach(function(b) {
    if (b.innerText && (b.innerText.includes("保存する") || b.innerText.includes("Save"))) { b.style.display = "none"; }
  });
}

function showLargeImageModal(imageUrl) {
  var viewer = document.getElementById("imageViewerModal");
  if (!viewer) {
    viewer = document.createElement("div"); viewer.id = "imageViewerModal"; viewer.className = "modal-overlay";
    viewer.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:10000; display:flex; align-items:center; justify-content:center; cursor:zoom-out;";
    viewer.innerHTML = '<div style="position:relative; max-width:90%; max-height:90%;"><img id="largeImageElement" style="max-width:100%; max-height:85vh; object-fit:contain; border-radius:6px; box-shadow:0 4px 20px rgba(0,0,0,0.5);"><span class="close-btn" style="position:absolute; top:-30px; right:-10px; color:#fff; font-size:30px; cursor:pointer;">&times;</span></div>';
    document.body.appendChild(viewer);
  }
  document.getElementById("largeImageElement").src = imageUrl;
  viewer.style.display = "flex"; viewer.classList.add("active");
}

function renderMemoImagePreviews() {
  var container = document.getElementById("memoImagePreviews"); if (!container) return;
  container.innerHTML = "";
  tempFilesList.forEach(function(url, idx) {
    if(!url) return;
    var wrapper = document.createElement("div");
    wrapper.style.cssText = "position:relative; display:inline-block; cursor:pointer;";
    var img = document.createElement("img");
    img.src = url; img.style.cssText = "width:60px; height:60px; object-fit:cover; border-radius:4px; border:1px solid #cbd5e0; transition:transform 0.1s;";
    img.title = "クリックして拡大"; img.onclick = function(e) { e.stopPropagation(); showLargeImageModal(url); };
    
    var delBtn = document.createElement("span"); delBtn.innerText = "×";
    delBtn.style.cssText = "position:absolute; top:-6px; right:-6px; background:#e74c3c; color:#fff; border-radius:50%; width:16px; height:16px; font-size:10px; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:2;";
    delBtn.onclick = function(e) {
      e.stopPropagation(); tempFilesList.splice(idx, 1);
      if(currentEditingCard) currentEditingCard.files = tempFilesList;
      renderMemoImagePreviews(); triggerAutoSaveCard();
    };
    wrapper.appendChild(img); wrapper.appendChild(delBtn); container.appendChild(wrapper);
  });
}

function setupLinkAddLogic(card) {
  var inputs = Array.from(document.querySelectorAll("#editModal input"));
  var linkNameInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("リンク名"); });
  var linkUrlInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("URL"); });
  var addBtn = Array.from(document.querySelectorAll("#editModal button, #editModal .btn")).find(function(b) { return b.innerText && (b.innerText.includes("追加") || b.innerText.includes("Add")); });

  var listContainer = document.getElementById("linksListContainer");
  if (!listContainer && linkUrlInput) {
    listContainer = document.createElement("div"); listContainer.id = "linksListContainer";
    listContainer.style.cssText = "margin-top:8px; display:flex; flex-direction:column; gap:4px;";
    linkUrlInput.closest(".form-group, div").appendChild(listContainer);
  }

  var renderLinks = function() {
    if (!listContainer) return;
    listContainer.innerHTML = "";
    tempLinksList.forEach(function(l, idx) {
      var item = document.createElement("div");
      item.style.cssText = "display:flex; align-items:center; justify-content:space-between; background:#edf2f7; padding:4px 8px; border-radius:4px; font-size:12px;";
      item.innerHTML = '<a href="' + l.url + '" target="_blank" style="color:#3182ce; text-decoration:underline;">🔗 ' + (l.title || l.url) + '</a><span style="color:#e74c3c; cursor:pointer; font-weight:bold; margin-left:8px;">×</span>';
      item.querySelector("span").onclick = function() { tempLinksList.splice(idx, 1); card.links = tempLinksList; renderLinks(); triggerAutoSaveCard(); };
      listContainer.appendChild(item);
    });
  };

  if (addBtn) {
    addBtn.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var title = linkNameInput ? linkNameInput.value.trim() : ""; var url = linkUrlInput ? linkUrlInput.value.trim() : "";
      if (!url) return; if (!url.startsWith("http")) url = "https://" + url;
      tempLinksList.push({ title: title || url, url: url }); card.links = tempLinksList;
      if (linkNameInput) linkNameInput.value = ""; if (linkUrlInput) linkUrlInput.value = "";
      renderLinks(); triggerAutoSaveCard();
    };
  }
  renderLinks();
}

function renderModalPreviewImage(card) {
  var previewContainer = document.getElementById("thumbPreviewContainer"); if (!previewContainer) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (card && card.thumbnail) { previewContainer.innerHTML = '<img src="' + card.thumbnail + '" style="width:100%; height:100%; object-fit:contain; border-radius:4px; cursor:pointer;" alt="プレビュー" title="クリックして拡大">'; } 
  else { previewContainer.innerHTML = '<span class="thumb-placeholder">' + (d.dropPlaceholder || "画像・PDFをドラッグ＆ドロップ") + '</span>'; }
}

function setupModalImageDropZone(card) {
  var dropzone = document.getElementById("thumbDropzone"); var fileInput = document.getElementById("thumbFileInput");
  if (!dropzone) return;
  renderModalPreviewImage(card);
  dropzone.onclick = function(e) { 
    if(e.target.id === 'removeThumbBtn') return; 
    if(card && card.thumbnail && e.target.tagName === 'IMG') { showLargeImageModal(card.thumbnail); return; }
    if (fileInput) fileInput.click(); 
  };
  if (fileInput) { fileInput.onchange = function(e) { if (e.target.files && e.target.files.length > 0) handleModalFileUpload(e.target.files[0], card); }; }
  dropzone.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "#ebf8ff"; };
  dropzone.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; };
  dropzone.ondrop = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; if (e.dataTransfer.files && e.dataTransfer.files.length > 0) handleModalFileUpload(e.dataTransfer.files[0], card); };
}

function handleModalFileUpload(file, card) {
  uploadCompressedImageToSupabase(file, card.id).then(function(base64Url) { card.thumbnail = base64Url; setupModalImageDropZone(card); triggerAutoSaveCard(); });
}

function getPageSortValue(pageStr) {
  if (!pageStr) return 9999;
  var p = String(pageStr).toUpperCase();
  if (p === "H1" || p === "表紙") return -2; if (p === "H2" || p === "表紙裏") return -1;
  if (p === "H3" || p === "裏表紙裏") return 9997; if (p === "H4" || p === "裏表紙") return 9998;
  if (p === "枠外") return 10000; if (p === "中止") return 10001;
  var num = parseInt(p, 10); return isNaN(num) ? 9999 : num;
}

function setupModalPageNavigation(currentCard) {
  var prevBtn = document.getElementById("prevPageBtn") || document.querySelector(".left-arrow"); 
  var nextBtn = document.getElementById("nextPageBtn") || document.querySelector(".right-arrow");
  var allCards = projectState.cards || [];
  var sortedCards = allCards.slice().sort(function(a, b) { return getPageSortValue(a.page) - getPageSortValue(b.page); });
  var currentIndex = sortedCards.findIndex(function(c) { return c.id === currentCard.id; });
  if (currentIndex === -1) return;
  var len = sortedCards.length; var isRightBinding = projectState.binding === "right";

  if (prevBtn) {
    var newPrev = prevBtn.cloneNode(true); prevBtn.parentNode.replaceChild(newPrev, prevBtn);
    newPrev.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var nextIndex = isRightBinding ? (currentIndex + 1) % len : (currentIndex - 1 + len) % len;
      saveModalCardDataToMemory(); openModal(sortedCards[nextIndex]);
    };
  }
  if (nextBtn) {
    var newNext = nextBtn.cloneNode(true); nextBtn.parentNode.replaceChild(newNext, nextBtn);
    newNext.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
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
  } else {
    var d = i18nDict[currentLang] || i18nDict.ja;
    b.innerHTML = '<span style="font-size:11px;color:#a0aec0;text-align:center;">' + (d.statusUnset==="Unset" ? "No comments" : "コメントなし") + '</span>'; 
  }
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
  targetCard.chats = tempChatsList; targetCard.links = tempLinksList; targetCard.files = tempFilesList;
}

function closeModal() { var editM = document.getElementById("editModal"); if (editM) editM.classList.remove("active"); currentEditingCard = null; }
function deleteModalCard() {
  if (!currentEditingCard) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (confirm(d.confirmDeleteCard || "このカードを削除しますか？")) { deleteCardFromCloud(currentEditingCard.id); projectState.cards = projectState.cards.filter(function(c) { return c.id !== currentEditingCard.id; }); closeModal(); saveAndRender(); }
}

// 🌟 Supabase Edge Functions (send-email) 呼び出し用共通関数
function invokeSendEmailFunction(payload) {
  var client = getSupabaseClient();
  if (!client) {
    console.warn("Supabase client is not initialized.");
    return Promise.resolve({ success: false, error: "Supabase Client 未初期化" });
  }
  return client.functions.invoke('send-email', {
    body: payload
  }).then(function(res) {
    if (res.error) {
      console.error("Edge Function Invoke Error:", res.error);
      return { success: false, error: res.error.message || res.error };
    }
    return res.data || { success: true };
  }).catch(function(err) {
    console.error("Edge Function Call Exception:", err);
    return { success: false, error: err.message || err };
  });
}  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:",
    leftBinding: "Left-to-Right (Catalogs, Pamphlets)", 
    rightBinding: "Right-to-Left (Vertical, Books, Reports)",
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
    save: "Saving...", cancel: "Cancel", sendInvite: "Send Invite",
    frontCover: "Front Cover", backCover: "Back Cover", spreadLabel: "", youOwner: "You (Owner)",
    statusUnset: "Unset", statusRough: "Rough", status1st: "1st Check",
    status2nd: "Revising", statusCheck: "Done", statusDone: "Approved",
    sortModalTitle: "Sort Pages", sortModalDesc: "Drag and drop to reorder pages (including empty pages).",
    sortSaveBtn: "Save Order", emptyPageTitle: "(Empty Page)",
    menuExport: "Export ▾", menuTools: "Tools ▾",
    addNewProj: "+ New Project...", planStandard: "(Standard)",
    planPremium: "(Premium)", addCustomPage: "+ Custom Pages...",
    addCardPrompt: "Enter Card Name:", addCardDefault: "New Card",
    newProjectPrompt: "Enter New Project Name:", newProjectDefault: "New Project",
    renameProjectPrompt: "Change Project Title:", confirmDeleteCard: "Delete this card?",
    conflictTitle: "Conflict Resolution",
    conflictMsg: "There is already a card on this page.",
    shiftOpt: "Shift remaining pages", swapOpt: "Swap card locations",
    stackOpt: "Stack together"
  }
};

var currentLang = "ja";

var defaultCustomStatuses = [
  { name: "未設定", color: "#a0aec0" }, { name: "ラフ", color: "#f1c40f" },
  { name: "初校", color: "#3498db" }, { name: "再校", color: "#e74c3c" },
  { name: "責了", color: "#2ecc71" }, { name: "校了", color: "#9b59b6" }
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
var tempSortItemsList = []; var draggedSortIndex = null;

document.addEventListener("DOMContentLoaded", function() {
  loadFromLocalStorage();
  
  document.querySelectorAll(".dropdown-menu").forEach(function(m) { m.remove(); });
  document.querySelectorAll("span, i, a, div").forEach(function(e) {
    if (e.innerText && e.innerText.trim() === "✏️") e.remove();
  });

  initEvents(); 
  initModalBackdropEvents();
  updateUndoRedoButtons(); 

  var client = getSupabaseClient();
  if (client) {
    client.auth.onAuthStateChange(function(event, session) {
      if (session && session.user) {
        currentUser = session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
      } else if (event === 'SIGNED_OUT' || (!session && !window.location.hash.includes('access_token'))) {
        showLoginModal(); saveAndRender();
      }
    });
    client.auth.getSession().then(function(res) {
      if (res.data && res.data.session) {
        currentUser = res.data.session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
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
  document.addEventListener("click", function(e) {
    if (e.target.classList.contains("modal-backdrop") || e.target.classList.contains("modal-overlay") || e.target.id === "inviteModal" || e.target.id === "sortModal" || e.target.id === "editModal" || e.target.id === "imageViewerModal" || e.target.id === "conflictModal") {
      e.target.classList.remove("active"); e.target.style.display = "none";
      if(e.target.id === "editModal") currentEditingCard = null;
    }
    if (e.target.closest(".close-btn") || e.target.closest(".modal-close") || e.target.innerText === "×" || e.target.innerText === "✖") {
      var modal = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (modal) { modal.classList.remove("active"); modal.style.display = "none"; if(modal.id === "editModal") currentEditingCard = null; }
    }
    if (e.target.innerText && e.target.innerText.includes("キャンセル")) {
      var m = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (m) { m.classList.remove("active"); m.style.display = "none"; }
    }
  });
}

function showLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.add("active"); lm.style.display = "flex"; } }
function hideLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.remove("active"); lm.style.display = "none"; } }

function initAuthEvents() { /* 認証初期化 */ }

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
      if (p.collaborators) {
        try { projectState.collaborators = typeof p.collaborators === 'string' ? JSON.parse(p.collaborators) : p.collaborators; } catch(e){}
      }
      if (p.custom_statuses) {
        try { projectState.customStatuses = typeof p.custom_statuses === 'string' ? JSON.parse(p.custom_statuses) : p.custom_statuses; } catch(e){}
      }
    }
    return client.from('cards').select('*').eq('project_id', projectState.id).then(function(cRes) {
      if (cRes.data && cRes.data.length > 0) {
        var localCards = projectState.cards || [];
        projectState.cards = cRes.data.map(function(c) {
          var existing = localCards.find(function(lc) { return lc.id === c.id; }) || {};
          
          var parsedFiles = c.files || [];
          var parsedLinks = c.links || [];
          var parsedChats = c.chats || [];
          if (typeof c.files === 'string') try { parsedFiles = JSON.parse(c.files); } catch(e){}
          if (typeof c.links === 'string') try { parsedLinks = JSON.parse(c.links); } catch(e){}
          if (typeof c.chats === 'string') try { parsedChats = JSON.parse(c.chats); } catch(e){}

          return {
            id: c.id, title: c.title || existing.title || "無題", page: c.page || existing.page || "枠外", 
            category: c.category || existing.category || "未設定", status: c.status || existing.status || "未設定",
            layoutType: c.layout_type || existing.layoutType || "normal", assignee: c.assignee || existing.assignee || "", 
            memo: c.memo || existing.memo || "", thumbnail: c.thumbnail_url || existing.thumbnail || "",
            files: parsedFiles, links: parsedLinks, chats: parsedChats
          };
        });
      }
    });
  }).catch(function(err){ console.warn("Cloud Fetch Warn:", err); });
}

function subscribeToCloudChanges() {
  var client = getSupabaseClient(); if (!client) return;
  client.removeAllChannels();
  client.channel('realtime_all_' + projectState.id).on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() { 
    fetchProjectAndCardsFromCloud().then(function() { 
      saveAndRender(); 
      if(currentEditingCard) {
        var updatedCard = projectState.cards.find(function(c) { return c.id === currentEditingCard.id; });
        if(updatedCard) {
          tempFilesList = updatedCard.files || [];
          tempLinksList = updatedCard.links || [];
          renderMemoImagePreviews();
        }
      }
    }); 
  }).subscribe();
}

function syncAllCardsToCloudWithDetails() {
  var client = getSupabaseClient(); if (!client) return Promise.resolve({ success: false });
  var uId = currentUser ? currentUser.id : "43845eac-f74e-a47b-a56c-e2c6547a8b37";

  return client.from('projects').upsert({ 
    id: projectState.id, user_id: uId, title: projectState.title, total_pages: projectState.totalPages, 
    binding: projectState.binding, bg_image: projectState.bgImage,
    collaborators: projectState.collaborators || [],
    custom_statuses: projectState.customStatuses || defaultCustomStatuses
  }).then(function(pRes) {
    if (pRes.error) console.warn("Project Sync Error:", pRes.error.message);
    if (!projectState.cards || projectState.cards.length === 0) return { success: true };
    var cardRecords = projectState.cards.map(function(c) { 
      return { 
        id: c.id, project_id: projectState.id, title: c.title || "無題", 
        page: String(c.page || "枠外"), status: c.status || "未設定",
        memo: c.memo || "", thumbnail_url: c.thumbnail || "",
        files: c.files || [],
        links: c.links || [],
        chats: c.chats || []
      }; 
    });
    return client.from('cards').upsert(cardRecords).then(function(cRes) {
      if (cRes.error) console.warn("Cards Sync Error:", cRes.error.message);
      return { success: true }; 
    }).catch(function(err){ console.warn("Cards Sync Exception:", err); });
  }).catch(function(err){ console.warn("Projects Sync Exception:", err); });
}

function syncProjectToCloud() { syncAllCardsToCloudWithDetails(); }
function syncCardToCloud(c) { syncAllCardsToCloudWithDetails(); }
function deleteCardFromCloud(id) { var client = getSupabaseClient(); if (client) client.from('cards').delete().eq('id', id).catch(function(){}); }

function processFileToFastThumbnail(file, maxPx, quality, cb) {
  if (!file) return cb("");
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var cv = document.createElement("canvas"); 
      var w = img.width, h = img.height;
      if (w > maxPx || h > maxPx) {
        if (w > h) { h = Math.round(h * maxPx / w); w = maxPx; }
        else { w = Math.round(w * maxPx / h); h = maxPx; }
      }
      cv.width = w; cv.height = h;
      var ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      cb(cv.toDataURL("image/jpeg", quality));
    };
    img.onerror = function() { cb(""); };
    img.src = e.target.result;
  };
  reader.onerror = function() { cb(""); };
  reader.readAsDataURL(file);
}

function uploadCompressedImageToSupabase(file, cardId) {
  return new Promise(function(resolve) { processFileToFastThumbnail(file, 800, 0.65, function(base64) { resolve(base64); }); });
}

function getStatusList() { return projectState.customStatuses || defaultCustomStatuses; }

function getStatusColor(statusName) {
  var list = getStatusList();
  var found = list.find(function(s) { return (typeof s === 'object') ? (s.name === statusName) : (s === statusName); });
  if (found && typeof found === 'object' && found.color) return found.color;
  return "#718096";
}

function populateStatusOptions(selVal) {
  var s = document.getElementById("editStatus"); if (!s) return;
  s.innerHTML = "";
  var list = getStatusList();
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  list.forEach(function(stObj) {
    var name = typeof stObj === 'object' ? stObj.name : stObj;
    var o = document.createElement("option"); o.value = name; o.innerText = d[name] || name;
    if (name === selVal) o.selected = true; s.appendChild(o);
  });

  var addOpt = document.createElement("option");
  addOpt.value = "__add_new_status__";
  addOpt.innerText = "+ 新規ステータス追加...";
  s.appendChild(addOpt);

  var currentColor = getStatusColor(selVal);
  s.style.backgroundColor = (selVal === "未設定") ? "#fff" : currentColor;
  s.style.color = (selVal === "未設定") ? "#2d3748" : "#fff";
  s.style.fontWeight = "bold";

  var existingPalette = document.getElementById("miniColorPalette");
  if(existingPalette) existingPalette.remove();

  var palette = document.createElement("div");
  palette.id = "miniColorPalette";
  palette.style.cssText = "display:flex; flex-wrap:wrap; width:220px; gap:6px; margin-top:8px;";
  
  var colors = ["#2ecc71", "#f1c40f", "#f39c12", "#ff6b81", "#a29bfe", "#54a0ff", "#48dbfb", "#8dc63f", "#e056fd", "#7f8c8d"];

  colors.forEach(function(c) {
    var dot = document.createElement("div");
    dot.style.cssText = "width:32px; height:24px; border-radius:4px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:bold; background-color:" + c + "; transition:transform 0.1s;";
    
    if (c === currentColor && selVal !== "未設定") {
      dot.innerHTML = "✓";
      dot.style.boxShadow = "0 0 0 2px #fff, 0 0 0 2px " + c;
    }
    
    dot.onclick = function(e) {
      e.stopPropagation();
      if(selVal === "未設定") return;
      
      var stList = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
      var st = stList.find(function(x) { return x.name === selVal; });
      if(st) { st.color = c; } 
      else { stList.push({ name: selVal, color: c }); }
      
      projectState.customStatuses = stList;
      syncProjectToCloud();
      populateStatusOptions(selVal); 
      saveAndRender(); 
      triggerAutoSaveCard();
    };
    dot.onmouseover = function() { dot.style.transform = "scale(1.1)"; };
    dot.onmouseout = function() { dot.style.transform = "scale(1)"; };
    palette.appendChild(dot);
  });
  
  s.parentNode.appendChild(palette);
}

function pushUndo() { undoStack.push(JSON.stringify(projectState)); redoStack = []; updateUndoRedoButtons(); }
function performUndo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(undoStack.pop());
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}
function performRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(redoStack.pop()));
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}

function updateUndoRedoButtons() {
  var allBtns = Array.from(document.querySelectorAll("button, .btn, span, a, div"));
  var uBtn = document.getElementById("undoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("戻る"); });
  var rBtn = document.getElementById("redoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("進む"); });
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (uBtn) {
    uBtn.id = "undoBtn"; uBtn.innerText = d.undo + " (" + undoStack.length + ")"; uBtn.onclick = performUndo;
    if (undoStack.length > 0) { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold; margin-right:8px;"; } 
    else { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default; margin-right:8px;"; }
  }
  if (rBtn) {
    rBtn.id = "redoBtn"; rBtn.innerText = d.redo + " (" + redoStack.length + ")"; rBtn.onclick = performRedo;
    if (redoStack.length > 0) { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold;"; } 
    else { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default;"; }
  }
}

function exportToPdf() { window.print(); }
function exportToJpg() {
  var grid = document.getElementById("daiwariGrid") || document.body;
  if (window.html2canvas) {
    html2canvas(grid).then(function(canvas) {
      var link = document.createElement('a');
      link.download = (projectState.title || 'PageLayout') + '.jpg';
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
    });
  } else { window.print(); }
}

function toggleDropdownPopover(targetBtn, menuType) {
  var existing = document.getElementById("activeDropdownPopover");
  if (existing) {
    var same = existing.dataset.type === menuType;
    existing.remove();
    if (same) return;
  }

  var rect = targetBtn.getBoundingClientRect();
  var menu = document.createElement("div");
  menu.id = "activeDropdownPopover";
  menu.dataset.type = menuType;
  menu.style.cssText = "position:fixed; top:" + (rect.bottom + 4) + "px; left:" + rect.left + "px; background:#fff; border:1px solid #cbd5e0; border-radius:8px; box-shadow:0 10px 25px rgba(0,0,0,0.15); z-index:10000; display:flex; flex-direction:column; min-width:160px; overflow:hidden; padding:4px 0;";

  var d = i18nDict[currentLang] || i18nDict.ja;
  var items = [
    { label: "📄 " + d.exportPdf, action: exportToPdf },
    { label: "🖼️ " + d.exportJpg, action: exportToJpg },
    { label: "💾 " + d.exportJson, action: exportProjectJson },
    { label: "📂 " + d.importJson, action: importProjectJson }
  ];

  items.forEach(function(it) {
    var row = document.createElement("div");
    row.style.cssText = "padding:10px 16px; font-size:13px; color:#2d3748; cursor:pointer; transition:background 0.1s;";
    row.innerText = it.label;
    row.onmouseover = function() { row.style.background = "#ebf8ff"; };
    row.onmouseout = function() { row.style.background = "#fff"; };
    row.onclick = function(e) {
      e.stopPropagation();
      menu.remove();
      it.action();
    };
    menu.appendChild(row);
  });

  document.body.appendChild(menu);
}

function exportProjectJson() {
  var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectState, null, 2));
  var downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", (projectState.title || "pagelayout") + ".json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function importProjectJson() {
  var fileInput = document.createElement("input");
  fileInput.type = "file"; fileInput.accept = ".json";
  fileInput.onchange = function(e) {
    if (e.target.files && e.target.files[0]) {
      var reader = new FileReader();
      reader.onload = function(evt) {
        try {
          var imported = JSON.parse(evt.target.result);
          if (imported && imported.id) {
            pushUndo();
            projectState = imported;
            syncProjectToCloud();
            saveAndRender();
            alert("JSONファイルからプロジェクトを復元しました！");
          }
        } catch(err) { alert("JSONファイルの読み込みに失敗しました。"); }
      };
      reader.readAsText(e.target.files[0]);
    }
  };
  fileInput.click();
}

function renameCurrentProject() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var newTitle = prompt(d.renameProjectPrompt || "プロジェクト名を変更:", projectState.title || "新冊子企画");
  if (newTitle && newTitle.trim()) {
    pushUndo();
    projectState.title = newTitle.trim();
    syncProjectToCloud();
    saveAndRender();
  }
}

// 🌟 メンバー招待送信 & 共同編集メンバー自動追加
function sendInviteEmail(email, message) {
  if (!email || !email.includes("@")) return alert("有効なメールアドレスを入力してください。");

  var projSelectEl = document.querySelector('#projectSelect option:checked');
  var currentProjectName = (projSelectEl ? projSelectEl.text : null) || projectState.title || 'new test';

  var im = document.getElementById("inviteModal");
  if (im) { im.style.display = "none"; im.classList.remove("active"); }

  invokeSendEmailFunction({
    to_email: email,
    type: 'invite',
    project_name: currentProjectName,
    html: message ? ("<p>" + message + "</p>") : undefined
  }).then(function(res) {
    if (res && res.error) {
      console.error('招待メール送信エラー:', res.error);
      alert('招待メール送信エラー: ' + (res.error.message || res.error));
    } else {
      alert('招待メールを送信しました！');

      pushUndo();
      if (!projectState.collaborators) {
        projectState.collaborators = [];
      }
      var existingIndex = projectState.collaborators.findIndex(function(c) { return c.email === email; });
      if (existingIndex === -1) {
        var defaultName = email.split('@')[0];
        projectState.collaborators.push({
          email: email,
          name: defaultName
        });
        syncProjectToCloud();
        saveAndRender();
      }
    }
  });
}

// 🌟 共同編集メンバー一覧の表示・名前変更・削除機能
function renderCollaborators() {
  var memberListContainer = document.getElementById("memberList");
  if (!memberListContainer) return;
  memberListContainer.innerHTML = "";

  var collabs = projectState.collaborators || [];
  if (collabs.length === 0) {
    collabs = [{ email: "owner@co.com", name: "あなた (作成者)" }];
    projectState.collaborators = collabs;
  }

  collabs.forEach(function(member, index) {
    var tag = document.createElement("div");
    tag.className = "member-tag";
    tag.style.cssText = "background:#e6f7ff; color:#0079bf; font-weight:bold; font-size:12px; padding:4px 10px; border-radius:12px; border:1px solid #bae7ff; display:inline-flex; align-items:center; gap:6px; cursor:pointer; margin-right:6px; margin-bottom:6px;";
    
    var nameSpan = document.createElement("span");
    nameSpan.innerText = "👤 " + (member.name || member.email);
    nameSpan.title = "クリックして名前を変更";
    nameSpan.onclick = function() {
      var newName = prompt("メンバーの名前を変更:", member.name || member.email);
      if (newName && newName.trim() !== "") {
        pushUndo();
        member.name = newName.trim();
        syncProjectToCloud();
        saveAndRender();
      }
    };

    var removeBtn = document.createElement("button");
    removeBtn.className = "remove-member-btn";
    removeBtn.innerText = "×";
    removeBtn.title = "メンバーを削除";
    removeBtn.style.cssText = "color:#ff4757; border:none; background:none; font-weight:bold; cursor:pointer; font-size:12px; margin-left:4px;";
    removeBtn.onclick = function(e) {
      e.stopPropagation();
      if (confirm("「" + (member.name || member.email) + "」を共同編集メンバーから削除しますか？")) {
        pushUndo();
        projectState.collaborators.splice(index, 1);
        syncProjectToCloud();
        saveAndRender();
      }
    };

    tag.appendChild(nameSpan);
    tag.appendChild(removeBtn);
    memberListContainer.appendChild(tag);
  });
}

function initEvents() {
  var langSel = document.getElementById("langSelect");
  if (langSel) langSel.addEventListener("change", function(e) { applyLanguage(e.target.value); });

  var ps = document.getElementById("projectSelect");
  if (ps) {
    ps.addEventListener("change", function(e) {
      if (e.target.value === "__add_new_project__") {
        var d = i18nDict[currentLang] || i18nDict.ja;
        var pTitle = prompt(d.newProjectPrompt || "新プロジェクト名を入力してください:", d.newProjectDefault || "新冊子企画");
        if (pTitle && pTitle.trim() !== "") {
          var newProj = { id: "proj_" + Date.now(), title: pTitle.trim(), totalPages: 20, binding: "right", bgImage: "", collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: defaultCustomStatuses.slice(), cards: [] };
          allProjectsStore.projects.push(newProj); allProjectsStore.currentProjectId = newProj.id; projectState = newProj; syncProjectToCloud(); saveAndRender();
        } else { ps.value = allProjectsStore.currentProjectId; }
      } else {
        allProjectsStore.currentProjectId = e.target.value; projectState = allProjectsStore.projects.find(function(p) { return p.id === e.target.value; }) || allProjectsStore.projects[0];
        fetchProjectAndCardsFromCloud(); saveAndRender();
      }
    });
  }

  var bindSel = document.getElementById("bindingSelect");
  if (bindSel) {
    var d = i18nDict[currentLang] || i18nDict.ja;
    if(bindSel.options && bindSel.options.length >= 2) {
      bindSel.options[0].text = d.rightBinding;
      bindSel.options[1].text = d.leftBinding;
    }
    bindSel.addEventListener("change", function(e) { pushUndo(); projectState.binding = e.target.value; syncProjectToCloud(); saveAndRender(); });
  }

  var pageSel = document.getElementById("pageSelect");
  if (pageSel) pageSel.addEventListener("change", function(e) {
    if (e.target.value === "__custom__") {
      var val = parseInt(prompt("総ページ数を入力してください (例: 120)", projectState.totalPages), 10);
      if (!isNaN(val) && val > 0) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); } else { e.target.value = projectState.totalPages; }
    } else {
      var val = parseInt(e.target.value, 10);
      if (!isNaN(val)) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); }
    }
  });

  document.addEventListener("click", function(e) {
    var target = e.target;
    var elem = target.closest("button, .btn, div, span, a");
    var txt = elem ? (elem.innerText || "").trim() : "";
    var elemId = elem ? elem.id : "";

    if (target.id === "projectTitle" || target.classList.contains("edit-project-title")) {
      renameCurrentProject();
      return;
    }

    if (txt.includes("順序変更") || elemId === "openSortModalBtn" || elemId === "sortModalBtn") {
      e.preventDefault(); e.stopPropagation();
      createAndShowSortModal();
      return;
    }

    if (txt.includes("書き出し") || txt.includes("保存 ▾") || txt.includes("Export")) {
      e.preventDefault(); e.stopPropagation();
      toggleDropdownPopover(elem, "export");
      return;
    }

    if (elemId === "sendInviteSubmitBtn" || txt.includes("招待メール送信") || txt.includes("Send Invite")) {
      e.preventDefault(); e.stopPropagation();
      var im = document.getElementById("inviteModal");
      if (im) {
        var emailInput = im.querySelector("input[type='email']") || im.querySelector("#inviteEmailInput");
        var msgInput = im.querySelector("textarea") || im.querySelector("#inviteMsgInput");
        sendInviteEmail(emailInput ? emailInput.value : "", msgInput ? msgInput.value : "");
      }
      return;
    }

    if (!target.closest("#activeDropdownPopover")) {
      var pop = document.getElementById("activeDropdownPopover");
      if(pop) pop.remove();
    }
  });

  document.addEventListener("click", function(e) {
    if(e.target.innerText && (e.target.innerText.includes("メンバー招待") || e.target.innerText.includes("Invite"))) {
      var im = document.getElementById("inviteModal");
      if (!im) {
        im = document.createElement("div"); im.id = "inviteModal"; im.className = "modal-overlay";
        im.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
        im.innerHTML = '<div style="background:#fff;padding:24px;border-radius:8px;width:350px;">' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:16px;"><b>✉️ 共同編集メンバー招待</b><span class="close-btn" style="cursor:pointer;font-size:20px;">✖</span></div>' +
          '<input type="email" id="inviteEmailInput" placeholder="メールアドレス" style="width:100%;padding:8px;margin-bottom:12px;box-sizing:border-box;">' +
          '<textarea id="inviteMsgInput" placeholder="台割の共同編集をお願いします！" style="width:100%;height:60px;padding:8px;margin-bottom:12px;box-sizing:border-box;border:1px solid #ccc;border-radius:4px;"></textarea>' +
          '<button id="sendInviteSubmitBtn" style="width:100%;padding:10px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;">招待メール送信</button>' +
        '</div>';
        document.body.appendChild(im);
      }
      im.classList.add("active"); im.style.display = "flex";
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
    }
    if(e.target.innerText && (e.target.innerText.includes("背景変更") || e.target.innerText.includes("Change BG"))) {
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
      var fileInput = document.createElement("input");
      fileInput.type = "file"; fileInput.accept = "image/*";
      fileInput.onchange = function(evt) {
        if(evt.target.files && evt.target.files.length > 0) {
          uploadCompressedImageToSupabase(evt.target.files[0], "bg_" + Date.now()).then(function(url) { projectState.bgImage = url; syncProjectToCloud(); saveAndRender(); });
        }
      };
      fileInput.click();
    }
  });

  var addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", function() {
      var d = i18nDict[currentLang] || i18nDict.ja;
      var t = prompt(d.addCardPrompt || "カード名を入力してください:", d.addCardDefault || "新規カード");
      if (t) { pushUndo(); var nc = { id: "c_" + Date.now(), title: t, page: "枠外", category: "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] }; projectState.cards.push(nc); syncCardToCloud(nc); saveAndRender(); }
    });
  }

  var editSt = document.getElementById("editStatus");
  if (editSt) {
    editSt.addEventListener("change", function(e) { 
      if (e.target.value === "__add_new_status__") {
        var newName = prompt("新しいステータス名を入力してください:");
        if (newName && newName.trim()) {
           var list = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
           list.push({ name: newName.trim(), color: "#3498db" });
           projectState.customStatuses = list; 
           syncProjectToCloud(); 
           populateStatusOptions(newName.trim());
           if(currentEditingCard) { currentEditingCard.status = newName.trim(); triggerAutoSaveCard(); }
        } else { populateStatusOptions(currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定"); }
      } else {
        triggerAutoSaveCard(); 
        populateStatusOptions(e.target.value); 
      }
    });
  }

  ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener("input", triggerAutoSaveCard); el.addEventListener("change", triggerAutoSaveCard); }
  });

  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) {
    sendBtn.addEventListener("click", function() {
      if (!currentEditingCard) return;
      var u = document.getElementById("chatUserInput").value.trim() || "担当者";
      var m = document.getElementById("chatMsgInput").value.trim();
      if (!m) return;
      var d = new Date(); var timeStr = (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + String(d.getMinutes()).padStart(2, '0');
      
      tempChatsList.push({ user: u, msg: m, time: timeStr });
      document.getElementById("chatMsgInput").value = ""; 
      renderChatThread(); triggerAutoSaveCard();

      invokeSendEmailFunction({
        type: 'update',
        project_name: projectState.title || "新冊子企画",
        title: currentEditingCard.title || "無題",
        recipient: currentUser ? currentUser.email : undefined,
        html: "<p><strong>" + u + "</strong> さんよりコメントが追加されました:</p><blockquote style=\"background:#f4f5f7;padding:8px 12px;border-left:4px solid #0066cc;\">" + m + "</blockquote>"
      });
    });
  }

  var mClose = document.getElementById("modalCloseBtn");
  if (mClose) mClose.addEventListener("click", closeModal);
  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.addEventListener("click", deleteModalCard);
}

function getAllProjectPageSlots() {
  var pages = [];
  pages.push("H1");
  var honbun = projectState.totalPages - 2;
  for (var i = 1; i <= honbun; i++) {
    pages.push(String(i));
  }
  pages.push("H4");
  return pages;
}

function createAndShowSortModal() {
  var sm = document.getElementById("sortModal");
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (!sm) {
    sm = document.createElement("div"); sm.id = "sortModal"; sm.className = "modal-overlay";
    document.body.appendChild(sm);
  }

  sm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
  
  sm.innerHTML = 
    '<div style="background:#fff;padding:24px;border-radius:8px;width:420px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
        '<h3 id="sortTitle" style="margin:0;font-size:16px;">' + d.sortModalTitle + '</h3>' +
        '<button class="close-btn" style="border:none;background:none;font-size:24px;cursor:pointer;color:#a0aec0;">&times;</button>' +
      '</div>' +
      '<p id="sortDesc" style="font-size:12px;color:#718096;margin-top:0;">' + d.sortModalDesc + '</p>' +
      '<div id="sortItemsContainer" style="flex:1;overflow-y:auto;border:1px solid #e2e8f0;border-radius:6px;padding:8px;background:#f7fafc;display:flex;flex-direction:column;"></div>' +
      '<div style="margin-top:16px;text-align:right;">' +
        '<button id="saveSortBtn" style="padding:10px 20px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;">' + d.sortSaveBtn + '</button>' +
      '</div>' +
    '</div>';

  sm.querySelector(".close-btn").onclick = function() { sm.style.display = "none"; sm.classList.remove("active"); };
  sm.querySelector("#saveSortBtn").onclick = function() { saveSortedOrder(); sm.style.display = "none"; sm.classList.remove("active"); };

  sm.style.display = "flex";
  sm.classList.add("active");
  renderSortItems();
}

function renderSortItems() {
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  
  var slots = getAllProjectPageSlots();
  var itemsList = [];

  slots.forEach(function(pageVal) {
    var cardsOnPage = (projectState.cards || []).filter(function(c) { return String(c.page) === pageVal; });
    if (cardsOnPage.length > 0) {
      cardsOnPage.forEach(function(c) { itemsList.push({ pageVal: pageVal, card: c, isBlank: false }); });
    } else {
      itemsList.push({ pageVal: pageVal, card: null, isBlank: true });
    }
  });

  tempSortItemsList = itemsList;
  renderSortItemsWithArray(tempSortItemsList);
}

function renderSortItemsWithArray(arr) {
  tempSortItemsList = arr;
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;

  arr.forEach(function(itemData, index) {
    var item = document.createElement("div");
    item.draggable = true;
    item.style.cssText = "padding:10px;margin-bottom:6px;background:#fff;border:1px solid #cbd5e0;border-radius:6px;cursor:grab;display:flex;align-items:center;gap:12px;box-shadow:0 1px 2px rgba(0,0,0,0.05);";
    
    var pageLabel = itemData.pageVal === "H1" ? (d.frontCover + "(H1)") : (itemData.pageVal === "H4" ? (d.backCover + "(H4)") : (itemData.pageVal + "P"));

    if (!itemData.isBlank && itemData.card) {
      var thumb = itemData.card.thumbnail ? ('<img src="' + itemData.card.thumbnail + '" style="width:36px;height:36px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;">') : '<div style="width:36px;height:36px;background:#edf2f7;border-radius:4px;border:1px solid #e2e8f0;"></div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + thumb + '<div style="flex:1;font-size:13px;font-weight:500;">' + (itemData.card.title || "無題") + ' <span style="color:#3182ce;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    } else {
      var emptyThumb = '<div style="width:36px;height:36px;background:#f7fafc;border:1px dashed #cbd5e0;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#a0aec0;font-size:10px;">白紙</div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + emptyThumb + '<div style="flex:1;font-size:13px;color:#a0aec0;">' + (d.emptyPageTitle || "(空白ページ)") + ' <span style="color:#718096;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    }

    item.ondragstart = function(e) { draggedSortIndex = index; item.style.opacity = "0.4"; };
    item.ondragover = function(e) { e.preventDefault(); item.style.borderTop = "3px solid #3182ce"; };
    item.ondragleave = function(e) { item.style.borderTop = "1px solid #cbd5e0"; };
    item.ondrop = function(e) {
      e.preventDefault(); item.style.borderTop = "1px solid #cbd5e0";
      if (draggedSortIndex !== null && draggedSortIndex !== index) {
        var draggedItem = tempSortItemsList.splice(draggedSortIndex, 1)[0];
        tempSortItemsList.splice(index, 0, draggedItem);
        renderSortItemsWithArray(tempSortItemsList);
      }
    };
    item.ondragend = function() { item.style.opacity = "1"; };
    container.appendChild(item);
  });
}

function saveSortedOrder() {
  pushUndo();
  var slots = getAllProjectPageSlots();
  tempSortItemsList.forEach(function(itemData, idx) {
    var assignedPage = slots[idx] || slots[slots.length - 1];
    if (!itemData.isBlank && itemData.card) {
      var targetCard = projectState.cards.find(function(pc) { return pc.id === itemData.card.id; });
      if (targetCard) targetCard.page = assignedPage;
    }
  });
  syncProjectToCloud(); saveAndRender();
}

function showConflictModal(draggedCardIds, targetPageNum, isNewFile) {
  var cm = document.getElementById("conflictModal");
  var d = i18nDict[currentLang] || i18nDict.ja;

  if (!cm) {
    cm = document.createElement("div"); cm.id = "conflictModal"; cm.className = "modal-overlay";
    cm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;";
    cm.innerHTML = 
      '<div style="background:#fff;padding:24px;border-radius:8px;width:380px;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
        '<h3 style="margin-top:0;font-size:16px;">' + d.conflictTitle + '</h3>' +
        '<p style="font-size:13px;color:#4a5568;">' + d.conflictMsg + '</p>' +
        '<div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;">' +
          '<button id="conflictShiftBtn" style="padding:10px;background:#3182ce;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.shiftOpt + '</button>' +
          '<button id="conflictSwapBtn" style="padding:10px;background:#2b6cb0;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.swapOpt + '</button>' +
          '<button id="conflictStackBtn" style="padding:10px;background:#4a5568;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.stackOpt + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(cm);
  }

  cm.style.display = "flex"; cm.classList.add("active");

  cm.querySelector("#conflictShiftBtn").onclick = function() { executeConflictResolution("shift", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictSwapBtn").onclick = function() { executeConflictResolution("swap", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictStackBtn").onclick = function() { executeConflictResolution("stack", draggedCardIds, targetPageNum); cm.style.display = "none"; };
}

function executeConflictResolution(mode, draggedCardIds, targetPageNum) {
  pushUndo();
  var targetP = parseInt(targetPageNum, 10);
  var cards = projectState.cards || [];

  if (mode === "stack") {
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "swap") {
    var existingCard = cards.find(function(x) { return String(x.page) === String(targetPageNum) && !draggedCardIds.includes(x.id); });
    var firstDragged = cards.find(function(x) { return x.id === draggedCardIds[0]; });
    var sourcePage = firstDragged ? firstDragged.page : "枠外";
    if (existingCard) existingCard.page = sourcePage;
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "shift") {
    if (!isNaN(targetP)) {
      cards.forEach(function(c) {
        var pNum = parseInt(c.page, 10);
        if (!isNaN(pNum) && pNum >= targetP && !draggedCardIds.includes(c.id)) { c.page = String(pNum + 1); }
      });
    }
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  }

  syncProjectToCloud(); saveAndRender();
}

function triggerAutoSaveCard() {
  if (!currentEditingCard) return;
  saveModalCardDataToMemory(); syncCardToCloud(currentEditingCard); saveToLocalStorage(); renderGrid();

  var saveBtn = document.getElementById("saveCardBtn") || document.querySelector("button.save-btn");
  if (saveBtn) {
    saveBtn.className = ""; 
    saveBtn.style.cssText = "background:transparent !important; border:none !important; color:#718096 !important; font-size:13px !important; box-shadow:none !important; cursor:default; pointer-events:none; padding:0; display:block; width:100%; text-align:right;";
    saveBtn.innerText = (currentLang === "en") ? "Saving..." : "自動保存中...";
    setTimeout(function() { saveBtn.innerText = (currentLang === "en") ? "✓ Saved" : "✓ 保存完了"; }, 800);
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
  
  translateModal(); renderProjectDropdown(); renderPageSelectOptions(); renderGrid(); updateUndoRedoButtons();
}

function translateModal() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var editM = document.getElementById("editModal");
  if (!editM) return;

  var labels = editM.querySelectorAll("label, div, span, b, h3");
  labels.forEach(function(l) {
     var t = l.innerText.trim();
     if (t === "タイトル・ファイル名" || t === "Title / Filename") l.innerText = d.cardTitle;
     if (t === "カテゴリ / エリア" || t === "Category") l.innerText = d.category;
     if (t === "ステータス (進行状況)" || t === "Status") l.innerText = d.status;
     if (t === "配置スタイル (重ね/見開き)" || t === "Layout Style") l.innerText = d.layoutStyle;
     if (t === "担当者" || t === "Assignee") l.innerText = d.assignee;
     if (t === "詳細メモ・指示事項" || t === "Memo / Instructions") l.innerText = d.memo;
     if (t === "チャット・コメントスレッド" || t === "Chat / Comments") l.innerText = d.chat;
     if (t === "カードの詳細編集" || t === "Card Details") l.innerText = d.editModalTitle;
  });

  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.innerText = d.deleteCard;
  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) sendBtn.innerText = d.send;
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

function renderPageSelectOptions() {
  var ps = document.getElementById("pageSelect"); if (!ps) return;
  var currentVal = projectState.totalPages || 20;
  ps.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  [16, 20].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P"; if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [24, 28, 32, 36, 40, 48].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planStandard || "(スタンダード)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [52, 60, 64, 100].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planPremium || "(プレミアム)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  
  if (![16,20,24,28,32,36,40,48,52,60,64,100].includes(currentVal)) { var opt = document.createElement("option"); opt.value = currentVal; opt.innerText = currentVal + " P"; opt.selected = true; ps.appendChild(opt); }
  var customOpt = document.createElement("option"); customOpt.value = "__custom__"; customOpt.innerText = d.addCustomPage || "+ カスタムページ数を指定..."; ps.appendChild(customOpt);
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); updateUndoRedoButtons(); }

function renderGrid() {
  renderProjectDropdown(); renderPageSelectOptions(); renderCollaborators();
  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  if (!grid) return;
  grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";
  
  var titleEl = document.getElementById("projectTitle");
  if (titleEl) {
    titleEl.innerText = projectState.title || "新冊子企画";
    titleEl.style.cursor = "pointer";
  }

  var logoEl = document.querySelector(".app-logo, .logo");
  if (logoEl) { logoEl.innerHTML = "<b style='font-size:18px;'>PageLayout</b>"; }

  if (projectState.bgImage) {
    document.body.style.backgroundImage = "url('" + projectState.bgImage + "')";
    document.body.style.backgroundSize = "cover"; document.body.style.backgroundPosition = "center";
  } else { document.body.style.backgroundImage = "none"; }

  var isRight = projectState.binding === "right";
  var honbun = projectState.totalPages - 2;
  var d = i18nDict[currentLang] || i18nDict.ja;
  var pairsData = [];
  
  if (isRight) {
    grid.style.direction = "rtl";
    pairsData.push({ labelL: d.backCover+"(H4)", labelR: d.frontCover+"(H1)", pageL: "H4", pageR: "H1", title: d.coverLabel || "表紙・裏表紙" });
    for (var i = 1; i <= honbun; i += 2) { 
      pairsData.push({ labelL: (i + 1) + " P", labelR: i + " P", pageL: String(i + 1), pageR: String(i), title: i + " - " + (i + 1) + " P" }); 
    }
  } else {
    grid.style.direction = "ltr";
    pairsData.push({ labelL: d.frontCover+"(H1)", labelR: d.backCover+"(H4)", pageL: "H1", pageR: "H4", title: d.coverLabel || "表紙・裏表紙" });
    for (var j = 1; j <= honbun; j += 2) { 
      pairsData.push({ labelL: j + " P", labelR: (j + 1) + " P", pageL: String(j), pageR: String(j + 1), title: j + " - " + (j + 1) + " P" }); 
    }
  }

  pairsData.forEach(function(p) { createPairContainer(grid, p.labelL, p.labelR, p.pageL, p.pageR, p.title); });
  if (wg) { setupDropZone(wg, "枠外"); projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); }); }
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  var container = document.createElement("div"); container.className = "pair-container";
  container.style.direction = "ltr"; 
  var header = document.createElement("div"); header.className = "pair-header"; header.innerText = pairTitle;
  var body = document.createElement("div"); body.className = "pair-body";
  body.appendChild(createPageBox(pageValL, labelL, false)); body.appendChild(createPageBox(pageValR, labelR, false));
  container.appendChild(header); container.appendChild(body); targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText, hasSpread) {
  var box = document.createElement("div"); box.className = "page-box"; box.innerHTML = '<div class="page-label">' + labelText + '</div>';
  setupDropZone(box, pageNum); projectState.cards.filter(function(c) { return c.page === pageNum; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
  return box;
}

function createCardElement(card) {
  var el = document.createElement("div"); el.className = "layout-card"; el.draggable = true; el.id = card.id;
  var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img" alt="サムネイル">') : "";
  var statusColor = getStatusColor(card.status);
  var d = i18nDict[currentLang] || i18nDict.ja;
  var dispStatus = d[card.status] || card.status;
  
  var statusHtml = card.status ? ('<span class="card-badge card-badge-status" style="background-color:' + statusColor + '; color:#fff;">' + dispStatus + '</span>') : "";
  el.innerHTML = imgHtml + '<div class="card-badges-row">' + statusHtml + '</div><div class="card-title">' + card.title + '</div>';
  
  el.addEventListener("dragstart", function(e) { selectedCardIds.clear(); selectedCardIds.add(card.id); e.dataTransfer.setData("text/plain", JSON.stringify(Array.from(selectedCardIds))); });
  el.addEventListener("click", function() { openModal(card); });
  return el;
}

function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);
  element.addEventListener("dragover", function(e) { e.preventDefault(); e.stopPropagation(); });
  element.addEventListener("drop", function(e) {
    e.preventDefault(); e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      var file = e.dataTransfer.files[0]; pushUndo();
      var isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
      var newCardId = "c_" + Date.now();
      var nc = { id: newCardId, title: file.name.replace(/\.[^/.]+$/, ""), page: pageNum, category: isPdf ? "PDF" : "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] };
      
      var existingCards = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum); });
      projectState.cards.push(nc); saveAndRender();

      uploadCompressedImageToSupabase(file, newCardId).then(function(url) {
        nc.thumbnail = url;
        if (existingCards.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
          showConflictModal([newCardId], pageNum, true);
        } else { syncCardToCloud(nc); saveAndRender(); }
      });
      return;
    }

    var rawData = e.dataTransfer.getData("text/plain"); var draggedIds = [];
    try { draggedIds = JSON.parse(rawData); } catch (err) { if (rawData) draggedIds = [rawData]; }
    if (!draggedIds.length) return;
    
    var existingCardsOnTarget = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum) && !draggedIds.includes(c.id); });

    if (existingCardsOnTarget.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
      showConflictModal(draggedIds, pageNum, false);
    } else {
      pushUndo(); var targetP = parseInt(pageNum, 10);
      draggedIds.forEach(function(id, idx) {
        var card = projectState.cards.find(function(c) { return c.id === id; });
        if (card) { if (!isNaN(targetP)) card.page = String(targetP + idx); else card.page = pageNum; syncCardToCloud(card); }
      });
      selectedCardIds.clear(); saveAndRender();
    }
  });
}

function openModal(card) {
  currentEditingCard = card; tempThumbnailBase64 = card.thumbnail || ""; tempChatsList = card.chats ? card.chats.slice() : [];
  tempLinksList = card.links ? card.links.slice() : []; tempFilesList = card.files ? card.files.slice() : [];

  var tEl = document.getElementById("editTitle"); if (tEl) tEl.value = card.title || ""; 
  var cEl = document.getElementById("editCategory"); if (cEl) cEl.value = card.category || "";
  var aEl = document.getElementById("editAssignee"); if (aEl) aEl.value = card.assignee || ""; 
  var mEl = document.getElementById("editMemo"); if (mEl) mEl.value = card.memo || ""; 
  
  if (cEl && cEl.closest(".form-group, div")) cEl.closest(".form-group, div").style.display = "none";
  if (aEl && aEl.closest(".form-group, div")) aEl.closest(".form-group, div").style.display = "none";
  
  if (mEl) {
    var memoBox = mEl.parentElement;
    var previewContainer = document.getElementById("memoImagePreviews");
    if (!previewContainer) {
      previewContainer = document.createElement("div"); previewContainer.id = "memoImagePreviews";
      previewContainer.style.cssText = "display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;";
      memoBox.insertBefore(previewContainer, mEl);
    }
    renderMemoImagePreviews();

    mEl.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "#ebf8ff"; };
    mEl.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = ""; };
    mEl.ondrop = function(e) {
      e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "";
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        Array.from(e.dataTransfer.files).forEach(function(file) {
          if (file.type.startsWith("image/")) {
            uploadCompressedImageToSupabase(file, "file_" + Date.now()).then(function(url) {
              tempFilesList.push(url); card.files = tempFilesList;
              renderMemoImagePreviews(); triggerAutoSaveCard();
            });
          }
        });
      }
    };
  }

  setupLinkAddLogic(card); setupModalImageDropZone(card); setupModalPageNavigation(card);
  var chatUser = document.getElementById("chatUserInput");
  if (chatUser && currentUser) { chatUser.value = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0]; }
  
  populateStatusOptions(card.status || "未設定"); renderChatThread();
  var editM = document.getElementById("editModal"); if (editM) editM.classList.add("active");
  
  document.querySelectorAll("#editModal button").forEach(function(b) {
    if (b.innerText && (b.innerText.includes("保存する") || b.innerText.includes("Save"))) { b.style.display = "none"; }
  });
}

function showLargeImageModal(imageUrl) {
  var viewer = document.getElementById("imageViewerModal");
  if (!viewer) {
    viewer = document.createElement("div"); viewer.id = "imageViewerModal"; viewer.className = "modal-overlay";
    viewer.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:10000; display:flex; align-items:center; justify-content:center; cursor:zoom-out;";
    viewer.innerHTML = '<div style="position:relative; max-width:90%; max-height:90%;"><img id="largeImageElement" style="max-width:100%; max-height:85vh; object-fit:contain; border-radius:6px; box-shadow:0 4px 20px rgba(0,0,0,0.5);"><span class="close-btn" style="position:absolute; top:-30px; right:-10px; color:#fff; font-size:30px; cursor:pointer;">&times;</span></div>';
    document.body.appendChild(viewer);
  }
  document.getElementById("largeImageElement").src = imageUrl;
  viewer.style.display = "flex"; viewer.classList.add("active");
}

function renderMemoImagePreviews() {
  var container = document.getElementById("memoImagePreviews"); if (!container) return;
  container.innerHTML = "";
  tempFilesList.forEach(function(url, idx) {
    if(!url) return;
    var wrapper = document.createElement("div");
    wrapper.style.cssText = "position:relative; display:inline-block; cursor:pointer;";
    var img = document.createElement("img");
    img.src = url; img.style.cssText = "width:60px; height:60px; object-fit:cover; border-radius:4px; border:1px solid #cbd5e0; transition:transform 0.1s;";
    img.title = "クリックして拡大"; img.onclick = function(e) { e.stopPropagation(); showLargeImageModal(url); };
    
    var delBtn = document.createElement("span"); delBtn.innerText = "×";
    delBtn.style.cssText = "position:absolute; top:-6px; right:-6px; background:#e74c3c; color:#fff; border-radius:50%; width:16px; height:16px; font-size:10px; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:2;";
    delBtn.onclick = function(e) {
      e.stopPropagation(); tempFilesList.splice(idx, 1);
      if(currentEditingCard) currentEditingCard.files = tempFilesList;
      renderMemoImagePreviews(); triggerAutoSaveCard();
    };
    wrapper.appendChild(img); wrapper.appendChild(delBtn); container.appendChild(wrapper);
  });
}

function setupLinkAddLogic(card) {
  var inputs = Array.from(document.querySelectorAll("#editModal input"));
  var linkNameInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("リンク名"); });
  var linkUrlInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("URL"); });
  var addBtn = Array.from(document.querySelectorAll("#editModal button, #editModal .btn")).find(function(b) { return b.innerText && (b.innerText.includes("追加") || b.innerText.includes("Add")); });

  var listContainer = document.getElementById("linksListContainer");
  if (!listContainer && linkUrlInput) {
    listContainer = document.createElement("div"); listContainer.id = "linksListContainer";
    listContainer.style.cssText = "margin-top:8px; display:flex; flex-direction:column; gap:4px;";
    linkUrlInput.closest(".form-group, div").appendChild(listContainer);
  }

  var renderLinks = function() {
    if (!listContainer) return;
    listContainer.innerHTML = "";
    tempLinksList.forEach(function(l, idx) {
      var item = document.createElement("div");
      item.style.cssText = "display:flex; align-items:center; justify-content:space-between; background:#edf2f7; padding:4px 8px; border-radius:4px; font-size:12px;";
      item.innerHTML = '<a href="' + l.url + '" target="_blank" style="color:#3182ce; text-decoration:underline;">🔗 ' + (l.title || l.url) + '</a><span style="color:#e74c3c; cursor:pointer; font-weight:bold; margin-left:8px;">×</span>';
      item.querySelector("span").onclick = function() { tempLinksList.splice(idx, 1); card.links = tempLinksList; renderLinks(); triggerAutoSaveCard(); };
      listContainer.appendChild(item);
    });
  };

  if (addBtn) {
    addBtn.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var title = linkNameInput ? linkNameInput.value.trim() : ""; var url = linkUrlInput ? linkUrlInput.value.trim() : "";
      if (!url) return; if (!url.startsWith("http")) url = "https://" + url;
      tempLinksList.push({ title: title || url, url: url }); card.links = tempLinksList;
      if (linkNameInput) linkNameInput.value = ""; if (linkUrlInput) linkUrlInput.value = "";
      renderLinks(); triggerAutoSaveCard();
    };
  }
  renderLinks();
}

function renderModalPreviewImage(card) {
  var previewContainer = document.getElementById("thumbPreviewContainer"); if (!previewContainer) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (card && card.thumbnail) { previewContainer.innerHTML = '<img src="' + card.thumbnail + '" style="width:100%; height:100%; object-fit:contain; border-radius:4px; cursor:pointer;" alt="プレビュー" title="クリックして拡大">'; } 
  else { previewContainer.innerHTML = '<span class="thumb-placeholder">' + (d.dropPlaceholder || "画像・PDFをドラッグ＆ドロップ") + '</span>'; }
}

function setupModalImageDropZone(card) {
  var dropzone = document.getElementById("thumbDropzone"); var fileInput = document.getElementById("thumbFileInput");
  if (!dropzone) return;
  renderModalPreviewImage(card);
  dropzone.onclick = function(e) { 
    if(e.target.id === 'removeThumbBtn') return; 
    if(card && card.thumbnail && e.target.tagName === 'IMG') { showLargeImageModal(card.thumbnail); return; }
    if (fileInput) fileInput.click(); 
  };
  if (fileInput) { fileInput.onchange = function(e) { if (e.target.files && e.target.files.length > 0) handleModalFileUpload(e.target.files[0], card); }; }
  dropzone.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "#ebf8ff"; };
  dropzone.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; };
  dropzone.ondrop = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; if (e.dataTransfer.files && e.dataTransfer.files.length > 0) handleModalFileUpload(e.dataTransfer.files[0], card); };
}

function handleModalFileUpload(file, card) {
  uploadCompressedImageToSupabase(file, card.id).then(function(base64Url) { card.thumbnail = base64Url; setupModalImageDropZone(card); triggerAutoSaveCard(); });
}

function getPageSortValue(pageStr) {
  if (!pageStr) return 9999;
  var p = String(pageStr).toUpperCase();
  if (p === "H1" || p === "表紙") return -2; if (p === "H2" || p === "表紙裏") return -1;
  if (p === "H3" || p === "裏表紙裏") return 9997; if (p === "H4" || p === "裏表紙") return 9998;
  if (p === "枠外") return 10000; if (p === "中止") return 10001;
  var num = parseInt(p, 10); return isNaN(num) ? 9999 : num;
}

function setupModalPageNavigation(currentCard) {
  var prevBtn = document.getElementById("prevPageBtn") || document.querySelector(".left-arrow"); 
  var nextBtn = document.getElementById("nextPageBtn") || document.querySelector(".right-arrow");
  var allCards = projectState.cards || [];
  var sortedCards = allCards.slice().sort(function(a, b) { return getPageSortValue(a.page) - getPageSortValue(b.page); });
  var currentIndex = sortedCards.findIndex(function(c) { return c.id === currentCard.id; });
  if (currentIndex === -1) return;
  var len = sortedCards.length; var isRightBinding = projectState.binding === "right";

  if (prevBtn) {
    var newPrev = prevBtn.cloneNode(true); prevBtn.parentNode.replaceChild(newPrev, prevBtn);
    newPrev.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var nextIndex = isRightBinding ? (currentIndex + 1) % len : (currentIndex - 1 + len) % len;
      saveModalCardDataToMemory(); openModal(sortedCards[nextIndex]);
    };
  }
  if (nextBtn) {
    var newNext = nextBtn.cloneNode(true); nextBtn.parentNode.replaceChild(newNext, nextBtn);
    newNext.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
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
  } else {
    var d = i18nDict[currentLang] || i18nDict.ja;
    b.innerHTML = '<span style="font-size:11px;color:#a0aec0;text-align:center;">' + (d.statusUnset==="Unset" ? "No comments" : "コメントなし") + '</span>'; 
  }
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
  targetCard.chats = tempChatsList; targetCard.links = tempLinksList; targetCard.files = tempFilesList;
}

function closeModal() { var editM = document.getElementById("editModal"); if (editM) editM.classList.remove("active"); currentEditingCard = null; }
function deleteModalCard() {
  if (!currentEditingCard) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (confirm(d.confirmDeleteCard || "このカードを削除しますか？")) { deleteCardFromCloud(currentEditingCard.id); projectState.cards = projectState.cards.filter(function(c) { return c.id !== currentEditingCard.id; }); closeModal(); saveAndRender(); }
}

// 🌟 Supabase Edge Functions (send-email) 呼び出し用共通関数
function invokeSendEmailFunction(payload) {
  var client = getSupabaseClient();
  if (!client) {
    console.warn("Supabase client is not initialized.");
    return Promise.resolve({ success: false, error: "Supabase Client 未初期化" });
  }
  return client.functions.invoke('send-email', {
    body: payload
  }).then(function(res) {
    if (res.error) {
      console.error("Edge Function Invoke Error:", res.error);
      return { success: false, error: res.error.message || res.error };
    }
    return res.data || { success: true };
  }).catch(function(err) {
    console.error("Edge Function Call Exception:", err);
    return { success: false, error: err.message || err };
  });
}  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:",
    leftBinding: "Left-to-Right (Catalogs, Pamphlets)", 
    rightBinding: "Right-to-Left (Vertical, Books, Reports)",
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
    save: "Saving...", cancel: "Cancel", sendInvite: "Send Invite",
    frontCover: "Front Cover", backCover: "Back Cover", spreadLabel: "", youOwner: "You (Owner)",
    statusUnset: "Unset", statusRough: "Rough", status1st: "1st Check",
    status2nd: "Revising", statusCheck: "Done", statusDone: "Approved",
    sortModalTitle: "Sort Pages", sortModalDesc: "Drag and drop to reorder pages (including empty pages).",
    sortSaveBtn: "Save Order", emptyPageTitle: "(Empty Page)",
    menuExport: "Export ▾", menuTools: "Tools ▾",
    addNewProj: "+ New Project...", planStandard: "(Standard)",
    planPremium: "(Premium)", addCustomPage: "+ Custom Pages...",
    addCardPrompt: "Enter Card Name:", addCardDefault: "New Card",
    newProjectPrompt: "Enter New Project Name:", newProjectDefault: "New Project",
    renameProjectPrompt: "Change Project Title:", confirmDeleteCard: "Delete this card?",
    conflictTitle: "Conflict Resolution",
    conflictMsg: "There is already a card on this page.",
    shiftOpt: "Shift remaining pages", swapOpt: "Swap card locations",
    stackOpt: "Stack together"
  }
};

var currentLang = "ja";

var defaultCustomStatuses = [
  { name: "未設定", color: "#a0aec0" }, { name: "ラフ", color: "#f1c40f" },
  { name: "初校", color: "#3498db" }, { name: "再校", color: "#e74c3c" },
  { name: "責了", color: "#2ecc71" }, { name: "校了", color: "#9b59b6" }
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
var tempSortItemsList = []; var draggedSortIndex = null;

document.addEventListener("DOMContentLoaded", function() {
  loadFromLocalStorage();
  
  document.querySelectorAll(".dropdown-menu").forEach(function(m) { m.remove(); });
  document.querySelectorAll("span, i, a, div").forEach(function(e) {
    if (e.innerText && e.innerText.trim() === "✏️") e.remove();
  });

  initEvents(); 
  initModalBackdropEvents();
  updateUndoRedoButtons(); 

  var client = getSupabaseClient();
  if (client) {
    client.auth.onAuthStateChange(function(event, session) {
      if (session && session.user) {
        currentUser = session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
      } else if (event === 'SIGNED_OUT' || (!session && !window.location.hash.includes('access_token'))) {
        showLoginModal(); saveAndRender();
      }
    });
    client.auth.getSession().then(function(res) {
      if (res.data && res.data.session) {
        currentUser = res.data.session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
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
  document.addEventListener("click", function(e) {
    if (e.target.classList.contains("modal-backdrop") || e.target.classList.contains("modal-overlay") || e.target.id === "inviteModal" || e.target.id === "sortModal" || e.target.id === "editModal" || e.target.id === "imageViewerModal" || e.target.id === "conflictModal") {
      e.target.classList.remove("active"); e.target.style.display = "none";
      if(e.target.id === "editModal") currentEditingCard = null;
    }
    if (e.target.closest(".close-btn") || e.target.closest(".modal-close") || e.target.innerText === "×" || e.target.innerText === "✖") {
      var modal = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (modal) { modal.classList.remove("active"); modal.style.display = "none"; if(modal.id === "editModal") currentEditingCard = null; }
    }
    if (e.target.innerText && e.target.innerText.includes("キャンセル")) {
      var m = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (m) { m.classList.remove("active"); m.style.display = "none"; }
    }
  });
}

function showLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.add("active"); lm.style.display = "flex"; } }
function hideLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.remove("active"); lm.style.display = "none"; } }

function initAuthEvents() { /* 認証初期化 */ }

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
      if (p.collaborators) {
        try { projectState.collaborators = typeof p.collaborators === 'string' ? JSON.parse(p.collaborators) : p.collaborators; } catch(e){}
      }
      if (p.custom_statuses) {
        try { projectState.customStatuses = typeof p.custom_statuses === 'string' ? JSON.parse(p.custom_statuses) : p.custom_statuses; } catch(e){}
      }
    }
    return client.from('cards').select('*').eq('project_id', projectState.id).then(function(cRes) {
      if (cRes.data && cRes.data.length > 0) {
        var localCards = projectState.cards || [];
        projectState.cards = cRes.data.map(function(c) {
          var existing = localCards.find(function(lc) { return lc.id === c.id; }) || {};
          
          var parsedFiles = c.files || [];
          var parsedLinks = c.links || [];
          var parsedChats = c.chats || [];
          if (typeof c.files === 'string') try { parsedFiles = JSON.parse(c.files); } catch(e){}
          if (typeof c.links === 'string') try { parsedLinks = JSON.parse(c.links); } catch(e){}
          if (typeof c.chats === 'string') try { parsedChats = JSON.parse(c.chats); } catch(e){}

          return {
            id: c.id, title: c.title || existing.title || "無題", page: c.page || existing.page || "枠外", 
            category: c.category || existing.category || "未設定", status: c.status || existing.status || "未設定",
            layoutType: c.layout_type || existing.layoutType || "normal", assignee: c.assignee || existing.assignee || "", 
            memo: c.memo || existing.memo || "", thumbnail: c.thumbnail_url || existing.thumbnail || "",
            files: parsedFiles, links: parsedLinks, chats: parsedChats
          };
        });
      }
    });
  }).catch(function(err){ console.warn("Cloud Fetch Warn:", err); });
}

function subscribeToCloudChanges() {
  var client = getSupabaseClient(); if (!client) return;
  client.removeAllChannels();
  client.channel('realtime_all_' + projectState.id).on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() { 
    fetchProjectAndCardsFromCloud().then(function() { 
      saveAndRender(); 
      if(currentEditingCard) {
        var updatedCard = projectState.cards.find(function(c) { return c.id === currentEditingCard.id; });
        if(updatedCard) {
          tempFilesList = updatedCard.files || [];
          tempLinksList = updatedCard.links || [];
          renderMemoImagePreviews();
        }
      }
    }); 
  }).subscribe();
}

function syncAllCardsToCloudWithDetails() {
  var client = getSupabaseClient(); if (!client) return Promise.resolve({ success: false });
  var uId = currentUser ? currentUser.id : "43845eac-f74e-a47b-a56c-e2c6547a8b37";

  return client.from('projects').upsert({ 
    id: projectState.id, user_id: uId, title: projectState.title, total_pages: projectState.totalPages, 
    binding: projectState.binding, bg_image: projectState.bgImage,
    collaborators: projectState.collaborators || [],
    custom_statuses: projectState.customStatuses || defaultCustomStatuses
  }).then(function(pRes) {
    if (pRes.error) console.warn("Project Sync Error:", pRes.error.message);
    if (!projectState.cards || projectState.cards.length === 0) return { success: true };
    var cardRecords = projectState.cards.map(function(c) { 
      return { 
        id: c.id, project_id: projectState.id, title: c.title || "無題", 
        page: String(c.page || "枠外"), status: c.status || "未設定",
        memo: c.memo || "", thumbnail_url: c.thumbnail || "",
        files: c.files || [],
        links: c.links || [],
        chats: c.chats || []
      }; 
    });
    return client.from('cards').upsert(cardRecords).then(function(cRes) {
      if (cRes.error) console.warn("Cards Sync Error:", cRes.error.message);
      return { success: true }; 
    }).catch(function(err){ console.warn("Cards Sync Exception:", err); });
  }).catch(function(err){ console.warn("Projects Sync Exception:", err); });
}

function syncProjectToCloud() { syncAllCardsToCloudWithDetails(); }
function syncCardToCloud(c) { syncAllCardsToCloudWithDetails(); }
function deleteCardFromCloud(id) { var client = getSupabaseClient(); if (client) client.from('cards').delete().eq('id', id).catch(function(){}); }

function processFileToFastThumbnail(file, maxPx, quality, cb) {
  if (!file) return cb("");
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var cv = document.createElement("canvas"); 
      var w = img.width, h = img.height;
      if (w > maxPx || h > maxPx) {
        if (w > h) { h = Math.round(h * maxPx / w); w = maxPx; }
        else { w = Math.round(w * maxPx / h); h = maxPx; }
      }
      cv.width = w; cv.height = h;
      var ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      cb(cv.toDataURL("image/jpeg", quality));
    };
    img.onerror = function() { cb(""); };
    img.src = e.target.result;
  };
  reader.onerror = function() { cb(""); };
  reader.readAsDataURL(file);
}

function uploadCompressedImageToSupabase(file, cardId) {
  return new Promise(function(resolve) { processFileToFastThumbnail(file, 800, 0.65, function(base64) { resolve(base64); }); });
}

function getStatusList() { return projectState.customStatuses || defaultCustomStatuses; }

function getStatusColor(statusName) {
  var list = getStatusList();
  var found = list.find(function(s) { return (typeof s === 'object') ? (s.name === statusName) : (s === statusName); });
  if (found && typeof found === 'object' && found.color) return found.color;
  return "#718096";
}

function populateStatusOptions(selVal) {
  var s = document.getElementById("editStatus"); if (!s) return;
  s.innerHTML = "";
  var list = getStatusList();
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  list.forEach(function(stObj) {
    var name = typeof stObj === 'object' ? stObj.name : stObj;
    var o = document.createElement("option"); o.value = name; o.innerText = d[name] || name;
    if (name === selVal) o.selected = true; s.appendChild(o);
  });

  var addOpt = document.createElement("option");
  addOpt.value = "__add_new_status__";
  addOpt.innerText = "+ 新規ステータス追加...";
  s.appendChild(addOpt);

  var currentColor = getStatusColor(selVal);
  s.style.backgroundColor = (selVal === "未設定") ? "#fff" : currentColor;
  s.style.color = (selVal === "未設定") ? "#2d3748" : "#fff";
  s.style.fontWeight = "bold";

  var existingPalette = document.getElementById("miniColorPalette");
  if(existingPalette) existingPalette.remove();

  var palette = document.createElement("div");
  palette.id = "miniColorPalette";
  palette.style.cssText = "display:flex; flex-wrap:wrap; width:220px; gap:6px; margin-top:8px;";
  
  var colors = ["#2ecc71", "#f1c40f", "#f39c12", "#ff6b81", "#a29bfe", "#54a0ff", "#48dbfb", "#8dc63f", "#e056fd", "#7f8c8d"];

  colors.forEach(function(c) {
    var dot = document.createElement("div");
    dot.style.cssText = "width:32px; height:24px; border-radius:4px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:bold; background-color:" + c + "; transition:transform 0.1s;";
    
    if (c === currentColor && selVal !== "未設定") {
      dot.innerHTML = "✓";
      dot.style.boxShadow = "0 0 0 2px #fff, 0 0 0 2px " + c;
    }
    
    dot.onclick = function(e) {
      e.stopPropagation();
      if(selVal === "未設定") return;
      
      var stList = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
      var st = stList.find(function(x) { return x.name === selVal; });
      if(st) { st.color = c; } 
      else { stList.push({ name: selVal, color: c }); }
      
      projectState.customStatuses = stList;
      syncProjectToCloud();
      populateStatusOptions(selVal); 
      saveAndRender(); 
      triggerAutoSaveCard();
    };
    dot.onmouseover = function() { dot.style.transform = "scale(1.1)"; };
    dot.onmouseout = function() { dot.style.transform = "scale(1)"; };
    palette.appendChild(dot);
  });
  
  s.parentNode.appendChild(palette);
}

function pushUndo() { undoStack.push(JSON.stringify(projectState)); redoStack = []; updateUndoRedoButtons(); }
function performUndo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(undoStack.pop());
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}
function performRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(redoStack.pop()));
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}

function updateUndoRedoButtons() {
  var allBtns = Array.from(document.querySelectorAll("button, .btn, span, a, div"));
  var uBtn = document.getElementById("undoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("戻る"); });
  var rBtn = document.getElementById("redoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("進む"); });
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (uBtn) {
    uBtn.id = "undoBtn"; uBtn.innerText = d.undo + " (" + undoStack.length + ")"; uBtn.onclick = performUndo;
    if (undoStack.length > 0) { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold; margin-right:8px;"; } 
    else { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default; margin-right:8px;"; }
  }
  if (rBtn) {
    rBtn.id = "redoBtn"; rBtn.innerText = d.redo + " (" + redoStack.length + ")"; rBtn.onclick = performRedo;
    if (redoStack.length > 0) { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold;"; } 
    else { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default;"; }
  }
}

function exportToPdf() { window.print(); }
function exportToJpg() {
  var grid = document.getElementById("daiwariGrid") || document.body;
  if (window.html2canvas) {
    html2canvas(grid).then(function(canvas) {
      var link = document.createElement('a');
      link.download = (projectState.title || 'PageLayout') + '.jpg';
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
    });
  } else { window.print(); }
}

function toggleDropdownPopover(targetBtn, menuType) {
  var existing = document.getElementById("activeDropdownPopover");
  if (existing) {
    var same = existing.dataset.type === menuType;
    existing.remove();
    if (same) return;
  }

  var rect = targetBtn.getBoundingClientRect();
  var menu = document.createElement("div");
  menu.id = "activeDropdownPopover";
  menu.dataset.type = menuType;
  menu.style.cssText = "position:fixed; top:" + (rect.bottom + 4) + "px; left:" + rect.left + "px; background:#fff; border:1px solid #cbd5e0; border-radius:8px; box-shadow:0 10px 25px rgba(0,0,0,0.15); z-index:10000; display:flex; flex-direction:column; min-width:160px; overflow:hidden; padding:4px 0;";

  var d = i18nDict[currentLang] || i18nDict.ja;
  var items = [
    { label: "📄 " + d.exportPdf, action: exportToPdf },
    { label: "🖼️ " + d.exportJpg, action: exportToJpg },
    { label: "💾 " + d.exportJson, action: exportProjectJson },
    { label: "📂 " + d.importJson, action: importProjectJson }
  ];

  items.forEach(function(it) {
    var row = document.createElement("div");
    row.style.cssText = "padding:10px 16px; font-size:13px; color:#2d3748; cursor:pointer; transition:background 0.1s;";
    row.innerText = it.label;
    row.onmouseover = function() { row.style.background = "#ebf8ff"; };
    row.onmouseout = function() { row.style.background = "#fff"; };
    row.onclick = function(e) {
      e.stopPropagation();
      menu.remove();
      it.action();
    };
    menu.appendChild(row);
  });

  document.body.appendChild(menu);
}

function exportProjectJson() {
  var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectState, null, 2));
  var downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", (projectState.title || "pagelayout") + ".json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function importProjectJson() {
  var fileInput = document.createElement("input");
  fileInput.type = "file"; fileInput.accept = ".json";
  fileInput.onchange = function(e) {
    if (e.target.files && e.target.files[0]) {
      var reader = new FileReader();
      reader.onload = function(evt) {
        try {
          var imported = JSON.parse(evt.target.result);
          if (imported && imported.id) {
            pushUndo();
            projectState = imported;
            syncProjectToCloud();
            saveAndRender();
            alert("JSONファイルからプロジェクトを復元しました！");
          }
        } catch(err) { alert("JSONファイルの読み込みに失敗しました。"); }
      };
      reader.readAsText(e.target.files[0]);
    }
  };
  fileInput.click();
}

function renameCurrentProject() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var newTitle = prompt(d.renameProjectPrompt || "プロジェクト名を変更:", projectState.title || "新冊子企画");
  if (newTitle && newTitle.trim()) {
    pushUndo();
    projectState.title = newTitle.trim();
    syncProjectToCloud();
    saveAndRender();
  }
}

// 🌟 メンバー招待送信 & 共同編集メンバー自動追加
function sendInviteEmail(email, message) {
  if (!email || !email.includes("@")) return alert("有効なメールアドレスを入力してください。");

  var projSelectEl = document.querySelector('#projectSelect option:checked');
  var currentProjectName = (projSelectEl ? projSelectEl.text : null) || projectState.title || 'new test';

  var im = document.getElementById("inviteModal");
  if (im) { im.style.display = "none"; im.classList.remove("active"); }

  invokeSendEmailFunction({
    to_email: email,
    type: 'invite',
    project_name: currentProjectName,
    html: message ? ("<p>" + message + "</p>") : undefined
  }).then(function(res) {
    if (res && res.error) {
      console.error('招待メール送信エラー:', res.error);
      alert('招待メール送信エラー: ' + (res.error.message || res.error));
    } else {
      alert('招待メールを送信しました！');

      pushUndo();
      if (!projectState.collaborators) {
        projectState.collaborators = [];
      }
      var existingIndex = projectState.collaborators.findIndex(function(c) { return c.email === email; });
      if (existingIndex === -1) {
        var defaultName = email.split('@')[0];
        projectState.collaborators.push({
          email: email,
          name: defaultName
        });
        syncProjectToCloud();
        saveAndRender();
      }
    }
  });
}

// 🌟 共同編集メンバー一覧の表示・名前変更・削除機能
function renderCollaborators() {
  var memberListContainer = document.getElementById("memberList");
  if (!memberListContainer) return;
  memberListContainer.innerHTML = "";

  var collabs = projectState.collaborators || [];
  if (collabs.length === 0) {
    collabs = [{ email: "owner@co.com", name: "あなた (作成者)" }];
    projectState.collaborators = collabs;
  }

  collabs.forEach(function(member, index) {
    var tag = document.createElement("div");
    tag.className = "member-tag";
    tag.style.cssText = "background:#e6f7ff; color:#0079bf; font-weight:bold; font-size:12px; padding:4px 10px; border-radius:12px; border:1px solid #bae7ff; display:inline-flex; align-items:center; gap:6px; cursor:pointer; margin-right:6px; margin-bottom:6px;";
    
    var nameSpan = document.createElement("span");
    nameSpan.innerText = "👤 " + (member.name || member.email);
    nameSpan.title = "クリックして名前を変更";
    nameSpan.onclick = function() {
      var newName = prompt("メンバーの名前を変更:", member.name || member.email);
      if (newName && newName.trim() !== "") {
        pushUndo();
        member.name = newName.trim();
        syncProjectToCloud();
        saveAndRender();
      }
    };

    var removeBtn = document.createElement("button");
    removeBtn.className = "remove-member-btn";
    removeBtn.innerText = "×";
    removeBtn.title = "メンバーを削除";
    removeBtn.style.cssText = "color:#ff4757; border:none; background:none; font-weight:bold; cursor:pointer; font-size:12px; margin-left:4px;";
    removeBtn.onclick = function(e) {
      e.stopPropagation();
      if (confirm("「" + (member.name || member.email) + "」を共同編集メンバーから削除しますか？")) {
        pushUndo();
        projectState.collaborators.splice(index, 1);
        syncProjectToCloud();
        saveAndRender();
      }
    };

    tag.appendChild(nameSpan);
    tag.appendChild(removeBtn);
    memberListContainer.appendChild(tag);
  });
}

function initEvents() {
  var langSel = document.getElementById("langSelect");
  if (langSel) langSel.addEventListener("change", function(e) { applyLanguage(e.target.value); });

  var ps = document.getElementById("projectSelect");
  if (ps) {
    ps.addEventListener("change", function(e) {
      if (e.target.value === "__add_new_project__") {
        var d = i18nDict[currentLang] || i18nDict.ja;
        var pTitle = prompt(d.newProjectPrompt || "新プロジェクト名を入力してください:", d.newProjectDefault || "新冊子企画");
        if (pTitle && pTitle.trim() !== "") {
          var newProj = { id: "proj_" + Date.now(), title: pTitle.trim(), totalPages: 20, binding: "right", bgImage: "", collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: defaultCustomStatuses.slice(), cards: [] };
          allProjectsStore.projects.push(newProj); allProjectsStore.currentProjectId = newProj.id; projectState = newProj; syncProjectToCloud(); saveAndRender();
        } else { ps.value = allProjectsStore.currentProjectId; }
      } else {
        allProjectsStore.currentProjectId = e.target.value; projectState = allProjectsStore.projects.find(function(p) { return p.id === e.target.value; }) || allProjectsStore.projects[0];
        fetchProjectAndCardsFromCloud(); saveAndRender();
      }
    });
  }

  var bindSel = document.getElementById("bindingSelect");
  if (bindSel) {
    var d = i18nDict[currentLang] || i18nDict.ja;
    if(bindSel.options && bindSel.options.length >= 2) {
      bindSel.options[0].text = d.rightBinding;
      bindSel.options[1].text = d.leftBinding;
    }
    bindSel.addEventListener("change", function(e) { pushUndo(); projectState.binding = e.target.value; syncProjectToCloud(); saveAndRender(); });
  }

  var pageSel = document.getElementById("pageSelect");
  if (pageSel) pageSel.addEventListener("change", function(e) {
    if (e.target.value === "__custom__") {
      var val = parseInt(prompt("総ページ数を入力してください (例: 120)", projectState.totalPages), 10);
      if (!isNaN(val) && val > 0) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); } else { e.target.value = projectState.totalPages; }
    } else {
      var val = parseInt(e.target.value, 10);
      if (!isNaN(val)) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); }
    }
  });

  document.addEventListener("click", function(e) {
    var target = e.target;
    var elem = target.closest("button, .btn, div, span, a");
    var txt = elem ? (elem.innerText || "").trim() : "";
    var elemId = elem ? elem.id : "";

    if (target.id === "projectTitle" || target.classList.contains("edit-project-title")) {
      renameCurrentProject();
      return;
    }

    if (txt.includes("順序変更") || elemId === "openSortModalBtn" || elemId === "sortModalBtn") {
      e.preventDefault(); e.stopPropagation();
      createAndShowSortModal();
      return;
    }

    if (txt.includes("書き出し") || txt.includes("保存 ▾") || txt.includes("Export")) {
      e.preventDefault(); e.stopPropagation();
      toggleDropdownPopover(elem, "export");
      return;
    }

    if (elemId === "sendInviteSubmitBtn" || txt.includes("招待メール送信") || txt.includes("Send Invite")) {
      e.preventDefault(); e.stopPropagation();
      var im = document.getElementById("inviteModal");
      if (im) {
        var emailInput = im.querySelector("input[type='email']") || im.querySelector("#inviteEmailInput");
        var msgInput = im.querySelector("textarea") || im.querySelector("#inviteMsgInput");
        sendInviteEmail(emailInput ? emailInput.value : "", msgInput ? msgInput.value : "");
      }
      return;
    }

    if (!target.closest("#activeDropdownPopover")) {
      var pop = document.getElementById("activeDropdownPopover");
      if(pop) pop.remove();
    }
  });

  document.addEventListener("click", function(e) {
    if(e.target.innerText && (e.target.innerText.includes("メンバー招待") || e.target.innerText.includes("Invite"))) {
      var im = document.getElementById("inviteModal");
      if (!im) {
        im = document.createElement("div"); im.id = "inviteModal"; im.className = "modal-overlay";
        im.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
        im.innerHTML = '<div style="background:#fff;padding:24px;border-radius:8px;width:350px;">' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:16px;"><b>✉️ 共同編集メンバー招待</b><span class="close-btn" style="cursor:pointer;font-size:20px;">✖</span></div>' +
          '<input type="email" id="inviteEmailInput" placeholder="メールアドレス" style="width:100%;padding:8px;margin-bottom:12px;box-sizing:border-box;">' +
          '<textarea id="inviteMsgInput" placeholder="台割の共同編集をお願いします！" style="width:100%;height:60px;padding:8px;margin-bottom:12px;box-sizing:border-box;border:1px solid #ccc;border-radius:4px;"></textarea>' +
          '<button id="sendInviteSubmitBtn" style="width:100%;padding:10px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;">招待メール送信</button>' +
        '</div>';
        document.body.appendChild(im);
      }
      im.classList.add("active"); im.style.display = "flex";
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
    }
    if(e.target.innerText && (e.target.innerText.includes("背景変更") || e.target.innerText.includes("Change BG"))) {
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
      var fileInput = document.createElement("input");
      fileInput.type = "file"; fileInput.accept = "image/*";
      fileInput.onchange = function(evt) {
        if(evt.target.files && evt.target.files.length > 0) {
          uploadCompressedImageToSupabase(evt.target.files[0], "bg_" + Date.now()).then(function(url) { projectState.bgImage = url; syncProjectToCloud(); saveAndRender(); });
        }
      };
      fileInput.click();
    }
  });

  var addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", function() {
      var d = i18nDict[currentLang] || i18nDict.ja;
      var t = prompt(d.addCardPrompt || "カード名を入力してください:", d.addCardDefault || "新規カード");
      if (t) { pushUndo(); var nc = { id: "c_" + Date.now(), title: t, page: "枠外", category: "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] }; projectState.cards.push(nc); syncCardToCloud(nc); saveAndRender(); }
    });
  }

  var editSt = document.getElementById("editStatus");
  if (editSt) {
    editSt.addEventListener("change", function(e) { 
      if (e.target.value === "__add_new_status__") {
        var newName = prompt("新しいステータス名を入力してください:");
        if (newName && newName.trim()) {
           var list = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
           list.push({ name: newName.trim(), color: "#3498db" });
           projectState.customStatuses = list; 
           syncProjectToCloud(); 
           populateStatusOptions(newName.trim());
           if(currentEditingCard) { currentEditingCard.status = newName.trim(); triggerAutoSaveCard(); }
        } else { populateStatusOptions(currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定"); }
      } else {
        triggerAutoSaveCard(); 
        populateStatusOptions(e.target.value); 
      }
    });
  }

  ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener("input", triggerAutoSaveCard); el.addEventListener("change", triggerAutoSaveCard); }
  });

  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) {
    sendBtn.addEventListener("click", function() {
      if (!currentEditingCard) return;
      var u = document.getElementById("chatUserInput").value.trim() || "担当者";
      var m = document.getElementById("chatMsgInput").value.trim();
      if (!m) return;
      var d = new Date(); var timeStr = (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + String(d.getMinutes()).padStart(2, '0');
      
      tempChatsList.push({ user: u, msg: m, time: timeStr });
      document.getElementById("chatMsgInput").value = ""; 
      renderChatThread(); triggerAutoSaveCard();

      invokeSendEmailFunction({
        type: 'update',
        project_name: projectState.title || "新冊子企画",
        title: currentEditingCard.title || "無題",
        recipient: currentUser ? currentUser.email : undefined,
        html: "<p><strong>" + u + "</strong> さんよりコメントが追加されました:</p><blockquote style=\"background:#f4f5f7;padding:8px 12px;border-left:4px solid #0066cc;\">" + m + "</blockquote>"
      });
    });
  }

  var mClose = document.getElementById("modalCloseBtn");
  if (mClose) mClose.addEventListener("click", closeModal);
  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.addEventListener("click", deleteModalCard);
}

function getAllProjectPageSlots() {
  var pages = [];
  pages.push("H1");
  var honbun = projectState.totalPages - 2;
  for (var i = 1; i <= honbun; i++) {
    pages.push(String(i));
  }
  pages.push("H4");
  return pages;
}

function createAndShowSortModal() {
  var sm = document.getElementById("sortModal");
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (!sm) {
    sm = document.createElement("div"); sm.id = "sortModal"; sm.className = "modal-overlay";
    document.body.appendChild(sm);
  }

  sm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
  
  sm.innerHTML = 
    '<div style="background:#fff;padding:24px;border-radius:8px;width:420px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
        '<h3 id="sortTitle" style="margin:0;font-size:16px;">' + d.sortModalTitle + '</h3>' +
        '<button class="close-btn" style="border:none;background:none;font-size:24px;cursor:pointer;color:#a0aec0;">&times;</button>' +
      '</div>' +
      '<p id="sortDesc" style="font-size:12px;color:#718096;margin-top:0;">' + d.sortModalDesc + '</p>' +
      '<div id="sortItemsContainer" style="flex:1;overflow-y:auto;border:1px solid #e2e8f0;border-radius:6px;padding:8px;background:#f7fafc;display:flex;flex-direction:column;"></div>' +
      '<div style="margin-top:16px;text-align:right;">' +
        '<button id="saveSortBtn" style="padding:10px 20px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;">' + d.sortSaveBtn + '</button>' +
      '</div>' +
    '</div>';

  sm.querySelector(".close-btn").onclick = function() { sm.style.display = "none"; sm.classList.remove("active"); };
  sm.querySelector("#saveSortBtn").onclick = function() { saveSortedOrder(); sm.style.display = "none"; sm.classList.remove("active"); };

  sm.style.display = "flex";
  sm.classList.add("active");
  renderSortItems();
}

function renderSortItems() {
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  
  var slots = getAllProjectPageSlots();
  var itemsList = [];

  slots.forEach(function(pageVal) {
    var cardsOnPage = (projectState.cards || []).filter(function(c) { return String(c.page) === pageVal; });
    if (cardsOnPage.length > 0) {
      cardsOnPage.forEach(function(c) { itemsList.push({ pageVal: pageVal, card: c, isBlank: false }); });
    } else {
      itemsList.push({ pageVal: pageVal, card: null, isBlank: true });
    }
  });

  tempSortItemsList = itemsList;
  renderSortItemsWithArray(tempSortItemsList);
}

function renderSortItemsWithArray(arr) {
  tempSortItemsList = arr;
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;

  arr.forEach(function(itemData, index) {
    var item = document.createElement("div");
    item.draggable = true;
    item.style.cssText = "padding:10px;margin-bottom:6px;background:#fff;border:1px solid #cbd5e0;border-radius:6px;cursor:grab;display:flex;align-items:center;gap:12px;box-shadow:0 1px 2px rgba(0,0,0,0.05);";
    
    var pageLabel = itemData.pageVal === "H1" ? (d.frontCover + "(H1)") : (itemData.pageVal === "H4" ? (d.backCover + "(H4)") : (itemData.pageVal + "P"));

    if (!itemData.isBlank && itemData.card) {
      var thumb = itemData.card.thumbnail ? ('<img src="' + itemData.card.thumbnail + '" style="width:36px;height:36px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;">') : '<div style="width:36px;height:36px;background:#edf2f7;border-radius:4px;border:1px solid #e2e8f0;"></div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + thumb + '<div style="flex:1;font-size:13px;font-weight:500;">' + (itemData.card.title || "無題") + ' <span style="color:#3182ce;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    } else {
      var emptyThumb = '<div style="width:36px;height:36px;background:#f7fafc;border:1px dashed #cbd5e0;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#a0aec0;font-size:10px;">白紙</div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + emptyThumb + '<div style="flex:1;font-size:13px;color:#a0aec0;">' + (d.emptyPageTitle || "(空白ページ)") + ' <span style="color:#718096;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    }

    item.ondragstart = function(e) { draggedSortIndex = index; item.style.opacity = "0.4"; };
    item.ondragover = function(e) { e.preventDefault(); item.style.borderTop = "3px solid #3182ce"; };
    item.ondragleave = function(e) { item.style.borderTop = "1px solid #cbd5e0"; };
    item.ondrop = function(e) {
      e.preventDefault(); item.style.borderTop = "1px solid #cbd5e0";
      if (draggedSortIndex !== null && draggedSortIndex !== index) {
        var draggedItem = tempSortItemsList.splice(draggedSortIndex, 1)[0];
        tempSortItemsList.splice(index, 0, draggedItem);
        renderSortItemsWithArray(tempSortItemsList);
      }
    };
    item.ondragend = function() { item.style.opacity = "1"; };
    container.appendChild(item);
  });
}

function saveSortedOrder() {
  pushUndo();
  var slots = getAllProjectPageSlots();
  tempSortItemsList.forEach(function(itemData, idx) {
    var assignedPage = slots[idx] || slots[slots.length - 1];
    if (!itemData.isBlank && itemData.card) {
      var targetCard = projectState.cards.find(function(pc) { return pc.id === itemData.card.id; });
      if (targetCard) targetCard.page = assignedPage;
    }
  });
  syncProjectToCloud(); saveAndRender();
}

function showConflictModal(draggedCardIds, targetPageNum, isNewFile) {
  var cm = document.getElementById("conflictModal");
  var d = i18nDict[currentLang] || i18nDict.ja;

  if (!cm) {
    cm = document.createElement("div"); cm.id = "conflictModal"; cm.className = "modal-overlay";
    cm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;";
    cm.innerHTML = 
      '<div style="background:#fff;padding:24px;border-radius:8px;width:380px;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
        '<h3 style="margin-top:0;font-size:16px;">' + d.conflictTitle + '</h3>' +
        '<p style="font-size:13px;color:#4a5568;">' + d.conflictMsg + '</p>' +
        '<div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;">' +
          '<button id="conflictShiftBtn" style="padding:10px;background:#3182ce;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.shiftOpt + '</button>' +
          '<button id="conflictSwapBtn" style="padding:10px;background:#2b6cb0;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.swapOpt + '</button>' +
          '<button id="conflictStackBtn" style="padding:10px;background:#4a5568;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.stackOpt + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(cm);
  }

  cm.style.display = "flex"; cm.classList.add("active");

  cm.querySelector("#conflictShiftBtn").onclick = function() { executeConflictResolution("shift", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictSwapBtn").onclick = function() { executeConflictResolution("swap", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictStackBtn").onclick = function() { executeConflictResolution("stack", draggedCardIds, targetPageNum); cm.style.display = "none"; };
}

function executeConflictResolution(mode, draggedCardIds, targetPageNum) {
  pushUndo();
  var targetP = parseInt(targetPageNum, 10);
  var cards = projectState.cards || [];

  if (mode === "stack") {
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "swap") {
    var existingCard = cards.find(function(x) { return String(x.page) === String(targetPageNum) && !draggedCardIds.includes(x.id); });
    var firstDragged = cards.find(function(x) { return x.id === draggedCardIds[0]; });
    var sourcePage = firstDragged ? firstDragged.page : "枠外";
    if (existingCard) existingCard.page = sourcePage;
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "shift") {
    if (!isNaN(targetP)) {
      cards.forEach(function(c) {
        var pNum = parseInt(c.page, 10);
        if (!isNaN(pNum) && pNum >= targetP && !draggedCardIds.includes(c.id)) { c.page = String(pNum + 1); }
      });
    }
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  }

  syncProjectToCloud(); saveAndRender();
}

function triggerAutoSaveCard() {
  if (!currentEditingCard) return;
  saveModalCardDataToMemory(); syncCardToCloud(currentEditingCard); saveToLocalStorage(); renderGrid();

  var saveBtn = document.getElementById("saveCardBtn") || document.querySelector("button.save-btn");
  if (saveBtn) {
    saveBtn.className = ""; 
    saveBtn.style.cssText = "background:transparent !important; border:none !important; color:#718096 !important; font-size:13px !important; box-shadow:none !important; cursor:default; pointer-events:none; padding:0; display:block; width:100%; text-align:right;";
    saveBtn.innerText = (currentLang === "en") ? "Saving..." : "自動保存中...";
    setTimeout(function() { saveBtn.innerText = (currentLang === "en") ? "✓ Saved" : "✓ 保存完了"; }, 800);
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
  
  translateModal(); renderProjectDropdown(); renderPageSelectOptions(); renderGrid(); updateUndoRedoButtons();
}

function translateModal() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var editM = document.getElementById("editModal");
  if (!editM) return;

  var labels = editM.querySelectorAll("label, div, span, b, h3");
  labels.forEach(function(l) {
     var t = l.innerText.trim();
     if (t === "タイトル・ファイル名" || t === "Title / Filename") l.innerText = d.cardTitle;
     if (t === "カテゴリ / エリア" || t === "Category") l.innerText = d.category;
     if (t === "ステータス (進行状況)" || t === "Status") l.innerText = d.status;
     if (t === "配置スタイル (重ね/見開き)" || t === "Layout Style") l.innerText = d.layoutStyle;
     if (t === "担当者" || t === "Assignee") l.innerText = d.assignee;
     if (t === "詳細メモ・指示事項" || t === "Memo / Instructions") l.innerText = d.memo;
     if (t === "チャット・コメントスレッド" || t === "Chat / Comments") l.innerText = d.chat;
     if (t === "カードの詳細編集" || t === "Card Details") l.innerText = d.editModalTitle;
  });

  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.innerText = d.deleteCard;
  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) sendBtn.innerText = d.send;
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

function renderPageSelectOptions() {
  var ps = document.getElementById("pageSelect"); if (!ps) return;
  var currentVal = projectState.totalPages || 20;
  ps.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  [16, 20].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P"; if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [24, 28, 32, 36, 40, 48].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planStandard || "(スタンダード)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [52, 60, 64, 100].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planPremium || "(プレミアム)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  
  if (![16,20,24,28,32,36,40,48,52,60,64,100].includes(currentVal)) { var opt = document.createElement("option"); opt.value = currentVal; opt.innerText = currentVal + " P"; opt.selected = true; ps.appendChild(opt); }
  var customOpt = document.createElement("option"); customOpt.value = "__custom__"; customOpt.innerText = d.addCustomPage || "+ カスタムページ数を指定..."; ps.appendChild(customOpt);
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); updateUndoRedoButtons(); }

function renderGrid() {
  renderProjectDropdown(); renderPageSelectOptions(); renderCollaborators();
  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  if (!grid) return;
  grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";
  
  var titleEl = document.getElementById("projectTitle");
  if (titleEl) {
    titleEl.innerText = projectState.title || "新冊子企画";
    titleEl.style.cursor = "pointer";
  }

  var logoEl = document.querySelector(".app-logo, .logo");
  if (logoEl) { logoEl.innerHTML = "<b style='font-size:18px;'>PageLayout</b>"; }

  if (projectState.bgImage) {
    document.body.style.backgroundImage = "url('" + projectState.bgImage + "')";
    document.body.style.backgroundSize = "cover"; document.body.style.backgroundPosition = "center";
  } else { document.body.style.backgroundImage = "none"; }

  var isRight = projectState.binding === "right";
  var honbun = projectState.totalPages - 2;
  var d = i18nDict[currentLang] || i18nDict.ja;
  var pairsData = [];
  
  if (isRight) {
    grid.style.direction = "rtl";
    pairsData.push({ labelL: d.backCover+"(H4)", labelR: d.frontCover+"(H1)", pageL: "H4", pageR: "H1", title: d.coverLabel || "表紙・裏表紙" });
    for (var i = 1; i <= honbun; i += 2) { 
      pairsData.push({ labelL: (i + 1) + " P", labelR: i + " P", pageL: String(i + 1), pageR: String(i), title: i + " - " + (i + 1) + " P" }); 
    }
  } else {
    grid.style.direction = "ltr";
    pairsData.push({ labelL: d.frontCover+"(H1)", labelR: d.backCover+"(H4)", pageL: "H1", pageR: "H4", title: d.coverLabel || "表紙・裏表紙" });
    for (var j = 1; j <= honbun; j += 2) { 
      pairsData.push({ labelL: j + " P", labelR: (j + 1) + " P", pageL: String(j), pageR: String(j + 1), title: j + " - " + (j + 1) + " P" }); 
    }
  }

  pairsData.forEach(function(p) { createPairContainer(grid, p.labelL, p.labelR, p.pageL, p.pageR, p.title); });
  if (wg) { setupDropZone(wg, "枠外"); projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); }); }
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  var container = document.createElement("div"); container.className = "pair-container";
  container.style.direction = "ltr"; 
  var header = document.createElement("div"); header.className = "pair-header"; header.innerText = pairTitle;
  var body = document.createElement("div"); body.className = "pair-body";
  body.appendChild(createPageBox(pageValL, labelL, false)); body.appendChild(createPageBox(pageValR, labelR, false));
  container.appendChild(header); container.appendChild(body); targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText, hasSpread) {
  var box = document.createElement("div"); box.className = "page-box"; box.innerHTML = '<div class="page-label">' + labelText + '</div>';
  setupDropZone(box, pageNum); projectState.cards.filter(function(c) { return c.page === pageNum; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
  return box;
}

function createCardElement(card) {
  var el = document.createElement("div"); el.className = "layout-card"; el.draggable = true; el.id = card.id;
  var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img" alt="サムネイル">') : "";
  var statusColor = getStatusColor(card.status);
  var d = i18nDict[currentLang] || i18nDict.ja;
  var dispStatus = d[card.status] || card.status;
  
  var statusHtml = card.status ? ('<span class="card-badge card-badge-status" style="background-color:' + statusColor + '; color:#fff;">' + dispStatus + '</span>') : "";
  el.innerHTML = imgHtml + '<div class="card-badges-row">' + statusHtml + '</div><div class="card-title">' + card.title + '</div>';
  
  el.addEventListener("dragstart", function(e) { selectedCardIds.clear(); selectedCardIds.add(card.id); e.dataTransfer.setData("text/plain", JSON.stringify(Array.from(selectedCardIds))); });
  el.addEventListener("click", function() { openModal(card); });
  return el;
}

function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);
  element.addEventListener("dragover", function(e) { e.preventDefault(); e.stopPropagation(); });
  element.addEventListener("drop", function(e) {
    e.preventDefault(); e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      var file = e.dataTransfer.files[0]; pushUndo();
      var isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
      var newCardId = "c_" + Date.now();
      var nc = { id: newCardId, title: file.name.replace(/\.[^/.]+$/, ""), page: pageNum, category: isPdf ? "PDF" : "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] };
      
      var existingCards = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum); });
      projectState.cards.push(nc); saveAndRender();

      uploadCompressedImageToSupabase(file, newCardId).then(function(url) {
        nc.thumbnail = url;
        if (existingCards.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
          showConflictModal([newCardId], pageNum, true);
        } else { syncCardToCloud(nc); saveAndRender(); }
      });
      return;
    }

    var rawData = e.dataTransfer.getData("text/plain"); var draggedIds = [];
    try { draggedIds = JSON.parse(rawData); } catch (err) { if (rawData) draggedIds = [rawData]; }
    if (!draggedIds.length) return;
    
    var existingCardsOnTarget = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum) && !draggedIds.includes(c.id); });

    if (existingCardsOnTarget.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
      showConflictModal(draggedIds, pageNum, false);
    } else {
      pushUndo(); var targetP = parseInt(pageNum, 10);
      draggedIds.forEach(function(id, idx) {
        var card = projectState.cards.find(function(c) { return c.id === id; });
        if (card) { if (!isNaN(targetP)) card.page = String(targetP + idx); else card.page = pageNum; syncCardToCloud(card); }
      });
      selectedCardIds.clear(); saveAndRender();
    }
  });
}

function openModal(card) {
  currentEditingCard = card; tempThumbnailBase64 = card.thumbnail || ""; tempChatsList = card.chats ? card.chats.slice() : [];
  tempLinksList = card.links ? card.links.slice() : []; tempFilesList = card.files ? card.files.slice() : [];

  var tEl = document.getElementById("editTitle"); if (tEl) tEl.value = card.title || ""; 
  var cEl = document.getElementById("editCategory"); if (cEl) cEl.value = card.category || "";
  var aEl = document.getElementById("editAssignee"); if (aEl) aEl.value = card.assignee || ""; 
  var mEl = document.getElementById("editMemo"); if (mEl) mEl.value = card.memo || ""; 
  
  if (cEl && cEl.closest(".form-group, div")) cEl.closest(".form-group, div").style.display = "none";
  if (aEl && aEl.closest(".form-group, div")) aEl.closest(".form-group, div").style.display = "none";
  
  if (mEl) {
    var memoBox = mEl.parentElement;
    var previewContainer = document.getElementById("memoImagePreviews");
    if (!previewContainer) {
      previewContainer = document.createElement("div"); previewContainer.id = "memoImagePreviews";
      previewContainer.style.cssText = "display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;";
      memoBox.insertBefore(previewContainer, mEl);
    }
    renderMemoImagePreviews();

    mEl.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "#ebf8ff"; };
    mEl.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = ""; };
    mEl.ondrop = function(e) {
      e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "";
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        Array.from(e.dataTransfer.files).forEach(function(file) {
          if (file.type.startsWith("image/")) {
            uploadCompressedImageToSupabase(file, "file_" + Date.now()).then(function(url) {
              tempFilesList.push(url); card.files = tempFilesList;
              renderMemoImagePreviews(); triggerAutoSaveCard();
            });
          }
        });
      }
    };
  }

  setupLinkAddLogic(card); setupModalImageDropZone(card); setupModalPageNavigation(card);
  var chatUser = document.getElementById("chatUserInput");
  if (chatUser && currentUser) { chatUser.value = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0]; }
  
  populateStatusOptions(card.status || "未設定"); renderChatThread();
  var editM = document.getElementById("editModal"); if (editM) editM.classList.add("active");
  
  document.querySelectorAll("#editModal button").forEach(function(b) {
    if (b.innerText && (b.innerText.includes("保存する") || b.innerText.includes("Save"))) { b.style.display = "none"; }
  });
}

function showLargeImageModal(imageUrl) {
  var viewer = document.getElementById("imageViewerModal");
  if (!viewer) {
    viewer = document.createElement("div"); viewer.id = "imageViewerModal"; viewer.className = "modal-overlay";
    viewer.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:10000; display:flex; align-items:center; justify-content:center; cursor:zoom-out;";
    viewer.innerHTML = '<div style="position:relative; max-width:90%; max-height:90%;"><img id="largeImageElement" style="max-width:100%; max-height:85vh; object-fit:contain; border-radius:6px; box-shadow:0 4px 20px rgba(0,0,0,0.5);"><span class="close-btn" style="position:absolute; top:-30px; right:-10px; color:#fff; font-size:30px; cursor:pointer;">&times;</span></div>';
    document.body.appendChild(viewer);
  }
  document.getElementById("largeImageElement").src = imageUrl;
  viewer.style.display = "flex"; viewer.classList.add("active");
}

function renderMemoImagePreviews() {
  var container = document.getElementById("memoImagePreviews"); if (!container) return;
  container.innerHTML = "";
  tempFilesList.forEach(function(url, idx) {
    if(!url) return;
    var wrapper = document.createElement("div");
    wrapper.style.cssText = "position:relative; display:inline-block; cursor:pointer;";
    var img = document.createElement("img");
    img.src = url; img.style.cssText = "width:60px; height:60px; object-fit:cover; border-radius:4px; border:1px solid #cbd5e0; transition:transform 0.1s;";
    img.title = "クリックして拡大"; img.onclick = function(e) { e.stopPropagation(); showLargeImageModal(url); };
    
    var delBtn = document.createElement("span"); delBtn.innerText = "×";
    delBtn.style.cssText = "position:absolute; top:-6px; right:-6px; background:#e74c3c; color:#fff; border-radius:50%; width:16px; height:16px; font-size:10px; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:2;";
    delBtn.onclick = function(e) {
      e.stopPropagation(); tempFilesList.splice(idx, 1);
      if(currentEditingCard) currentEditingCard.files = tempFilesList;
      renderMemoImagePreviews(); triggerAutoSaveCard();
    };
    wrapper.appendChild(img); wrapper.appendChild(delBtn); container.appendChild(wrapper);
  });
}

function setupLinkAddLogic(card) {
  var inputs = Array.from(document.querySelectorAll("#editModal input"));
  var linkNameInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("リンク名"); });
  var linkUrlInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("URL"); });
  var addBtn = Array.from(document.querySelectorAll("#editModal button, #editModal .btn")).find(function(b) { return b.innerText && (b.innerText.includes("追加") || b.innerText.includes("Add")); });

  var listContainer = document.getElementById("linksListContainer");
  if (!listContainer && linkUrlInput) {
    listContainer = document.createElement("div"); listContainer.id = "linksListContainer";
    listContainer.style.cssText = "margin-top:8px; display:flex; flex-direction:column; gap:4px;";
    linkUrlInput.closest(".form-group, div").appendChild(listContainer);
  }

  var renderLinks = function() {
    if (!listContainer) return;
    listContainer.innerHTML = "";
    tempLinksList.forEach(function(l, idx) {
      var item = document.createElement("div");
      item.style.cssText = "display:flex; align-items:center; justify-content:space-between; background:#edf2f7; padding:4px 8px; border-radius:4px; font-size:12px;";
      item.innerHTML = '<a href="' + l.url + '" target="_blank" style="color:#3182ce; text-decoration:underline;">🔗 ' + (l.title || l.url) + '</a><span style="color:#e74c3c; cursor:pointer; font-weight:bold; margin-left:8px;">×</span>';
      item.querySelector("span").onclick = function() { tempLinksList.splice(idx, 1); card.links = tempLinksList; renderLinks(); triggerAutoSaveCard(); };
      listContainer.appendChild(item);
    });
  };

  if (addBtn) {
    addBtn.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var title = linkNameInput ? linkNameInput.value.trim() : ""; var url = linkUrlInput ? linkUrlInput.value.trim() : "";
      if (!url) return; if (!url.startsWith("http")) url = "https://" + url;
      tempLinksList.push({ title: title || url, url: url }); card.links = tempLinksList;
      if (linkNameInput) linkNameInput.value = ""; if (linkUrlInput) linkUrlInput.value = "";
      renderLinks(); triggerAutoSaveCard();
    };
  }
  renderLinks();
}

function renderModalPreviewImage(card) {
  var previewContainer = document.getElementById("thumbPreviewContainer"); if (!previewContainer) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (card && card.thumbnail) { previewContainer.innerHTML = '<img src="' + card.thumbnail + '" style="width:100%; height:100%; object-fit:contain; border-radius:4px; cursor:pointer;" alt="プレビュー" title="クリックして拡大">'; } 
  else { previewContainer.innerHTML = '<span class="thumb-placeholder">' + (d.dropPlaceholder || "画像・PDFをドラッグ＆ドロップ") + '</span>'; }
}

function setupModalImageDropZone(card) {
  var dropzone = document.getElementById("thumbDropzone"); var fileInput = document.getElementById("thumbFileInput");
  if (!dropzone) return;
  renderModalPreviewImage(card);
  dropzone.onclick = function(e) { 
    if(e.target.id === 'removeThumbBtn') return; 
    if(card && card.thumbnail && e.target.tagName === 'IMG') { showLargeImageModal(card.thumbnail); return; }
    if (fileInput) fileInput.click(); 
  };
  if (fileInput) { fileInput.onchange = function(e) { if (e.target.files && e.target.files.length > 0) handleModalFileUpload(e.target.files[0], card); }; }
  dropzone.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "#ebf8ff"; };
  dropzone.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; };
  dropzone.ondrop = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; if (e.dataTransfer.files && e.dataTransfer.files.length > 0) handleModalFileUpload(e.dataTransfer.files[0], card); };
}

function handleModalFileUpload(file, card) {
  uploadCompressedImageToSupabase(file, card.id).then(function(base64Url) { card.thumbnail = base64Url; setupModalImageDropZone(card); triggerAutoSaveCard(); });
}

function getPageSortValue(pageStr) {
  if (!pageStr) return 9999;
  var p = String(pageStr).toUpperCase();
  if (p === "H1" || p === "表紙") return -2; if (p === "H2" || p === "表紙裏") return -1;
  if (p === "H3" || p === "裏表紙裏") return 9997; if (p === "H4" || p === "裏表紙") return 9998;
  if (p === "枠外") return 10000; if (p === "中止") return 10001;
  var num = parseInt(p, 10); return isNaN(num) ? 9999 : num;
}

function setupModalPageNavigation(currentCard) {
  var prevBtn = document.getElementById("prevPageBtn") || document.querySelector(".left-arrow"); 
  var nextBtn = document.getElementById("nextPageBtn") || document.querySelector(".right-arrow");
  var allCards = projectState.cards || [];
  var sortedCards = allCards.slice().sort(function(a, b) { return getPageSortValue(a.page) - getPageSortValue(b.page); });
  var currentIndex = sortedCards.findIndex(function(c) { return c.id === currentCard.id; });
  if (currentIndex === -1) return;
  var len = sortedCards.length; var isRightBinding = projectState.binding === "right";

  if (prevBtn) {
    var newPrev = prevBtn.cloneNode(true); prevBtn.parentNode.replaceChild(newPrev, prevBtn);
    newPrev.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var nextIndex = isRightBinding ? (currentIndex + 1) % len : (currentIndex - 1 + len) % len;
      saveModalCardDataToMemory(); openModal(sortedCards[nextIndex]);
    };
  }
  if (nextBtn) {
    var newNext = nextBtn.cloneNode(true); nextBtn.parentNode.replaceChild(newNext, nextBtn);
    newNext.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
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
  } else {
    var d = i18nDict[currentLang] || i18nDict.ja;
    b.innerHTML = '<span style="font-size:11px;color:#a0aec0;text-align:center;">' + (d.statusUnset==="Unset" ? "No comments" : "コメントなし") + '</span>'; 
  }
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
  targetCard.chats = tempChatsList; targetCard.links = tempLinksList; targetCard.files = tempFilesList;
}

function closeModal() { var editM = document.getElementById("editModal"); if (editM) editM.classList.remove("active"); currentEditingCard = null; }
function deleteModalCard() {
  if (!currentEditingCard) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (confirm(d.confirmDeleteCard || "このカードを削除しますか？")) { deleteCardFromCloud(currentEditingCard.id); projectState.cards = projectState.cards.filter(function(c) { return c.id !== currentEditingCard.id; }); closeModal(); saveAndRender(); }
}

// 🌟 Supabase Edge Functions (send-email) 呼び出し用共通関数
function invokeSendEmailFunction(payload) {
  var client = getSupabaseClient();
  if (!client) {
    console.warn("Supabase client is not initialized.");
    return Promise.resolve({ success: false, error: "Supabase Client 未初期化" });
  }
  return client.functions.invoke('send-email', {
    body: payload
  }).then(function(res) {
    if (res.error) {
      console.error("Edge Function Invoke Error:", res.error);
      return { success: false, error: res.error.message || res.error };
    }
    return res.data || { success: true };
  }).catch(function(err) {
    console.error("Edge Function Call Exception:", err);
    return { success: false, error: err.message || err };
  });
}  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:",
    leftBinding: "Left-to-Right (Catalogs, Pamphlets)", 
    rightBinding: "Right-to-Left (Vertical, Books, Reports)",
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
    save: "Saving...", cancel: "Cancel", sendInvite: "Send Invite",
    frontCover: "Front Cover", backCover: "Back Cover", spreadLabel: "", youOwner: "You (Owner)",
    statusUnset: "Unset", statusRough: "Rough", status1st: "1st Check",
    status2nd: "Revising", statusCheck: "Done", statusDone: "Approved",
    sortModalTitle: "Sort Pages", sortModalDesc: "Drag and drop to reorder pages (including empty pages).",
    sortSaveBtn: "Save Order", emptyPageTitle: "(Empty Page)",
    menuExport: "Export ▾", menuTools: "Tools ▾",
    addNewProj: "+ New Project...", planStandard: "(Standard)",
    planPremium: "(Premium)", addCustomPage: "+ Custom Pages...",
    addCardPrompt: "Enter Card Name:", addCardDefault: "New Card",
    newProjectPrompt: "Enter New Project Name:", newProjectDefault: "New Project",
    renameProjectPrompt: "Change Project Title:", confirmDeleteCard: "Delete this card?",
    conflictTitle: "Conflict Resolution",
    conflictMsg: "There is already a card on this page.",
    shiftOpt: "Shift remaining pages", swapOpt: "Swap card locations",
    stackOpt: "Stack together"
  }
};

var currentLang = "ja";

var defaultCustomStatuses = [
  { name: "未設定", color: "#a0aec0" }, { name: "ラフ", color: "#f1c40f" },
  { name: "初校", color: "#3498db" }, { name: "再校", color: "#e74c3c" },
  { name: "責了", color: "#2ecc71" }, { name: "校了", color: "#9b59b6" }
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
var tempSortItemsList = []; var draggedSortIndex = null;

document.addEventListener("DOMContentLoaded", function() {
  loadFromLocalStorage();
  
  document.querySelectorAll(".dropdown-menu").forEach(m => m.remove());
  document.querySelectorAll("span, i, a, div").forEach(e => {
    if (e.innerText && e.innerText.trim() === "✏️") e.remove();
  });

  initEvents(); 
  initModalBackdropEvents();
  updateUndoRedoButtons(); 

  var client = getSupabaseClient();
  if (client) {
    client.auth.onAuthStateChange(function(event, session) {
      if (session && session.user) {
        currentUser = session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
      } else if (event === 'SIGNED_OUT' || (!session && !window.location.hash.includes('access_token'))) {
        showLoginModal(); saveAndRender();
      }
    });
    client.auth.getSession().then(function(res) {
      if (res.data && res.data.session) {
        currentUser = res.data.session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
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
  document.addEventListener("click", function(e) {
    if (e.target.classList.contains("modal-backdrop") || e.target.classList.contains("modal-overlay") || e.target.id === "inviteModal" || e.target.id === "sortModal" || e.target.id === "editModal" || e.target.id === "imageViewerModal" || e.target.id === "conflictModal") {
      e.target.classList.remove("active"); e.target.style.display = "none";
      if(e.target.id === "editModal") currentEditingCard = null;
    }
    if (e.target.closest(".close-btn") || e.target.closest(".modal-close") || e.target.innerText === "×" || e.target.innerText === "✖") {
      var modal = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (modal) { modal.classList.remove("active"); modal.style.display = "none"; if(modal.id === "editModal") currentEditingCard = null; }
    }
    if (e.target.innerText && e.target.innerText.includes("キャンセル")) {
      var m = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (m) { m.classList.remove("active"); m.style.display = "none"; }
    }
  });
}

function showLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.add("active"); lm.style.display = "flex"; } }
function hideLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.remove("active"); lm.style.display = "none"; } }

function initAuthEvents() { /* 認証初期化 */ }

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
      if (p.custom_statuses) {
        try { projectState.customStatuses = typeof p.custom_statuses === 'string' ? JSON.parse(p.custom_statuses) : p.custom_statuses; } catch(e){}
      }
    }
    return client.from('cards').select('*').eq('project_id', projectState.id).then(function(cRes) {
      if (cRes.data && cRes.data.length > 0) {
        var localCards = projectState.cards || [];
        projectState.cards = cRes.data.map(function(c) {
          var existing = localCards.find(function(lc) { return lc.id === c.id; }) || {};
          
          var parsedFiles = c.files || [];
          var parsedLinks = c.links || [];
          var parsedChats = c.chats || [];
          if (typeof c.files === 'string') try { parsedFiles = JSON.parse(c.files); } catch(e){}
          if (typeof c.links === 'string') try { parsedLinks = JSON.parse(c.links); } catch(e){}
          if (typeof c.chats === 'string') try { parsedChats = JSON.parse(c.chats); } catch(e){}

          return {
            id: c.id, title: c.title || existing.title || "無題", page: c.page || existing.page || "枠外", 
            category: c.category || existing.category || "未設定", status: c.status || existing.status || "未設定",
            layoutType: c.layout_type || existing.layoutType || "normal", assignee: c.assignee || existing.assignee || "", 
            memo: c.memo || existing.memo || "", thumbnail: c.thumbnail_url || existing.thumbnail || "",
            files: parsedFiles, links: parsedLinks, chats: parsedChats
          };
        });
      }
    });
  }).catch(function(err){ console.warn("Cloud Fetch Warn:", err); });
}

function subscribeToCloudChanges() {
  var client = getSupabaseClient(); if (!client) return;
  client.removeAllChannels();
  client.channel('realtime_all_' + projectState.id).on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() { 
    fetchProjectAndCardsFromCloud().then(function() { 
      saveAndRender(); 
      if(currentEditingCard) {
        var updatedCard = projectState.cards.find(c => c.id === currentEditingCard.id);
        if(updatedCard) {
          tempFilesList = updatedCard.files || [];
          tempLinksList = updatedCard.links || [];
          renderMemoImagePreviews();
        }
      }
    }); 
  }).subscribe();
}

function syncAllCardsToCloudWithDetails() {
  var client = getSupabaseClient(); if (!client) return Promise.resolve({ success: false });
  var uId = currentUser ? currentUser.id : "43845eac-f74e-a47b-a56c-e2c6547a8b37";

  return client.from('projects').upsert({ 
    id: projectState.id, user_id: uId, title: projectState.title, total_pages: projectState.totalPages, 
    binding: projectState.binding, bg_image: projectState.bgImage,
    custom_statuses: projectState.customStatuses || defaultCustomStatuses
  }).then(function(pRes) {
    if (pRes.error) console.warn("Project Sync Error:", pRes.error.message);
    if (!projectState.cards || projectState.cards.length === 0) return { success: true };
    var cardRecords = projectState.cards.map(function(c) { 
      return { 
        id: c.id, project_id: projectState.id, title: c.title || "無題", 
        page: String(c.page || "枠外"), status: c.status || "未設定",
        memo: c.memo || "", thumbnail_url: c.thumbnail || "",
        files: c.files || [],
        links: c.links || [],
        chats: c.chats || []
      }; 
    });
    return client.from('cards').upsert(cardRecords).then(function(cRes) {
      if (cRes.error) console.warn("Cards Sync Error:", cRes.error.message);
      return { success: true }; 
    }).catch(function(){});
  }).catch(function(){});
}

function syncProjectToCloud() { syncAllCardsToCloudWithDetails(); }
function syncCardToCloud(c) { syncAllCardsToCloudWithDetails(); }
function deleteCardFromCloud(id) { var client = getSupabaseClient(); if (client) client.from('cards').delete().eq('id', id).catch(function(){}); }

function processFileToFastThumbnail(file, maxPx, quality, cb) {
  if (!file) return cb("");
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var cv = document.createElement("canvas"); 
      var w = img.width, h = img.height;
      if (w > maxPx || h > maxPx) {
        if (w > h) { h = Math.round(h * maxPx / w); w = maxPx; }
        else { w = Math.round(w * maxPx / h); h = maxPx; }
      }
      cv.width = w; cv.height = h;
      var ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      cb(cv.toDataURL("image/jpeg", quality));
    };
    img.onerror = function() { cb(""); };
    img.src = e.target.result;
  };
  reader.onerror = function() { cb(""); };
  reader.readAsDataURL(file);
}

function uploadCompressedImageToSupabase(file, cardId) {
  return new Promise(function(resolve) { processFileToFastThumbnail(file, 800, 0.65, function(base64) { resolve(base64); }); });
}

function getStatusList() { return projectState.customStatuses || defaultCustomStatuses; }

function getStatusColor(statusName) {
  var list = getStatusList();
  var found = list.find(function(s) { return (typeof s === 'object') ? (s.name === statusName) : (s === statusName); });
  if (found && typeof found === 'object' && found.color) return found.color;
  return "#718096";
}

function populateStatusOptions(selVal) {
  var s = document.getElementById("editStatus"); if (!s) return;
  s.innerHTML = "";
  var list = getStatusList();
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  list.forEach(function(stObj) {
    var name = typeof stObj === 'object' ? stObj.name : stObj;
    var o = document.createElement("option"); o.value = name; o.innerText = d[name] || name;
    if (name === selVal) o.selected = true; s.appendChild(o);
  });

  var addOpt = document.createElement("option");
  addOpt.value = "__add_new_status__";
  addOpt.innerText = "+ 新規ステータス追加...";
  s.appendChild(addOpt);

  var currentColor = getStatusColor(selVal);
  s.style.backgroundColor = (selVal === "未設定") ? "#fff" : currentColor;
  s.style.color = (selVal === "未設定") ? "#2d3748" : "#fff";
  s.style.fontWeight = "bold";

  var existingPalette = document.getElementById("miniColorPalette");
  if(existingPalette) existingPalette.remove();

  var palette = document.createElement("div");
  palette.id = "miniColorPalette";
  palette.style.cssText = "display:flex; flex-wrap:wrap; width:220px; gap:6px; margin-top:8px;";
  
  var colors = ["#2ecc71", "#f1c40f", "#f39c12", "#ff6b81", "#a29bfe", "#54a0ff", "#48dbfb", "#8dc63f", "#e056fd", "#7f8c8d"];

  colors.forEach(function(c) {
    var dot = document.createElement("div");
    dot.style.cssText = "width:32px; height:24px; border-radius:4px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:bold; background-color:" + c + "; transition:transform 0.1s;";
    
    if (c === currentColor && selVal !== "未設定") {
      dot.innerHTML = "✓";
      dot.style.boxShadow = "0 0 0 2px #fff, 0 0 0 2px " + c;
    }
    
    dot.onclick = function(e) {
      e.stopPropagation();
      if(selVal === "未設定") return;
      
      var stList = getStatusList().map(x => typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x));
      var st = stList.find(x => x.name === selVal);
      if(st) { st.color = c; } 
      else { stList.push({ name: selVal, color: c }); }
      
      projectState.customStatuses = stList;
      syncProjectToCloud();
      populateStatusOptions(selVal); 
      saveAndRender(); 
      triggerAutoSaveCard();
    };
    dot.onmouseover = function() { dot.style.transform = "scale(1.1)"; };
    dot.onmouseout = function() { dot.style.transform = "scale(1)"; };
    palette.appendChild(dot);
  });
  
  s.parentNode.appendChild(palette);
}

function pushUndo() { undoStack.push(JSON.stringify(projectState)); redoStack = []; updateUndoRedoButtons(); }
function performUndo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(undoStack.pop());
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}
function performRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(redoStack.pop());
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}

function updateUndoRedoButtons() {
  var allBtns = Array.from(document.querySelectorAll("button, .btn, span, a, div"));
  var uBtn = document.getElementById("undoBtn") || allBtns.find(b => b.innerText && b.innerText.includes("戻る"));
  var rBtn = document.getElementById("redoBtn") || allBtns.find(b => b.innerText && b.innerText.includes("進む"));
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (uBtn) {
    uBtn.id = "undoBtn"; uBtn.innerText = d.undo + " (" + undoStack.length + ")"; uBtn.onclick = performUndo;
    if (undoStack.length > 0) { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold; margin-right:8px;"; } 
    else { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default; margin-right:8px;"; }
  }
  if (rBtn) {
    rBtn.id = "redoBtn"; rBtn.innerText = d.redo + " (" + redoStack.length + ")"; rBtn.onclick = performRedo;
    if (redoStack.length > 0) { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold;"; } 
    else { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default;"; }
  }
}

function exportToPdf() { window.print(); }
function exportToJpg() {
  var grid = document.getElementById("daiwariGrid") || document.body;
  if (window.html2canvas) {
    html2canvas(grid).then(function(canvas) {
      var link = document.createElement('a');
      link.download = (projectState.title || 'PageLayout') + '.jpg';
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
    });
  } else { window.print(); }
}

function toggleDropdownPopover(targetBtn, menuType) {
  var existing = document.getElementById("activeDropdownPopover");
  if (existing) {
    var same = existing.dataset.type === menuType;
    existing.remove();
    if (same) return;
  }

  var rect = targetBtn.getBoundingClientRect();
  var menu = document.createElement("div");
  menu.id = "activeDropdownPopover";
  menu.dataset.type = menuType;
  menu.style.cssText = `position:fixed; top:${rect.bottom + 4}px; left:${rect.left}px; background:#fff; border:1px solid #cbd5e0; border-radius:8px; box-shadow:0 10px 25px rgba(0,0,0,0.15); z-index:10000; display:flex; flex-direction:column; min-width:160px; overflow:hidden; padding:4px 0;`;

  var d = i18nDict[currentLang] || i18nDict.ja;
  var items = [
    { label: "📄 " + d.exportPdf, action: exportToPdf },
    { label: "🖼️ " + d.exportJpg, action: exportToJpg },
    { label: "💾 " + d.exportJson, action: exportProjectJson },
    { label: "📂 " + d.importJson, action: importProjectJson }
  ];

  items.forEach(it => {
    var row = document.createElement("div");
    row.style.cssText = "padding:10px 16px; font-size:13px; color:#2d3748; cursor:pointer; transition:background 0.1s;";
    row.innerText = it.label;
    row.onmouseover = function() { row.style.background = "#ebf8ff"; };
    row.onmouseout = function() { row.style.background = "#fff"; };
    row.onclick = function(e) {
      e.stopPropagation();
      menu.remove();
      it.action();
    };
    menu.appendChild(row);
  });

  document.body.appendChild(menu);
}

function exportProjectJson() {
  var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectState, null, 2));
  var downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", (projectState.title || "pagelayout") + ".json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function importProjectJson() {
  var fileInput = document.createElement("input");
  fileInput.type = "file"; fileInput.accept = ".json";
  fileInput.onchange = function(e) {
    if (e.target.files && e.target.files[0]) {
      var reader = new FileReader();
      reader.onload = function(evt) {
        try {
          var imported = JSON.parse(evt.target.result);
          if (imported && imported.id) {
            pushUndo();
            projectState = imported;
            syncProjectToCloud();
            saveAndRender();
            alert("JSONファイルからプロジェクトを復元しました！");
          }
        } catch(err) { alert("JSONファイルの読み込みに失敗しました。"); }
      };
      reader.readAsText(e.target.files[0]);
    }
  };
  fileInput.click();
}

function renameCurrentProject() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var newTitle = prompt(d.renameProjectPrompt || "プロジェクト名を変更:", projectState.title || "新冊子企画");
  if (newTitle && newTitle.trim()) {
    pushUndo();
    projectState.title = newTitle.trim();
    syncProjectToCloud();
    saveAndRender();
  }
}

function sendInviteEmail(email, message) {
  if (!email || !email.includes("@")) return alert("有効なメールアドレスを入力してください。");
  
  var appUrl = window.location.origin + window.location.pathname;
  var pTitle = projectState.title || "新冊子企画";

  var im = document.getElementById("inviteModal");
  if (im) { im.style.display = "none"; im.classList.remove("active"); }
  alert(email + " へ招待メールを送信しました！");

  fetch("https://formspree.io/f/xoealopw", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      subject: "【PageLayout】プロジェクト「" + pTitle + "」の共同編集招待",
      recipient: email, message: message || "台割の共同編集をお願いします！",
      link: "👇 こちらのリンクを開いて共同編集を開始してください 👇\n" + appUrl
    })
  }).catch(function(e) { console.log("Invite Email Error:", e); });
}

function initEvents() {
  var langSel = document.getElementById("langSelect");
  if (langSel) langSel.addEventListener("change", function(e) { applyLanguage(e.target.value); });

  var ps = document.getElementById("projectSelect");
  if (ps) {
    ps.addEventListener("change", function(e) {
      if (e.target.value === "__add_new_project__") {
        var d = i18nDict[currentLang] || i18nDict.ja;
        var pTitle = prompt(d.newProjectPrompt || "新プロジェクト名を入力してください:", d.newProjectDefault || "新冊子企画");
        if (pTitle && pTitle.trim() !== "") {
          var newProj = { id: "proj_" + Date.now(), title: pTitle.trim(), totalPages: 20, binding: "right", bgImage: "", collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: defaultCustomStatuses.slice(), cards: [] };
          allProjectsStore.projects.push(newProj); allProjectsStore.currentProjectId = newProj.id; projectState = newProj; syncProjectToCloud(); saveAndRender();
        } else { ps.value = allProjectsStore.currentProjectId; }
      } else {
        allProjectsStore.currentProjectId = e.target.value; projectState = allProjectsStore.projects.find(function(p) { return p.id === e.target.value; }) || allProjectsStore.projects[0];
        fetchProjectAndCardsFromCloud(); saveAndRender();
      }
    });
  }

  var bindSel = document.getElementById("bindingSelect");
  if (bindSel) {
    var d = i18nDict[currentLang] || i18nDict.ja;
    if(bindSel.options && bindSel.options.length >= 2) {
      bindSel.options[0].text = d.rightBinding;
      bindSel.options[1].text = d.leftBinding;
    }
    bindSel.addEventListener("change", function(e) { pushUndo(); projectState.binding = e.target.value; syncProjectToCloud(); saveAndRender(); });
  }

  var pageSel = document.getElementById("pageSelect");
  if (pageSel) pageSel.addEventListener("change", function(e) {
    if (e.target.value === "__custom__") {
      var val = parseInt(prompt("総ページ数を入力してください (例: 120)", projectState.totalPages), 10);
      if (!isNaN(val) && val > 0) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); } else { e.target.value = projectState.totalPages; }
    } else {
      var val = parseInt(e.target.value, 10);
      if (!isNaN(val)) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); }
    }
  });

  document.addEventListener("click", function(e) {
    var target = e.target;
    var elem = target.closest("button, .btn, div, span, a");
    var txt = elem ? (elem.innerText || "").trim() : "";
    var elemId = elem ? elem.id : "";

    if (target.id === "projectTitle" || target.classList.contains("edit-project-title")) {
      renameCurrentProject();
      return;
    }

    if (txt.includes("順序変更") || elemId === "openSortModalBtn" || elemId === "sortModalBtn") {
      e.preventDefault(); e.stopPropagation();
      createAndShowSortModal();
      return;
    }

    if (txt.includes("書き出し") || txt.includes("保存 ▾") || txt.includes("Export")) {
      e.preventDefault(); e.stopPropagation();
      toggleDropdownPopover(elem, "export");
      return;
    }

    if (elemId === "sendInviteSubmitBtn" || txt.includes("招待メール送信") || txt.includes("Send Invite")) {
      e.preventDefault(); e.stopPropagation();
      var im = document.getElementById("inviteModal");
      if (im) {
        var emailInput = im.querySelector("input[type='email']") || im.querySelector("#inviteEmailInput");
        var msgInput = im.querySelector("textarea") || im.querySelector("#inviteMsgInput");
        sendInviteEmail(emailInput ? emailInput.value : "", msgInput ? msgInput.value : "");
      }
      return;
    }

    if (!target.closest("#activeDropdownPopover")) {
      var pop = document.getElementById("activeDropdownPopover");
      if(pop) pop.remove();
    }
  });

  document.addEventListener("click", function(e) {
    if(e.target.innerText && (e.target.innerText.includes("メンバー招待") || e.target.innerText.includes("Invite"))) {
      var im = document.getElementById("inviteModal");
      if (!im) {
        im = document.createElement("div"); im.id = "inviteModal"; im.className = "modal-overlay";
        im.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
        im.innerHTML = `<div style="background:#fff;padding:24px;border-radius:8px;width:350px;">
          <div style="display:flex;justify-content:space-between;margin-bottom:16px;"><b>✉️ 共同編集メンバー招待</b><span class="close-btn" style="cursor:pointer;font-size:20px;">✖</span></div>
          <input type="email" id="inviteEmailInput" placeholder="メールアドレス" style="width:100%;padding:8px;margin-bottom:12px;box-sizing:border-box;">
          <textarea id="inviteMsgInput" placeholder="台割の共同編集をお願いします！" style="width:100%;height:60px;padding:8px;margin-bottom:12px;box-sizing:border-box;border:1px solid #ccc;border-radius:4px;"></textarea>
          <button id="sendInviteSubmitBtn" style="width:100%;padding:10px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;">招待メール送信</button>
        </div>`;
        document.body.appendChild(im);
      }
      im.classList.add("active"); im.style.display = "flex";
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
    }
    if(e.target.innerText && (e.target.innerText.includes("背景変更") || e.target.innerText.includes("Change BG"))) {
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
      var fileInput = document.createElement("input");
      fileInput.type = "file"; fileInput.accept = "image/*";
      fileInput.onchange = function(evt) {
        if(evt.target.files && evt.target.files.length > 0) {
          uploadCompressedImageToSupabase(evt.target.files[0], "bg_" + Date.now()).then(function(url) { projectState.bgImage = url; syncProjectToCloud(); saveAndRender(); });
        }
      };
      fileInput.click();
    }
  });

  var addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", function() {
      var d = i18nDict[currentLang] || i18nDict.ja;
      var t = prompt(d.addCardPrompt || "カード名を入力してください:", d.addCardDefault || "新規カード");
      if (t) { pushUndo(); var nc = { id: "c_" + Date.now(), title: t, page: "枠外", category: "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] }; projectState.cards.push(nc); syncCardToCloud(nc); saveAndRender(); }
    });
  }

  var editSt = document.getElementById("editStatus");
  if (editSt) {
    editSt.addEventListener("change", function(e) { 
      if (e.target.value === "__add_new_status__") {
        var newName = prompt("新しいステータス名を入力してください:");
        if (newName && newName.trim()) {
           var list = getStatusList().map(x => typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x));
           list.push({ name: newName.trim(), color: "#3498db" });
           projectState.customStatuses = list; 
           syncProjectToCloud(); 
           populateStatusOptions(newName.trim());
           if(currentEditingCard) { currentEditingCard.status = newName.trim(); triggerAutoSaveCard(); }
        } else { populateStatusOptions(currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定"); }
      } else {
        triggerAutoSaveCard(); 
        populateStatusOptions(e.target.value); 
      }
    });
  }

  ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener("input", triggerAutoSaveCard); el.addEventListener("change", triggerAutoSaveCard); }
  });

  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) {
    sendBtn.addEventListener("click", function() {
      if (!currentEditingCard) return;
      var u = document.getElementById("chatUserInput").value.trim() || "担当者";
      var m = document.getElementById("chatMsgInput").value.trim();
      if (!m) return;
      var d = new Date(); var timeStr = (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + String(d.getMinutes()).padStart(2, '0');
      
      tempChatsList.push({ user: u, msg: m, time: timeStr });
      document.getElementById("chatMsgInput").value = ""; 
      renderChatThread(); triggerAutoSaveCard();

      fetch("https://formspree.io/f/xoealopw", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: "【PageLayout】" + (currentEditingCard.page || "未配置") + "P「" + (currentEditingCard.title || "無題") + "」に新着コメント",
          sender: u + " さん", message: m,
          link: "👇 確認するにはこちらのURLを開いてください 👇\n" + window.location.origin + window.location.pathname + "?card=" + currentEditingCard.id
        })
      }).catch(function(){});
    });
  }

  var mClose = document.getElementById("modalCloseBtn");
  if (mClose) mClose.addEventListener("click", closeModal);
  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.addEventListener("click", deleteModalCard);
}

function getAllProjectPageSlots() {
  var pages = [];
  pages.push("H1");
  var honbun = projectState.totalPages - 2;
  for (var i = 1; i <= honbun; i++) {
    pages.push(String(i));
  }
  pages.push("H4");
  return pages;
}

function createAndShowSortModal() {
  var sm = document.getElementById("sortModal");
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (!sm) {
    sm = document.createElement("div"); sm.id = "sortModal"; sm.className = "modal-overlay";
    document.body.appendChild(sm);
  }

  sm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
  
  sm.innerHTML = `
    <div style="background:#fff;padding:24px;border-radius:8px;width:420px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 10px 25px rgba(0,0,0,0.2);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3 id="sortTitle" style="margin:0;font-size:16px;">${d.sortModalTitle}</h3>
        <button class="close-btn" style="border:none;background:none;font-size:24px;cursor:pointer;color:#a0aec0;">&times;</button>
      </div>
      <p id="sortDesc" style="font-size:12px;color:#718096;margin-top:0;">${d.sortModalDesc}</p>
      <div id="sortItemsContainer" style="flex:1;overflow-y:auto;border:1px solid #e2e8f0;border-radius:6px;padding:8px;background:#f7fafc;display:flex;flex-direction:column;"></div>
      <div style="margin-top:16px;text-align:right;">
        <button id="saveSortBtn" style="padding:10px 20px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;">${d.sortSaveBtn}</button>
      </div>
    </div>
  `;

  sm.querySelector(".close-btn").onclick = function() { sm.style.display = "none"; sm.classList.remove("active"); };
  sm.querySelector("#saveSortBtn").onclick = function() { saveSortedOrder(); sm.style.display = "none"; sm.classList.remove("active"); };

  sm.style.display = "flex";
  sm.classList.add("active");
  renderSortItems();
}

function renderSortItems() {
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  
  var slots = getAllProjectPageSlots();
  var itemsList = [];

  slots.forEach(function(pageVal) {
    var cardsOnPage = (projectState.cards || []).filter(c => String(c.page) === pageVal);
    if (cardsOnPage.length > 0) {
      cardsOnPage.forEach(c => { itemsList.push({ pageVal: pageVal, card: c, isBlank: false }); });
    } else {
      itemsList.push({ pageVal: pageVal, card: null, isBlank: true });
    }
  });

  tempSortItemsList = itemsList;
  renderSortItemsWithArray(tempSortItemsList);
}

function renderSortItemsWithArray(arr) {
  tempSortItemsList = arr;
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;

  arr.forEach(function(itemData, index) {
    var item = document.createElement("div");
    item.draggable = true;
    item.style.cssText = "padding:10px;margin-bottom:6px;background:#fff;border:1px solid #cbd5e0;border-radius:6px;cursor:grab;display:flex;align-items:center;gap:12px;box-shadow:0 1px 2px rgba(0,0,0,0.05);";
    
    var pageLabel = itemData.pageVal === "H1" ? d.frontCover+"(H1)" : (itemData.pageVal === "H4" ? d.backCover+"(H4)" : itemData.pageVal + "P");

    if (!itemData.isBlank && itemData.card) {
      var thumb = itemData.card.thumbnail ? `<img src="${itemData.card.thumbnail}" style="width:36px;height:36px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;">` : `<div style="width:36px;height:36px;background:#edf2f7;border-radius:4px;border:1px solid #e2e8f0;"></div>`;
      item.innerHTML = `<div style="color:#a0aec0;font-size:18px;">☰</div>${thumb}<div style="flex:1;font-size:13px;font-weight:500;">${itemData.card.title || "無題"} <span style="color:#3182ce;font-weight:bold;margin-left:8px;">(${pageLabel})</span></div>`;
    } else {
      var emptyThumb = `<div style="width:36px;height:36px;background:#f7fafc;border:1px dashed #cbd5e0;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#a0aec0;font-size:10px;">白紙</div>`;
      item.innerHTML = `<div style="color:#a0aec0;font-size:18px;">☰</div>${emptyThumb}<div style="flex:1;font-size:13px;color:#a0aec0;">${d.emptyPageTitle || "(空白ページ)"} <span style="color:#718096;font-weight:bold;margin-left:8px;">(${pageLabel})</span></div>`;
    }

    item.ondragstart = function(e) { draggedSortIndex = index; item.style.opacity = "0.4"; };
    item.ondragover = function(e) { e.preventDefault(); item.style.borderTop = "3px solid #3182ce"; };
    item.ondragleave = function(e) { item.style.borderTop = "1px solid #cbd5e0"; };
    item.ondrop = function(e) {
      e.preventDefault(); item.style.borderTop = "1px solid #cbd5e0";
      if (draggedSortIndex !== null && draggedSortIndex !== index) {
        var draggedItem = tempSortItemsList.splice(draggedSortIndex, 1)[0];
        tempSortItemsList.splice(index, 0, draggedItem);
        renderSortItemsWithArray(tempSortItemsList);
      }
    };
    item.ondragend = function() { item.style.opacity = "1"; };
    container.appendChild(item);
  });
}

function saveSortedOrder() {
  pushUndo();
  var slots = getAllProjectPageSlots();
  tempSortItemsList.forEach((itemData, idx) => {
    var assignedPage = slots[idx] || slots[slots.length - 1];
    if (!itemData.isBlank && itemData.card) {
      var targetCard = projectState.cards.find(pc => pc.id === itemData.card.id);
      if (targetCard) targetCard.page = assignedPage;
    }
  });
  syncProjectToCloud(); saveAndRender();
}

function showConflictModal(draggedCardIds, targetPageNum, isNewFile) {
  var cm = document.getElementById("conflictModal");
  var d = i18nDict[currentLang] || i18nDict.ja;

  if (!cm) {
    cm = document.createElement("div"); cm.id = "conflictModal"; cm.className = "modal-overlay";
    cm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;";
    cm.innerHTML = `
      <div style="background:#fff;padding:24px;border-radius:8px;width:380px;box-shadow:0 10px 25px rgba(0,0,0,0.2);">
        <h3 style="margin-top:0;font-size:16px;">${d.conflictTitle}</h3>
        <p style="font-size:13px;color:#4a5568;">${d.conflictMsg}</p>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;">
          <button id="conflictShiftBtn" style="padding:10px;background:#3182ce;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">${d.shiftOpt}</button>
          <button id="conflictSwapBtn" style="padding:10px;background:#2b6cb0;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">${d.swapOpt}</button>
          <button id="conflictStackBtn" style="padding:10px;background:#4a5568;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">${d.stackOpt}</button>
        </div>
      </div>
    `;
    document.body.appendChild(cm);
  }

  cm.style.display = "flex"; cm.classList.add("active");

  cm.querySelector("#conflictShiftBtn").onclick = function() { executeConflictResolution("shift", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictSwapBtn").onclick = function() { executeConflictResolution("swap", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictStackBtn").onclick = function() { executeConflictResolution("stack", draggedCardIds, targetPageNum); cm.style.display = "none"; };
}

function executeConflictResolution(mode, draggedCardIds, targetPageNum) {
  pushUndo();
  var targetP = parseInt(targetPageNum, 10);
  var cards = projectState.cards || [];

  if (mode === "stack") {
    draggedCardIds.forEach(id => { var c = cards.find(x => x.id === id); if (c) c.page = targetPageNum; });
  } else if (mode === "swap") {
    var existingCard = cards.find(x => String(x.page) === String(targetPageNum) && !draggedCardIds.includes(x.id));
    var firstDragged = cards.find(x => x.id === draggedCardIds[0]);
    var sourcePage = firstDragged ? firstDragged.page : "枠外";
    if (existingCard) existingCard.page = sourcePage;
    draggedCardIds.forEach(id => { var c = cards.find(x => x.id === id); if (c) c.page = targetPageNum; });
  } else if (mode === "shift") {
    if (!isNaN(targetP)) {
      cards.forEach(c => {
        var pNum = parseInt(c.page, 10);
        if (!isNaN(pNum) && pNum >= targetP && !draggedCardIds.includes(c.id)) { c.page = String(pNum + 1); }
      });
    }
    draggedCardIds.forEach(id => { var c = cards.find(x => x.id === id); if (c) c.page = targetPageNum; });
  }

  syncProjectToCloud(); saveAndRender();
}

function triggerAutoSaveCard() {
  if (!currentEditingCard) return;
  saveModalCardDataToMemory(); syncCardToCloud(currentEditingCard); saveToLocalStorage(); renderGrid();

  var saveBtn = document.getElementById("saveCardBtn") || document.querySelector("button.save-btn");
  if (saveBtn) {
    saveBtn.className = ""; 
    saveBtn.style.cssText = "background:transparent !important; border:none !important; color:#718096 !important; font-size:13px !important; box-shadow:none !important; cursor:default; pointer-events:none; padding:0; display:block; width:100%; text-align:right;";
    saveBtn.innerText = (currentLang === "en") ? "Saving..." : "自動保存中...";
    setTimeout(function() { saveBtn.innerText = (currentLang === "en") ? "✓ Saved" : "✓ 保存完了"; }, 800);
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
  
  translateModal(); renderProjectDropdown(); renderPageSelectOptions(); renderGrid(); updateUndoRedoButtons();
}

function translateModal() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var editM = document.getElementById("editModal");
  if (!editM) return;

  var labels = editM.querySelectorAll("label, div, span, b, h3");
  labels.forEach(l => {
     var t = l.innerText.trim();
     if (t === "タイトル・ファイル名" || t === "Title / Filename") l.innerText = d.cardTitle;
     if (t === "カテゴリ / エリア" || t === "Category") l.innerText = d.category;
     if (t === "ステータス (進行状況)" || t === "Status") l.innerText = d.status;
     if (t === "配置スタイル (重ね/見開き)" || t === "Layout Style") l.innerText = d.layoutStyle;
     if (t === "担当者" || t === "Assignee") l.innerText = d.assignee;
     if (t === "詳細メモ・指示事項" || t === "Memo / Instructions") l.innerText = d.memo;
     if (t === "チャット・コメントスレッド" || t === "Chat / Comments") l.innerText = d.chat;
     if (t === "カードの詳細編集" || t === "Card Details") l.innerText = d.editModalTitle;
  });

  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.innerText = d.deleteCard;
  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) sendBtn.innerText = d.send;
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

function renderPageSelectOptions() {
  var ps = document.getElementById("pageSelect"); if (!ps) return;
  var currentVal = projectState.totalPages || 20;
  ps.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  [16, 20].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P"; if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [24, 28, 32, 36, 40, 48].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planStandard || "(スタンダード)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [52, 60, 64, 100].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planPremium || "(プレミアム)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  
  if (![16,20,24,28,32,36,40,48,52,60,64,100].includes(currentVal)) { var opt = document.createElement("option"); opt.value = currentVal; opt.innerText = currentVal + " P"; opt.selected = true; ps.appendChild(opt); }
  var customOpt = document.createElement("option"); customOpt.value = "__custom__"; customOpt.innerText = d.addCustomPage || "+ カスタムページ数を指定..."; ps.appendChild(customOpt);
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); updateUndoRedoButtons(); }

function renderGrid() {
  renderProjectDropdown(); renderPageSelectOptions();
  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  if (!grid) return;
  grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";
  
  var titleEl = document.getElementById("projectTitle");
  if (titleEl) {
    titleEl.innerText = projectState.title || "新冊子企画";
    titleEl.style.cursor = "pointer";
  }

  var logoEl = document.querySelector(".app-logo, .logo");
  if (logoEl) { logoEl.innerHTML = "<b style='font-size:18px;'>PageLayout</b>"; }

  if (projectState.bgImage) {
    document.body.style.backgroundImage = "url('" + projectState.bgImage + "')";
    document.body.style.backgroundSize = "cover"; document.body.style.backgroundPosition = "center";
  } else { document.body.style.backgroundImage = "none"; }

  var isRight = projectState.binding === "right";
  var honbun = projectState.totalPages - 2;
  var d = i18nDict[currentLang] || i18nDict.ja;
  var pairsData = [];
  
  if (isRight) {
    grid.style.direction = "rtl";
    pairsData.push({ labelL: d.backCover+"(H4)", labelR: d.frontCover+"(H1)", pageL: "H4", pageR: "H1", title: d.coverLabel || "表紙・裏表紙" });
    for (var i = 1; i <= honbun; i += 2) { 
      pairsData.push({ labelL: (i + 1) + " P", labelR: i + " P", pageL: String(i + 1), pageR: String(i), title: i + " - " + (i + 1) + " P" }); 
    }
  } else {
    grid.style.direction = "ltr";
    pairsData.push({ labelL: d.frontCover+"(H1)", labelR: d.backCover+"(H4)", pageL: "H1", pageR: "H4", title: d.coverLabel || "表紙・裏表紙" });
    for (var j = 1; j <= honbun; j += 2) { 
      pairsData.push({ labelL: j + " P", labelR: (j + 1) + " P", pageL: String(j), pageR: String(j + 1), title: j + " - " + (j + 1) + " P" }); 
    }
  }

  pairsData.forEach(function(p) { createPairContainer(grid, p.labelL, p.labelR, p.pageL, p.pageR, p.title); });
  if (wg) { setupDropZone(wg, "枠外"); projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); }); }
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  var container = document.createElement("div"); container.className = "pair-container";
  container.style.direction = "ltr"; 
  var header = document.createElement("div"); header.className = "pair-header"; header.innerText = pairTitle;
  var body = document.createElement("div"); body.className = "pair-body";
  body.appendChild(createPageBox(pageValL, labelL, false)); body.appendChild(createPageBox(pageValR, labelR, false));
  container.appendChild(header); container.appendChild(body); targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText, hasSpread) {
  var box = document.createElement("div"); box.className = "page-box"; box.innerHTML = '<div class="page-label">' + labelText + '</div>';
  setupDropZone(box, pageNum); projectState.cards.filter(function(c) { return c.page === pageNum; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
  return box;
}

function createCardElement(card) {
  var el = document.createElement("div"); el.className = "layout-card"; el.draggable = true; el.id = card.id;
  var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img" alt="サムネイル">') : "";
  var statusColor = getStatusColor(card.status);
  var d = i18nDict[currentLang] || i18nDict.ja;
  var dispStatus = d[card.status] || card.status;
  
  var statusHtml = card.status ? ('<span class="card-badge card-badge-status" style="background-color:' + statusColor + '; color:#fff;">' + dispStatus + '</span>') : "";
  el.innerHTML = imgHtml + '<div class="card-badges-row">' + statusHtml + '</div><div class="card-title">' + card.title + '</div>';
  
  el.addEventListener("dragstart", function(e) { selectedCardIds.clear(); selectedCardIds.add(card.id); e.dataTransfer.setData("text/plain", JSON.stringify(Array.from(selectedCardIds))); });
  el.addEventListener("click", function() { openModal(card); });
  return el;
}

function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);
  element.addEventListener("dragover", function(e) { e.preventDefault(); e.stopPropagation(); });
  element.addEventListener("drop", function(e) {
    e.preventDefault(); e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      var file = e.dataTransfer.files[0]; pushUndo();
      var isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
      var newCardId = "c_" + Date.now();
      var nc = { id: newCardId, title: file.name.replace(/\.[^/.]+$/, ""), page: pageNum, category: isPdf ? "PDF" : "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] };
      
      var existingCards = (projectState.cards || []).filter(c => String(c.page) === String(pageNum));
      projectState.cards.push(nc); saveAndRender();

      uploadCompressedImageToSupabase(file, newCardId).then(function(url) {
        nc.thumbnail = url;
        if (existingCards.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
          showConflictModal([newCardId], pageNum, true);
        } else { syncCardToCloud(nc); saveAndRender(); }
      });
      return;
    }

    var rawData = e.dataTransfer.getData("text/plain"); var draggedIds = [];
    try { draggedIds = JSON.parse(rawData); } catch (err) { if (rawData) draggedIds = [rawData]; }
    if (!draggedIds.length) return;
    
    var existingCardsOnTarget = (projectState.cards || []).filter(c => String(c.page) === String(pageNum) && !draggedIds.includes(c.id));

    if (existingCardsOnTarget.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
      showConflictModal(draggedIds, pageNum, false);
    } else {
      pushUndo(); var targetP = parseInt(pageNum, 10);
      draggedIds.forEach(function(id, idx) {
        var card = projectState.cards.find(function(c) { return c.id === id; });
        if (card) { if (!isNaN(targetP)) card.page = String(targetP + idx); else card.page = pageNum; syncCardToCloud(card); }
      });
      selectedCardIds.clear(); saveAndRender();
    }
  });
}

function openModal(card) {
  currentEditingCard = card; tempThumbnailBase64 = card.thumbnail || ""; tempChatsList = card.chats ? card.chats.slice() : [];
  tempLinksList = card.links ? card.links.slice() : []; tempFilesList = card.files ? card.files.slice() : [];

  var tEl = document.getElementById("editTitle"); if (tEl) tEl.value = card.title || ""; 
  var cEl = document.getElementById("editCategory"); if (cEl) cEl.value = card.category || "";
  var aEl = document.getElementById("editAssignee"); if (aEl) aEl.value = card.assignee || ""; 
  var mEl = document.getElementById("editMemo"); if (mEl) mEl.value = card.memo || ""; 
  
  if (cEl && cEl.closest(".form-group, div")) cEl.closest(".form-group, div").style.display = "none";
  if (aEl && aEl.closest(".form-group, div")) aEl.closest(".form-group, div").style.display = "none";
  
  if (mEl) {
    var memoBox = mEl.parentElement;
    var previewContainer = document.getElementById("memoImagePreviews");
    if (!previewContainer) {
      previewContainer = document.createElement("div"); previewContainer.id = "memoImagePreviews";
      previewContainer.style.cssText = "display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;";
      memoBox.insertBefore(previewContainer, mEl);
    }
    renderMemoImagePreviews();

    mEl.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "#ebf8ff"; };
    mEl.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = ""; };
    mEl.ondrop = function(e) {
      e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "";
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        Array.from(e.dataTransfer.files).forEach(file => {
          if (file.type.startsWith("image/")) {
            uploadCompressedImageToSupabase(file, "file_" + Date.now()).then(function(url) {
              tempFilesList.push(url); card.files = tempFilesList;
              renderMemoImagePreviews(); triggerAutoSaveCard();
            });
          }
        });
      }
    };
  }

  setupLinkAddLogic(card); setupModalImageDropZone(card); setupModalPageNavigation(card);
  var chatUser = document.getElementById("chatUserInput");
  if (chatUser && currentUser) { chatUser.value = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0]; }
  
  populateStatusOptions(card.status || "未設定"); renderChatThread();
  var editM = document.getElementById("editModal"); if (editM) editM.classList.add("active");
  
  document.querySelectorAll("#editModal button").forEach(b => {
    if (b.innerText && (b.innerText.includes("保存する") || b.innerText.includes("Save"))) { b.style.display = "none"; }
  });
}

function showLargeImageModal(imageUrl) {
  var viewer = document.getElementById("imageViewerModal");
  if (!viewer) {
    viewer = document.createElement("div"); viewer.id = "imageViewerModal"; viewer.className = "modal-overlay";
    viewer.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:10000; display:flex; align-items:center; justify-content:center; cursor:zoom-out;";
    viewer.innerHTML = `<div style="position:relative; max-width:90%; max-height:90%;"><img id="largeImageElement" style="max-width:100%; max-height:85vh; object-fit:contain; border-radius:6px; box-shadow:0 4px 20px rgba(0,0,0,0.5);"><span class="close-btn" style="position:absolute; top:-30px; right:-10px; color:#fff; font-size:30px; cursor:pointer;">&times;</span></div>`;
    document.body.appendChild(viewer);
  }
  document.getElementById("largeImageElement").src = imageUrl;
  viewer.style.display = "flex"; viewer.classList.add("active");
}

function renderMemoImagePreviews() {
  var container = document.getElementById("memoImagePreviews"); if (!container) return;
  container.innerHTML = "";
  tempFilesList.forEach((url, idx) => {
    if(!url) return;
    var wrapper = document.createElement("div");
    wrapper.style.cssText = "position:relative; display:inline-block; cursor:pointer;";
    var img = document.createElement("img");
    img.src = url; img.style.cssText = "width:60px; height:60px; object-fit:cover; border-radius:4px; border:1px solid #cbd5e0; transition:transform 0.1s;";
    img.title = "クリックして拡大"; img.onclick = function(e) { e.stopPropagation(); showLargeImageModal(url); };
    
    var delBtn = document.createElement("span"); delBtn.innerText = "×";
    delBtn.style.cssText = "position:absolute; top:-6px; right:-6px; background:#e74c3c; color:#fff; border-radius:50%; width:16px; height:16px; font-size:10px; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:2;";
    delBtn.onclick = function(e) {
      e.stopPropagation(); tempFilesList.splice(idx, 1);
      if(currentEditingCard) currentEditingCard.files = tempFilesList;
      renderMemoImagePreviews(); triggerAutoSaveCard();
    };
    wrapper.appendChild(img); wrapper.appendChild(delBtn); container.appendChild(wrapper);
  });
}

function setupLinkAddLogic(card) {
  var inputs = Array.from(document.querySelectorAll("#editModal input"));
  var linkNameInput = inputs.find(i => i.placeholder && i.placeholder.includes("リンク名"));
  var linkUrlInput = inputs.find(i => i.placeholder && i.placeholder.includes("URL"));
  var addBtn = Array.from(document.querySelectorAll("#editModal button, #editModal .btn")).find(b => b.innerText && (b.innerText.includes("追加") || b.innerText.includes("Add")));

  var listContainer = document.getElementById("linksListContainer");
  if (!listContainer && linkUrlInput) {
    listContainer = document.createElement("div"); listContainer.id = "linksListContainer";
    listContainer.style.cssText = "margin-top:8px; display:flex; flex-direction:column; gap:4px;";
    linkUrlInput.closest(".form-group, div").appendChild(listContainer);
  }

  var renderLinks = function() {
    if (!listContainer) return;
    listContainer.innerHTML = "";
    tempLinksList.forEach((l, idx) => {
      var item = document.createElement("div");
      item.style.cssText = "display:flex; align-items:center; justify-content:space-between; background:#edf2f7; padding:4px 8px; border-radius:4px; font-size:12px;";
      item.innerHTML = `<a href="${l.url}" target="_blank" style="color:#3182ce; text-decoration:underline;">🔗 ${l.title || l.url}</a><span style="color:#e74c3c; cursor:pointer; font-weight:bold; margin-left:8px;">×</span>`;
      item.querySelector("span").onclick = function() { tempLinksList.splice(idx, 1); card.links = tempLinksList; renderLinks(); triggerAutoSaveCard(); };
      listContainer.appendChild(item);
    });
  };

  if (addBtn) {
    addBtn.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var title = linkNameInput ? linkNameInput.value.trim() : ""; var url = linkUrlInput ? linkUrlInput.value.trim() : "";
      if (!url) return; if (!url.startsWith("http")) url = "https://" + url;
      tempLinksList.push({ title: title || url, url: url }); card.links = tempLinksList;
      if (linkNameInput) linkNameInput.value = ""; if (linkUrlInput) linkUrlInput.value = "";
      renderLinks(); triggerAutoSaveCard();
    };
  }
  renderLinks();
}

function renderModalPreviewImage(card) {
  var previewContainer = document.getElementById("thumbPreviewContainer"); if (!previewContainer) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (card && card.thumbnail) { previewContainer.innerHTML = '<img src="' + card.thumbnail + '" style="width:100%; height:100%; object-fit:contain; border-radius:4px; cursor:pointer;" alt="プレビュー" title="クリックして拡大">'; } 
  else { previewContainer.innerHTML = '<span class="thumb-placeholder">' + (d.dropPlaceholder || "画像・PDFをドラッグ＆ドロップ") + '</span>'; }
}

function setupModalImageDropZone(card) {
  var dropzone = document.getElementById("thumbDropzone"); var fileInput = document.getElementById("thumbFileInput");
  if (!dropzone) return;
  renderModalPreviewImage(card);
  dropzone.onclick = function(e) { 
    if(e.target.id === 'removeThumbBtn') return; 
    if(card && card.thumbnail && e.target.tagName === 'IMG') { showLargeImageModal(card.thumbnail); return; }
    if (fileInput) fileInput.click(); 
  };
  if (fileInput) { fileInput.onchange = function(e) { if (e.target.files && e.target.files.length > 0) handleModalFileUpload(e.target.files[0], card); }; }
  dropzone.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "#ebf8ff"; };
  dropzone.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; };
  dropzone.ondrop = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; if (e.dataTransfer.files && e.dataTransfer.files.length > 0) handleModalFileUpload(e.dataTransfer.files[0], card); };
}

function handleModalFileUpload(file, card) {
  uploadCompressedImageToSupabase(file, card.id).then(function(base64Url) { card.thumbnail = base64Url; setupModalImageDropZone(card); triggerAutoSaveCard(); });
}

function getPageSortValue(pageStr) {
  if (!pageStr) return 9999;
  var p = String(pageStr).toUpperCase();
  if (p === "H1" || p === "表紙") return -2; if (p === "H2" || p === "表紙裏") return -1;
  if (p === "H3" || p === "裏表紙裏") return 9997; if (p === "H4" || p === "裏表紙") return 9998;
  if (p === "枠外") return 10000; if (p === "中止") return 10001;
  var num = parseInt(p, 10); return isNaN(num) ? 9999 : num;
}

function setupModalPageNavigation(currentCard) {
  var prevBtn = document.getElementById("prevPageBtn") || document.querySelector(".left-arrow"); 
  var nextBtn = document.getElementById("nextPageBtn") || document.querySelector(".right-arrow");
  var allCards = projectState.cards || [];
  var sortedCards = allCards.slice().sort(function(a, b) { return getPageSortValue(a.page) - getPageSortValue(b.page); });
  var currentIndex = sortedCards.findIndex(function(c) { return c.id === currentCard.id; });
  if (currentIndex === -1) return;
  var len = sortedCards.length; var isRightBinding = projectState.binding === "right";

  if (prevBtn) {
    var newPrev = prevBtn.cloneNode(true); prevBtn.parentNode.replaceChild(newPrev, prevBtn);
    newPrev.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var nextIndex = isRightBinding ? (currentIndex + 1) % len : (currentIndex - 1 + len) % len;
      saveModalCardDataToMemory(); openModal(sortedCards[nextIndex]);
    };
  }
  if (nextBtn) {
    var newNext = nextBtn.cloneNode(true); nextBtn.parentNode.replaceChild(newNext, nextBtn);
    newNext.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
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
  } else {
    var d = i18nDict[currentLang] || i18nDict.ja;
    b.innerHTML = '<span style="font-size:11px;color:#a0aec0;text-align:center;">' + (d.statusUnset==="Unset" ? "No comments" : "コメントなし") + '</span>'; 
  }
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
  targetCard.chats = tempChatsList; targetCard.links = tempLinksList; targetCard.files = tempFilesList;
}

function closeModal() { var editM = document.getElementById("editModal"); if (editM) editM.classList.remove("active"); currentEditingCard = null; }
function deleteModalCard() {
  if (!currentEditingCard) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (confirm(d.confirmDeleteCard || "このカードを削除しますか？")) { deleteCardFromCloud(currentEditingCard.id); projectState.cards = projectState.cards.filter(function(c) { return c.id !== currentEditingCard.id; }); closeModal(); saveAndRender(); }
}  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:",
    leftBinding: "Left-to-Right (Catalogs, Pamphlets)", 
    rightBinding: "Right-to-Left (Vertical, Books, Reports)",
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
    save: "Saving...", cancel: "Cancel", sendInvite: "Send Invite",
    frontCover: "Front Cover", backCover: "Back Cover", spreadLabel: "", youOwner: "You (Owner)",
    statusUnset: "Unset", statusRough: "Rough", status1st: "1st Check",
    status2nd: "Revising", statusCheck: "Done", statusDone: "Approved",
    sortModalTitle: "Sort Pages", sortModalDesc: "Drag and drop to reorder pages (including empty pages).",
    sortSaveBtn: "Save Order", emptyPageTitle: "(Empty Page)",
    menuExport: "Export ▾", menuTools: "Tools ▾",
    addNewProj: "+ New Project...", planStandard: "(Standard)",
    planPremium: "(Premium)", addCustomPage: "+ Custom Pages...",
    addCardPrompt: "Enter Card Name:", addCardDefault: "New Card",
    newProjectPrompt: "Enter New Project Name:", newProjectDefault: "New Project",
    renameProjectPrompt: "Change Project Title:", confirmDeleteCard: "Delete this card?",
    conflictTitle: "Conflict Resolution",
    conflictMsg: "There is already a card on this page.",
    shiftOpt: "Shift remaining pages", swapOpt: "Swap card locations",
    stackOpt: "Stack together"
  }
};

var currentLang = "ja";

var defaultCustomStatuses = [
  { name: "未設定", color: "#a0aec0" }, { name: "ラフ", color: "#f1c40f" },
  { name: "初校", color: "#3498db" }, { name: "再校", color: "#e74c3c" },
  { name: "責了", color: "#2ecc71" }, { name: "校了", color: "#9b59b6" }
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
var tempSortItemsList = []; var draggedSortIndex = null;

document.addEventListener("DOMContentLoaded", function() {
  loadFromLocalStorage();
  
  document.querySelectorAll(".dropdown-menu").forEach(function(m) { m.remove(); });
  document.querySelectorAll("span, i, a, div").forEach(function(e) {
    if (e.innerText && e.innerText.trim() === "✏️") e.remove();
  });

  initEvents(); 
  initModalBackdropEvents();
  updateUndoRedoButtons(); 

  var client = getSupabaseClient();
  if (client) {
    client.auth.onAuthStateChange(function(event, session) {
      if (session && session.user) {
        currentUser = session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
      } else if (event === 'SIGNED_OUT' || (!session && !window.location.hash.includes('access_token'))) {
        showLoginModal(); saveAndRender();
      }
    });
    client.auth.getSession().then(function(res) {
      if (res.data && res.data.session) {
        currentUser = res.data.session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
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
  document.addEventListener("click", function(e) {
    if (e.target.classList.contains("modal-backdrop") || e.target.classList.contains("modal-overlay") || e.target.id === "inviteModal" || e.target.id === "sortModal" || e.target.id === "editModal" || e.target.id === "imageViewerModal" || e.target.id === "conflictModal") {
      e.target.classList.remove("active"); e.target.style.display = "none";
      if(e.target.id === "editModal") currentEditingCard = null;
    }
    if (e.target.closest(".close-btn") || e.target.closest(".modal-close") || e.target.innerText === "×" || e.target.innerText === "✖") {
      var modal = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (modal) { modal.classList.remove("active"); modal.style.display = "none"; if(modal.id === "editModal") currentEditingCard = null; }
    }
    if (e.target.innerText && e.target.innerText.includes("キャンセル")) {
      var m = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (m) { m.classList.remove("active"); m.style.display = "none"; }
    }
  });
}

function showLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.add("active"); lm.style.display = "flex"; } }
function hideLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.remove("active"); lm.style.display = "none"; } }

function initAuthEvents() { /* 認証初期化 */ }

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
      if (p.collaborators) {
        try { projectState.collaborators = typeof p.collaborators === 'string' ? JSON.parse(p.collaborators) : p.collaborators; } catch(e){}
      }
      if (p.custom_statuses) {
        try { projectState.customStatuses = typeof p.custom_statuses === 'string' ? JSON.parse(p.custom_statuses) : p.custom_statuses; } catch(e){}
      }
    }
    return client.from('cards').select('*').eq('project_id', projectState.id).then(function(cRes) {
      if (cRes.data && cRes.data.length > 0) {
        var localCards = projectState.cards || [];
        projectState.cards = cRes.data.map(function(c) {
          var existing = localCards.find(function(lc) { return lc.id === c.id; }) || {};
          
          var parsedFiles = c.files || [];
          var parsedLinks = c.links || [];
          var parsedChats = c.chats || [];
          if (typeof c.files === 'string') try { parsedFiles = JSON.parse(c.files); } catch(e){}
          if (typeof c.links === 'string') try { parsedLinks = JSON.parse(c.links); } catch(e){}
          if (typeof c.chats === 'string') try { parsedChats = JSON.parse(c.chats); } catch(e){}

          return {
            id: c.id, title: c.title || existing.title || "無題", page: c.page || existing.page || "枠外", 
            category: c.category || existing.category || "未設定", status: c.status || existing.status || "未設定",
            layoutType: c.layout_type || existing.layoutType || "normal", assignee: c.assignee || existing.assignee || "", 
            memo: c.memo || existing.memo || "", thumbnail: c.thumbnail_url || existing.thumbnail || "",
            files: parsedFiles, links: parsedLinks, chats: parsedChats
          };
        });
      }
    });
  }).catch(function(err){ console.warn("Cloud Fetch Warn:", err); });
}

function subscribeToCloudChanges() {
  var client = getSupabaseClient(); if (!client) return;
  client.removeAllChannels();
  client.channel('realtime_all_' + projectState.id).on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() { 
    fetchProjectAndCardsFromCloud().then(function() { 
      saveAndRender(); 
      if(currentEditingCard) {
        var updatedCard = projectState.cards.find(function(c) { return c.id === currentEditingCard.id; });
        if(updatedCard) {
          tempFilesList = updatedCard.files || [];
          tempLinksList = updatedCard.links || [];
          renderMemoImagePreviews();
        }
      }
    }); 
  }).subscribe();
}

function syncAllCardsToCloudWithDetails() {
  var client = getSupabaseClient(); if (!client) return Promise.resolve({ success: false });
  var uId = currentUser ? currentUser.id : "43845eac-f74e-a47b-a56c-e2c6547a8b37";

  return client.from('projects').upsert({ 
    id: projectState.id, user_id: uId, title: projectState.title, total_pages: projectState.totalPages, 
    binding: projectState.binding, bg_image: projectState.bgImage,
    collaborators: projectState.collaborators || [],
    custom_statuses: projectState.customStatuses || defaultCustomStatuses
  }).then(function(pRes) {
    if (pRes.error) console.warn("Project Sync Error:", pRes.error.message);
    if (!projectState.cards || projectState.cards.length === 0) return { success: true };
    var cardRecords = projectState.cards.map(function(c) { 
      return { 
        id: c.id, project_id: projectState.id, title: c.title || "無題", 
        page: String(c.page || "枠外"), status: c.status || "未設定",
        memo: c.memo || "", thumbnail_url: c.thumbnail || "",
        files: c.files || [],
        links: c.links || [],
        chats: c.chats || []
      }; 
    });
    return client.from('cards').upsert(cardRecords).then(function(cRes) {
      if (cRes.error) console.warn("Cards Sync Error:", cRes.error.message);
      return { success: true }; 
    }).catch(function(err){ console.warn("Cards Sync Exception:", err); });
  }).catch(function(err){ console.warn("Projects Sync Exception:", err); });
}

function syncProjectToCloud() { syncAllCardsToCloudWithDetails(); }
function syncCardToCloud(c) { syncAllCardsToCloudWithDetails(); }
function deleteCardFromCloud(id) { var client = getSupabaseClient(); if (client) client.from('cards').delete().eq('id', id).catch(function(){}); }

function processFileToFastThumbnail(file, maxPx, quality, cb) {
  if (!file) return cb("");
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var cv = document.createElement("canvas"); 
      var w = img.width, h = img.height;
      if (w > maxPx || h > maxPx) {
        if (w > h) { h = Math.round(h * maxPx / w); w = maxPx; }
        else { w = Math.round(w * maxPx / h); h = maxPx; }
      }
      cv.width = w; cv.height = h;
      var ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      cb(cv.toDataURL("image/jpeg", quality));
    };
    img.onerror = function() { cb(""); };
    img.src = e.target.result;
  };
  reader.onerror = function() { cb(""); };
  reader.readAsDataURL(file);
}

function uploadCompressedImageToSupabase(file, cardId) {
  return new Promise(function(resolve) { processFileToFastThumbnail(file, 800, 0.65, function(base64) { resolve(base64); }); });
}

function getStatusList() { return projectState.customStatuses || defaultCustomStatuses; }

function getStatusColor(statusName) {
  var list = getStatusList();
  var found = list.find(function(s) { return (typeof s === 'object') ? (s.name === statusName) : (s === statusName); });
  if (found && typeof found === 'object' && found.color) return found.color;
  return "#718096";
}

function populateStatusOptions(selVal) {
  var s = document.getElementById("editStatus"); if (!s) return;
  s.innerHTML = "";
  var list = getStatusList();
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  list.forEach(function(stObj) {
    var name = typeof stObj === 'object' ? stObj.name : stObj;
    var o = document.createElement("option"); o.value = name; o.innerText = d[name] || name;
    if (name === selVal) o.selected = true; s.appendChild(o);
  });

  var addOpt = document.createElement("option");
  addOpt.value = "__add_new_status__";
  addOpt.innerText = "+ 新規ステータス追加...";
  s.appendChild(addOpt);

  var currentColor = getStatusColor(selVal);
  s.style.backgroundColor = (selVal === "未設定") ? "#fff" : currentColor;
  s.style.color = (selVal === "未設定") ? "#2d3748" : "#fff";
  s.style.fontWeight = "bold";

  var existingPalette = document.getElementById("miniColorPalette");
  if(existingPalette) existingPalette.remove();

  var palette = document.createElement("div");
  palette.id = "miniColorPalette";
  palette.style.cssText = "display:flex; flex-wrap:wrap; width:220px; gap:6px; margin-top:8px;";
  
  var colors = ["#2ecc71", "#f1c40f", "#f39c12", "#ff6b81", "#a29bfe", "#54a0ff", "#48dbfb", "#8dc63f", "#e056fd", "#7f8c8d"];

  colors.forEach(function(c) {
    var dot = document.createElement("div");
    dot.style.cssText = "width:32px; height:24px; border-radius:4px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:bold; background-color:" + c + "; transition:transform 0.1s;";
    
    if (c === currentColor && selVal !== "未設定") {
      dot.innerHTML = "✓";
      dot.style.boxShadow = "0 0 0 2px #fff, 0 0 0 2px " + c;
    }
    
    dot.onclick = function(e) {
      e.stopPropagation();
      if(selVal === "未設定") return;
      
      var stList = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
      var st = stList.find(function(x) { return x.name === selVal; });
      if(st) { st.color = c; } 
      else { stList.push({ name: selVal, color: c }); }
      
      projectState.customStatuses = stList;
      syncProjectToCloud();
      populateStatusOptions(selVal); 
      saveAndRender(); 
      triggerAutoSaveCard();
    };
    dot.onmouseover = function() { dot.style.transform = "scale(1.1)"; };
    dot.onmouseout = function() { dot.style.transform = "scale(1)"; };
    palette.appendChild(dot);
  });
  
  s.parentNode.appendChild(palette);
}

function pushUndo() { undoStack.push(JSON.stringify(projectState)); redoStack = []; updateUndoRedoButtons(); }
function performUndo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(undoStack.pop());
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}
function performRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(redoStack.pop()));
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}

function updateUndoRedoButtons() {
  var allBtns = Array.from(document.querySelectorAll("button, .btn, span, a, div"));
  var uBtn = document.getElementById("undoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("戻る"); });
  var rBtn = document.getElementById("redoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("進む"); });
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (uBtn) {
    uBtn.id = "undoBtn"; uBtn.innerText = d.undo + " (" + undoStack.length + ")"; uBtn.onclick = performUndo;
    if (undoStack.length > 0) { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold; margin-right:8px;"; } 
    else { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default; margin-right:8px;"; }
  }
  if (rBtn) {
    rBtn.id = "redoBtn"; rBtn.innerText = d.redo + " (" + redoStack.length + ")"; rBtn.onclick = performRedo;
    if (redoStack.length > 0) { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold;"; } 
    else { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default;"; }
  }
}

function exportToPdf() { window.print(); }
function exportToJpg() {
  var grid = document.getElementById("daiwariGrid") || document.body;
  if (window.html2canvas) {
    html2canvas(grid).then(function(canvas) {
      var link = document.createElement('a');
      link.download = (projectState.title || 'PageLayout') + '.jpg';
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
    });
  } else { window.print(); }
}

function toggleDropdownPopover(targetBtn, menuType) {
  var existing = document.getElementById("activeDropdownPopover");
  if (existing) {
    var same = existing.dataset.type === menuType;
    existing.remove();
    if (same) return;
  }

  var rect = targetBtn.getBoundingClientRect();
  var menu = document.createElement("div");
  menu.id = "activeDropdownPopover";
  menu.dataset.type = menuType;
  menu.style.cssText = "position:fixed; top:" + (rect.bottom + 4) + "px; left:" + rect.left + "px; background:#fff; border:1px solid #cbd5e0; border-radius:8px; box-shadow:0 10px 25px rgba(0,0,0,0.15); z-index:10000; display:flex; flex-direction:column; min-width:160px; overflow:hidden; padding:4px 0;";

  var d = i18nDict[currentLang] || i18nDict.ja;
  var items = [
    { label: "📄 " + d.exportPdf, action: exportToPdf },
    { label: "🖼️ " + d.exportJpg, action: exportToJpg },
    { label: "💾 " + d.exportJson, action: exportProjectJson },
    { label: "📂 " + d.importJson, action: importProjectJson }
  ];

  items.forEach(function(it) {
    var row = document.createElement("div");
    row.style.cssText = "padding:10px 16px; font-size:13px; color:#2d3748; cursor:pointer; transition:background 0.1s;";
    row.innerText = it.label;
    row.onmouseover = function() { row.style.background = "#ebf8ff"; };
    row.onmouseout = function() { row.style.background = "#fff"; };
    row.onclick = function(e) {
      e.stopPropagation();
      menu.remove();
      it.action();
    };
    menu.appendChild(row);
  });

  document.body.appendChild(menu);
}

function exportProjectJson() {
  var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectState, null, 2));
  var downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", (projectState.title || "pagelayout") + ".json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function importProjectJson() {
  var fileInput = document.createElement("input");
  fileInput.type = "file"; fileInput.accept = ".json";
  fileInput.onchange = function(e) {
    if (e.target.files && e.target.files[0]) {
      var reader = new FileReader();
      reader.onload = function(evt) {
        try {
          var imported = JSON.parse(evt.target.result);
          if (imported && imported.id) {
            pushUndo();
            projectState = imported;
            syncProjectToCloud();
            saveAndRender();
            alert("JSONファイルからプロジェクトを復元しました！");
          }
        } catch(err) { alert("JSONファイルの読み込みに失敗しました。"); }
      };
      reader.readAsText(e.target.files[0]);
    }
  };
  fileInput.click();
}

function renameCurrentProject() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var newTitle = prompt(d.renameProjectPrompt || "プロジェクト名を変更:", projectState.title || "新冊子企画");
  if (newTitle && newTitle.trim()) {
    pushUndo();
    projectState.title = newTitle.trim();
    syncProjectToCloud();
    saveAndRender();
  }
}

// 🌟 メンバー招待送信 & 共同編集メンバー自動追加
function sendInviteEmail(email, message) {
  if (!email || !email.includes("@")) return alert("有効なメールアドレスを入力してください。");

  var projSelectEl = document.querySelector('#projectSelect option:checked');
  var currentProjectName = (projSelectEl ? projSelectEl.text : null) || projectState.title || 'new test';

  var im = document.getElementById("inviteModal");
  if (im) { im.style.display = "none"; im.classList.remove("active"); }

  invokeSendEmailFunction({
    to_email: email,
    type: 'invite',
    project_name: currentProjectName,
    html: message ? ("<p>" + message + "</p>") : undefined
  }).then(function(res) {
    if (res && res.error) {
      console.error('招待メール送信エラー:', res.error);
      alert('招待メール送信エラー: ' + (res.error.message || res.error));
    } else {
      alert('招待メールを送信しました！');

      pushUndo();
      if (!projectState.collaborators) {
        projectState.collaborators = [];
      }
      var existingIndex = projectState.collaborators.findIndex(function(c) { return c.email === email; });
      if (existingIndex === -1) {
        var defaultName = email.split('@')[0];
        projectState.collaborators.push({
          email: email,
          name: defaultName
        });
        syncProjectToCloud();
        saveAndRender();
      }
    }
  });
}

// 🌟 共同編集メンバー一覧の表示・名前変更・削除機能
function renderCollaborators() {
  var memberListContainer = document.getElementById("memberList");
  if (!memberListContainer) return;
  memberListContainer.innerHTML = "";

  var collabs = projectState.collaborators || [];
  if (collabs.length === 0) {
    collabs = [{ email: "owner@co.com", name: "あなた (作成者)" }];
    projectState.collaborators = collabs;
  }

  collabs.forEach(function(member, index) {
    var tag = document.createElement("div");
    tag.className = "member-tag";
    tag.style.cssText = "background:#e6f7ff; color:#0079bf; font-weight:bold; font-size:12px; padding:4px 10px; border-radius:12px; border:1px solid #bae7ff; display:inline-flex; align-items:center; gap:6px; cursor:pointer; margin-right:6px; margin-bottom:6px;";
    
    var nameSpan = document.createElement("span");
    nameSpan.innerText = "👤 " + (member.name || member.email);
    nameSpan.title = "クリックして名前を変更";
    nameSpan.onclick = function() {
      var newName = prompt("メンバーの名前を変更:", member.name || member.email);
      if (newName && newName.trim() !== "") {
        pushUndo();
        member.name = newName.trim();
        syncProjectToCloud();
        saveAndRender();
      }
    };

    var removeBtn = document.createElement("button");
    removeBtn.className = "remove-member-btn";
    removeBtn.innerText = "×";
    removeBtn.title = "メンバーを削除";
    removeBtn.style.cssText = "color:#ff4757; border:none; background:none; font-weight:bold; cursor:pointer; font-size:12px; margin-left:4px;";
    removeBtn.onclick = function(e) {
      e.stopPropagation();
      if (confirm("「" + (member.name || member.email) + "」を共同編集メンバーから削除しますか？")) {
        pushUndo();
        projectState.collaborators.splice(index, 1);
        syncProjectToCloud();
        saveAndRender();
      }
    };

    tag.appendChild(nameSpan);
    tag.appendChild(removeBtn);
    memberListContainer.appendChild(tag);
  });
}

function initEvents() {
  var langSel = document.getElementById("langSelect");
  if (langSel) langSel.addEventListener("change", function(e) { applyLanguage(e.target.value); });

  var ps = document.getElementById("projectSelect");
  if (ps) {
    ps.addEventListener("change", function(e) {
      if (e.target.value === "__add_new_project__") {
        var d = i18nDict[currentLang] || i18nDict.ja;
        var pTitle = prompt(d.newProjectPrompt || "新プロジェクト名を入力してください:", d.newProjectDefault || "新冊子企画");
        if (pTitle && pTitle.trim() !== "") {
          var newProj = { id: "proj_" + Date.now(), title: pTitle.trim(), totalPages: 20, binding: "right", bgImage: "", collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: defaultCustomStatuses.slice(), cards: [] };
          allProjectsStore.projects.push(newProj); allProjectsStore.currentProjectId = newProj.id; projectState = newProj; syncProjectToCloud(); saveAndRender();
        } else { ps.value = allProjectsStore.currentProjectId; }
      } else {
        allProjectsStore.currentProjectId = e.target.value; projectState = allProjectsStore.projects.find(function(p) { return p.id === e.target.value; }) || allProjectsStore.projects[0];
        fetchProjectAndCardsFromCloud(); saveAndRender();
      }
    });
  }

  var bindSel = document.getElementById("bindingSelect");
  if (bindSel) {
    var d = i18nDict[currentLang] || i18nDict.ja;
    if(bindSel.options && bindSel.options.length >= 2) {
      bindSel.options[0].text = d.rightBinding;
      bindSel.options[1].text = d.leftBinding;
    }
    bindSel.addEventListener("change", function(e) { pushUndo(); projectState.binding = e.target.value; syncProjectToCloud(); saveAndRender(); });
  }

  var pageSel = document.getElementById("pageSelect");
  if (pageSel) pageSel.addEventListener("change", function(e) {
    if (e.target.value === "__custom__") {
      var val = parseInt(prompt("総ページ数を入力してください (例: 120)", projectState.totalPages), 10);
      if (!isNaN(val) && val > 0) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); } else { e.target.value = projectState.totalPages; }
    } else {
      var val = parseInt(e.target.value, 10);
      if (!isNaN(val)) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); }
    }
  });

  document.addEventListener("click", function(e) {
    var target = e.target;
    var elem = target.closest("button, .btn, div, span, a");
    var txt = elem ? (elem.innerText || "").trim() : "";
    var elemId = elem ? elem.id : "";

    if (target.id === "projectTitle" || target.classList.contains("edit-project-title")) {
      renameCurrentProject();
      return;
    }

    if (txt.includes("順序変更") || elemId === "openSortModalBtn" || elemId === "sortModalBtn") {
      e.preventDefault(); e.stopPropagation();
      createAndShowSortModal();
      return;
    }

    if (txt.includes("書き出し") || txt.includes("保存 ▾") || txt.includes("Export")) {
      e.preventDefault(); e.stopPropagation();
      toggleDropdownPopover(elem, "export");
      return;
    }

    if (elemId === "sendInviteSubmitBtn" || txt.includes("招待メール送信") || txt.includes("Send Invite")) {
      e.preventDefault(); e.stopPropagation();
      var im = document.getElementById("inviteModal");
      if (im) {
        var emailInput = im.querySelector("input[type='email']") || im.querySelector("#inviteEmailInput");
        var msgInput = im.querySelector("textarea") || im.querySelector("#inviteMsgInput");
        sendInviteEmail(emailInput ? emailInput.value : "", msgInput ? msgInput.value : "");
      }
      return;
    }

    if (!target.closest("#activeDropdownPopover")) {
      var pop = document.getElementById("activeDropdownPopover");
      if(pop) pop.remove();
    }
  });

  document.addEventListener("click", function(e) {
    if(e.target.innerText && (e.target.innerText.includes("メンバー招待") || e.target.innerText.includes("Invite"))) {
      var im = document.getElementById("inviteModal");
      if (!im) {
        im = document.createElement("div"); im.id = "inviteModal"; im.className = "modal-overlay";
        im.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
        im.innerHTML = '<div style="background:#fff;padding:24px;border-radius:8px;width:350px;">' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:16px;"><b>✉️ 共同編集メンバー招待</b><span class="close-btn" style="cursor:pointer;font-size:20px;">✖</span></div>' +
          '<input type="email" id="inviteEmailInput" placeholder="メールアドレス" style="width:100%;padding:8px;margin-bottom:12px;box-sizing:border-box;">' +
          '<textarea id="inviteMsgInput" placeholder="台割の共同編集をお願いします！" style="width:100%;height:60px;padding:8px;margin-bottom:12px;box-sizing:border-box;border:1px solid #ccc;border-radius:4px;"></textarea>' +
          '<button id="sendInviteSubmitBtn" style="width:100%;padding:10px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;">招待メール送信</button>' +
        '</div>';
        document.body.appendChild(im);
      }
      im.classList.add("active"); im.style.display = "flex";
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
    }
    if(e.target.innerText && (e.target.innerText.includes("背景変更") || e.target.innerText.includes("Change BG"))) {
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
      var fileInput = document.createElement("input");
      fileInput.type = "file"; fileInput.accept = "image/*";
      fileInput.onchange = function(evt) {
        if(evt.target.files && evt.target.files.length > 0) {
          uploadCompressedImageToSupabase(evt.target.files[0], "bg_" + Date.now()).then(function(url) { projectState.bgImage = url; syncProjectToCloud(); saveAndRender(); });
        }
      };
      fileInput.click();
    }
  });

  var addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", function() {
      var d = i18nDict[currentLang] || i18nDict.ja;
      var t = prompt(d.addCardPrompt || "カード名を入力してください:", d.addCardDefault || "新規カード");
      if (t) { pushUndo(); var nc = { id: "c_" + Date.now(), title: t, page: "枠外", category: "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] }; projectState.cards.push(nc); syncCardToCloud(nc); saveAndRender(); }
    });
  }

  var editSt = document.getElementById("editStatus");
  if (editSt) {
    editSt.addEventListener("change", function(e) { 
      if (e.target.value === "__add_new_status__") {
        var newName = prompt("新しいステータス名を入力してください:");
        if (newName && newName.trim()) {
           var list = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
           list.push({ name: newName.trim(), color: "#3498db" });
           projectState.customStatuses = list; 
           syncProjectToCloud(); 
           populateStatusOptions(newName.trim());
           if(currentEditingCard) { currentEditingCard.status = newName.trim(); triggerAutoSaveCard(); }
        } else { populateStatusOptions(currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定"); }
      } else {
        triggerAutoSaveCard(); 
        populateStatusOptions(e.target.value); 
      }
    });
  }

  ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener("input", triggerAutoSaveCard); el.addEventListener("change", triggerAutoSaveCard); }
  });

  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) {
    sendBtn.addEventListener("click", function() {
      if (!currentEditingCard) return;
      var u = document.getElementById("chatUserInput").value.trim() || "担当者";
      var m = document.getElementById("chatMsgInput").value.trim();
      if (!m) return;
      var d = new Date(); var timeStr = (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + String(d.getMinutes()).padStart(2, '0');
      
      tempChatsList.push({ user: u, msg: m, time: timeStr });
      document.getElementById("chatMsgInput").value = ""; 
      renderChatThread(); triggerAutoSaveCard();

      invokeSendEmailFunction({
        type: 'update',
        project_name: projectState.title || "新冊子企画",
        title: currentEditingCard.title || "無題",
        recipient: currentUser ? currentUser.email : undefined,
        html: "<p><strong>" + u + "</strong> さんよりコメントが追加されました:</p><blockquote style=\"background:#f4f5f7;padding:8px 12px;border-left:4px solid #0066cc;\">" + m + "</blockquote>"
      });
    });
  }

  var mClose = document.getElementById("modalCloseBtn");
  if (mClose) mClose.addEventListener("click", closeModal);
  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.addEventListener("click", deleteModalCard);
}

function getAllProjectPageSlots() {
  var pages = [];
  pages.push("H1");
  var honbun = projectState.totalPages - 2;
  for (var i = 1; i <= honbun; i++) {
    pages.push(String(i));
  }
  pages.push("H4");
  return pages;
}

function createAndShowSortModal() {
  var sm = document.getElementById("sortModal");
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (!sm) {
    sm = document.createElement("div"); sm.id = "sortModal"; sm.className = "modal-overlay";
    document.body.appendChild(sm);
  }

  sm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
  
  sm.innerHTML = 
    '<div style="background:#fff;padding:24px;border-radius:8px;width:420px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
        '<h3 id="sortTitle" style="margin:0;font-size:16px;">' + d.sortModalTitle + '</h3>' +
        '<button class="close-btn" style="border:none;background:none;font-size:24px;cursor:pointer;color:#a0aec0;">&times;</button>' +
      '</div>' +
      '<p id="sortDesc" style="font-size:12px;color:#718096;margin-top:0;">' + d.sortModalDesc + '</p>' +
      '<div id="sortItemsContainer" style="flex:1;overflow-y:auto;border:1px solid #e2e8f0;border-radius:6px;padding:8px;background:#f7fafc;display:flex;flex-direction:column;"></div>' +
      '<div style="margin-top:16px;text-align:right;">' +
        '<button id="saveSortBtn" style="padding:10px 20px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;">' + d.sortSaveBtn + '</button>' +
      '</div>' +
    '</div>';

  sm.querySelector(".close-btn").onclick = function() { sm.style.display = "none"; sm.classList.remove("active"); };
  sm.querySelector("#saveSortBtn").onclick = function() { saveSortedOrder(); sm.style.display = "none"; sm.classList.remove("active"); };

  sm.style.display = "flex";
  sm.classList.add("active");
  renderSortItems();
}

function renderSortItems() {
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  
  var slots = getAllProjectPageSlots();
  var itemsList = [];

  slots.forEach(function(pageVal) {
    var cardsOnPage = (projectState.cards || []).filter(function(c) { return String(c.page) === pageVal; });
    if (cardsOnPage.length > 0) {
      cardsOnPage.forEach(function(c) { itemsList.push({ pageVal: pageVal, card: c, isBlank: false }); });
    } else {
      itemsList.push({ pageVal: pageVal, card: null, isBlank: true });
    }
  });

  tempSortItemsList = itemsList;
  renderSortItemsWithArray(tempSortItemsList);
}

function renderSortItemsWithArray(arr) {
  tempSortItemsList = arr;
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;

  arr.forEach(function(itemData, index) {
    var item = document.createElement("div");
    item.draggable = true;
    item.style.cssText = "padding:10px;margin-bottom:6px;background:#fff;border:1px solid #cbd5e0;border-radius:6px;cursor:grab;display:flex;align-items:center;gap:12px;box-shadow:0 1px 2px rgba(0,0,0,0.05);";
    
    var pageLabel = itemData.pageVal === "H1" ? (d.frontCover + "(H1)") : (itemData.pageVal === "H4" ? (d.backCover + "(H4)") : (itemData.pageVal + "P"));

    if (!itemData.isBlank && itemData.card) {
      var thumb = itemData.card.thumbnail ? ('<img src="' + itemData.card.thumbnail + '" style="width:36px;height:36px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;">') : '<div style="width:36px;height:36px;background:#edf2f7;border-radius:4px;border:1px solid #e2e8f0;"></div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + thumb + '<div style="flex:1;font-size:13px;font-weight:500;">' + (itemData.card.title || "無題") + ' <span style="color:#3182ce;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    } else {
      var emptyThumb = '<div style="width:36px;height:36px;background:#f7fafc;border:1px dashed #cbd5e0;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#a0aec0;font-size:10px;">白紙</div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + emptyThumb + '<div style="flex:1;font-size:13px;color:#a0aec0;">' + (d.emptyPageTitle || "(空白ページ)") + ' <span style="color:#718096;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    }

    item.ondragstart = function(e) { draggedSortIndex = index; item.style.opacity = "0.4"; };
    item.ondragover = function(e) { e.preventDefault(); item.style.borderTop = "3px solid #3182ce"; };
    item.ondragleave = function(e) { item.style.borderTop = "1px solid #cbd5e0"; };
    item.ondrop = function(e) {
      e.preventDefault(); item.style.borderTop = "1px solid #cbd5e0";
      if (draggedSortIndex !== null && draggedSortIndex !== index) {
        var draggedItem = tempSortItemsList.splice(draggedSortIndex, 1)[0];
        tempSortItemsList.splice(index, 0, draggedItem);
        renderSortItemsWithArray(tempSortItemsList);
      }
    };
    item.ondragend = function() { item.style.opacity = "1"; };
    container.appendChild(item);
  });
}

function saveSortedOrder() {
  pushUndo();
  var slots = getAllProjectPageSlots();
  tempSortItemsList.forEach(function(itemData, idx) {
    var assignedPage = slots[idx] || slots[slots.length - 1];
    if (!itemData.isBlank && itemData.card) {
      var targetCard = projectState.cards.find(function(pc) { return pc.id === itemData.card.id; });
      if (targetCard) targetCard.page = assignedPage;
    }
  });
  syncProjectToCloud(); saveAndRender();
}

function showConflictModal(draggedCardIds, targetPageNum, isNewFile) {
  var cm = document.getElementById("conflictModal");
  var d = i18nDict[currentLang] || i18nDict.ja;

  if (!cm) {
    cm = document.createElement("div"); cm.id = "conflictModal"; cm.className = "modal-overlay";
    cm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;";
    cm.innerHTML = 
      '<div style="background:#fff;padding:24px;border-radius:8px;width:380px;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
        '<h3 style="margin-top:0;font-size:16px;">' + d.conflictTitle + '</h3>' +
        '<p style="font-size:13px;color:#4a5568;">' + d.conflictMsg + '</p>' +
        '<div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;">' +
          '<button id="conflictShiftBtn" style="padding:10px;background:#3182ce;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.shiftOpt + '</button>' +
          '<button id="conflictSwapBtn" style="padding:10px;background:#2b6cb0;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.swapOpt + '</button>' +
          '<button id="conflictStackBtn" style="padding:10px;background:#4a5568;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.stackOpt + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(cm);
  }

  cm.style.display = "flex"; cm.classList.add("active");

  cm.querySelector("#conflictShiftBtn").onclick = function() { executeConflictResolution("shift", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictSwapBtn").onclick = function() { executeConflictResolution("swap", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictStackBtn").onclick = function() { executeConflictResolution("stack", draggedCardIds, targetPageNum); cm.style.display = "none"; };
}

function executeConflictResolution(mode, draggedCardIds, targetPageNum) {
  pushUndo();
  var targetP = parseInt(targetPageNum, 10);
  var cards = projectState.cards || [];

  if (mode === "stack") {
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "swap") {
    var existingCard = cards.find(function(x) { return String(x.page) === String(targetPageNum) && !draggedCardIds.includes(x.id); });
    var firstDragged = cards.find(function(x) { return x.id === draggedCardIds[0]; });
    var sourcePage = firstDragged ? firstDragged.page : "枠外";
    if (existingCard) existingCard.page = sourcePage;
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "shift") {
    if (!isNaN(targetP)) {
      cards.forEach(function(c) {
        var pNum = parseInt(c.page, 10);
        if (!isNaN(pNum) && pNum >= targetP && !draggedCardIds.includes(c.id)) { c.page = String(pNum + 1); }
      });
    }
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  }

  syncProjectToCloud(); saveAndRender();
}

function triggerAutoSaveCard() {
  if (!currentEditingCard) return;
  saveModalCardDataToMemory(); syncCardToCloud(currentEditingCard); saveToLocalStorage(); renderGrid();

  var saveBtn = document.getElementById("saveCardBtn") || document.querySelector("button.save-btn");
  if (saveBtn) {
    saveBtn.className = ""; 
    saveBtn.style.cssText = "background:transparent !important; border:none !important; color:#718096 !important; font-size:13px !important; box-shadow:none !important; cursor:default; pointer-events:none; padding:0; display:block; width:100%; text-align:right;";
    saveBtn.innerText = (currentLang === "en") ? "Saving..." : "自動保存中...";
    setTimeout(function() { saveBtn.innerText = (currentLang === "en") ? "✓ Saved" : "✓ 保存完了"; }, 800);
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
  
  translateModal(); renderProjectDropdown(); renderPageSelectOptions(); renderGrid(); updateUndoRedoButtons();
}

function translateModal() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var editM = document.getElementById("editModal");
  if (!editM) return;

  var labels = editM.querySelectorAll("label, div, span, b, h3");
  labels.forEach(function(l) {
     var t = l.innerText.trim();
     if (t === "タイトル・ファイル名" || t === "Title / Filename") l.innerText = d.cardTitle;
     if (t === "カテゴリ / エリア" || t === "Category") l.innerText = d.category;
     if (t === "ステータス (進行状況)" || t === "Status") l.innerText = d.status;
     if (t === "配置スタイル (重ね/見開き)" || t === "Layout Style") l.innerText = d.layoutStyle;
     if (t === "担当者" || t === "Assignee") l.innerText = d.assignee;
     if (t === "詳細メモ・指示事項" || t === "Memo / Instructions") l.innerText = d.memo;
     if (t === "チャット・コメントスレッド" || t === "Chat / Comments") l.innerText = d.chat;
     if (t === "カードの詳細編集" || t === "Card Details") l.innerText = d.editModalTitle;
  });

  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.innerText = d.deleteCard;
  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) sendBtn.innerText = d.send;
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

function renderPageSelectOptions() {
  var ps = document.getElementById("pageSelect"); if (!ps) return;
  var currentVal = projectState.totalPages || 20;
  ps.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  [16, 20].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P"; if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [24, 28, 32, 36, 40, 48].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planStandard || "(スタンダード)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [52, 60, 64, 100].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planPremium || "(プレミアム)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  
  if (![16,20,24,28,32,36,40,48,52,60,64,100].includes(currentVal)) { var opt = document.createElement("option"); opt.value = currentVal; opt.innerText = currentVal + " P"; opt.selected = true; ps.appendChild(opt); }
  var customOpt = document.createElement("option"); customOpt.value = "__custom__"; customOpt.innerText = d.addCustomPage || "+ カスタムページ数を指定..."; ps.appendChild(customOpt);
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); updateUndoRedoButtons(); }

function renderGrid() {
  renderProjectDropdown(); renderPageSelectOptions(); renderCollaborators();
  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  if (!grid) return;
  grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";
  
  var titleEl = document.getElementById("projectTitle");
  if (titleEl) {
    titleEl.innerText = projectState.title || "新冊子企画";
    titleEl.style.cursor = "pointer";
  }

  var logoEl = document.querySelector(".app-logo, .logo");
  if (logoEl) { logoEl.innerHTML = "<b style='font-size:18px;'>PageLayout</b>"; }

  if (projectState.bgImage) {
    document.body.style.backgroundImage = "url('" + projectState.bgImage + "')";
    document.body.style.backgroundSize = "cover"; document.body.style.backgroundPosition = "center";
  } else { document.body.style.backgroundImage = "none"; }

  var isRight = projectState.binding === "right";
  var honbun = projectState.totalPages - 2;
  var d = i18nDict[currentLang] || i18nDict.ja;
  var pairsData = [];
  
  if (isRight) {
    grid.style.direction = "rtl";
    pairsData.push({ labelL: d.backCover+"(H4)", labelR: d.frontCover+"(H1)", pageL: "H4", pageR: "H1", title: d.coverLabel || "表紙・裏表紙" });
    for (var i = 1; i <= honbun; i += 2) { 
      pairsData.push({ labelL: (i + 1) + " P", labelR: i + " P", pageL: String(i + 1), pageR: String(i), title: i + " - " + (i + 1) + " P" }); 
    }
  } else {
    grid.style.direction = "ltr";
    pairsData.push({ labelL: d.frontCover+"(H1)", labelR: d.backCover+"(H4)", pageL: "H1", pageR: "H4", title: d.coverLabel || "表紙・裏表紙" });
    for (var j = 1; j <= honbun; j += 2) { 
      pairsData.push({ labelL: j + " P", labelR: (j + 1) + " P", pageL: String(j), pageR: String(j + 1), title: j + " - " + (j + 1) + " P" }); 
    }
  }

  pairsData.forEach(function(p) { createPairContainer(grid, p.labelL, p.labelR, p.pageL, p.pageR, p.title); });
  if (wg) { setupDropZone(wg, "枠外"); projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); }); }
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  var container = document.createElement("div"); container.className = "pair-container";
  container.style.direction = "ltr"; 
  var header = document.createElement("div"); header.className = "pair-header"; header.innerText = pairTitle;
  var body = document.createElement("div"); body.className = "pair-body";
  body.appendChild(createPageBox(pageValL, labelL, false)); body.appendChild(createPageBox(pageValR, labelR, false));
  container.appendChild(header); container.appendChild(body); targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText, hasSpread) {
  var box = document.createElement("div"); box.className = "page-box"; box.innerHTML = '<div class="page-label">' + labelText + '</div>';
  setupDropZone(box, pageNum); projectState.cards.filter(function(c) { return c.page === pageNum; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
  return box;
}

function createCardElement(card) {
  var el = document.createElement("div"); el.className = "layout-card"; el.draggable = true; el.id = card.id;
  var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img" alt="サムネイル">') : "";
  var statusColor = getStatusColor(card.status);
  var d = i18nDict[currentLang] || i18nDict.ja;
  var dispStatus = d[card.status] || card.status;
  
  var statusHtml = card.status ? ('<span class="card-badge card-badge-status" style="background-color:' + statusColor + '; color:#fff;">' + dispStatus + '</span>') : "";
  el.innerHTML = imgHtml + '<div class="card-badges-row">' + statusHtml + '</div><div class="card-title">' + card.title + '</div>';
  
  el.addEventListener("dragstart", function(e) { selectedCardIds.clear(); selectedCardIds.add(card.id); e.dataTransfer.setData("text/plain", JSON.stringify(Array.from(selectedCardIds))); });
  el.addEventListener("click", function() { openModal(card); });
  return el;
}

function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);
  element.addEventListener("dragover", function(e) { e.preventDefault(); e.stopPropagation(); });
  element.addEventListener("drop", function(e) {
    e.preventDefault(); e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      var file = e.dataTransfer.files[0]; pushUndo();
      var isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
      var newCardId = "c_" + Date.now();
      var nc = { id: newCardId, title: file.name.replace(/\.[^/.]+$/, ""), page: pageNum, category: isPdf ? "PDF" : "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] };
      
      var existingCards = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum); });
      projectState.cards.push(nc); saveAndRender();

      uploadCompressedImageToSupabase(file, newCardId).then(function(url) {
        nc.thumbnail = url;
        if (existingCards.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
          showConflictModal([newCardId], pageNum, true);
        } else { syncCardToCloud(nc); saveAndRender(); }
      });
      return;
    }

    var rawData = e.dataTransfer.getData("text/plain"); var draggedIds = [];
    try { draggedIds = JSON.parse(rawData); } catch (err) { if (rawData) draggedIds = [rawData]; }
    if (!draggedIds.length) return;
    
    var existingCardsOnTarget = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum) && !draggedIds.includes(c.id); });

    if (existingCardsOnTarget.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
      showConflictModal(draggedIds, pageNum, false);
    } else {
      pushUndo(); var targetP = parseInt(pageNum, 10);
      draggedIds.forEach(function(id, idx) {
        var card = projectState.cards.find(function(c) { return c.id === id; });
        if (card) { if (!isNaN(targetP)) card.page = String(targetP + idx); else card.page = pageNum; syncCardToCloud(card); }
      });
      selectedCardIds.clear(); saveAndRender();
    }
  });
}

function openModal(card) {
  currentEditingCard = card; tempThumbnailBase64 = card.thumbnail || ""; tempChatsList = card.chats ? card.chats.slice() : [];
  tempLinksList = card.links ? card.links.slice() : []; tempFilesList = card.files ? card.files.slice() : [];

  var tEl = document.getElementById("editTitle"); if (tEl) tEl.value = card.title || ""; 
  var cEl = document.getElementById("editCategory"); if (cEl) cEl.value = card.category || "";
  var aEl = document.getElementById("editAssignee"); if (aEl) aEl.value = card.assignee || ""; 
  var mEl = document.getElementById("editMemo"); if (mEl) mEl.value = card.memo || ""; 
  
  if (cEl && cEl.closest(".form-group, div")) cEl.closest(".form-group, div").style.display = "none";
  if (aEl && aEl.closest(".form-group, div")) aEl.closest(".form-group, div").style.display = "none";
  
  if (mEl) {
    var memoBox = mEl.parentElement;
    var previewContainer = document.getElementById("memoImagePreviews");
    if (!previewContainer) {
      previewContainer = document.createElement("div"); previewContainer.id = "memoImagePreviews";
      previewContainer.style.cssText = "display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;";
      memoBox.insertBefore(previewContainer, mEl);
    }
    renderMemoImagePreviews();

    mEl.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "#ebf8ff"; };
    mEl.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = ""; };
    mEl.ondrop = function(e) {
      e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "";
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        Array.from(e.dataTransfer.files).forEach(function(file) {
          if (file.type.startsWith("image/")) {
            uploadCompressedImageToSupabase(file, "file_" + Date.now()).then(function(url) {
              tempFilesList.push(url); card.files = tempFilesList;
              renderMemoImagePreviews(); triggerAutoSaveCard();
            });
          }
        });
      }
    };
  }

  setupLinkAddLogic(card); setupModalImageDropZone(card); setupModalPageNavigation(card);
  var chatUser = document.getElementById("chatUserInput");
  if (chatUser && currentUser) { chatUser.value = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0]; }
  
  populateStatusOptions(card.status || "未設定"); renderChatThread();
  var editM = document.getElementById("editModal"); if (editM) editM.classList.add("active");
  
  document.querySelectorAll("#editModal button").forEach(function(b) {
    if (b.innerText && (b.innerText.includes("保存する") || b.innerText.includes("Save"))) { b.style.display = "none"; }
  });
}

function showLargeImageModal(imageUrl) {
  var viewer = document.getElementById("imageViewerModal");
  if (!viewer) {
    viewer = document.createElement("div"); viewer.id = "imageViewerModal"; viewer.className = "modal-overlay";
    viewer.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:10000; display:flex; align-items:center; justify-content:center; cursor:zoom-out;";
    viewer.innerHTML = '<div style="position:relative; max-width:90%; max-height:90%;"><img id="largeImageElement" style="max-width:100%; max-height:85vh; object-fit:contain; border-radius:6px; box-shadow:0 4px 20px rgba(0,0,0,0.5);"><span class="close-btn" style="position:absolute; top:-30px; right:-10px; color:#fff; font-size:30px; cursor:pointer;">&times;</span></div>';
    document.body.appendChild(viewer);
  }
  document.getElementById("largeImageElement").src = imageUrl;
  viewer.style.display = "flex"; viewer.classList.add("active");
}

function renderMemoImagePreviews() {
  var container = document.getElementById("memoImagePreviews"); if (!container) return;
  container.innerHTML = "";
  tempFilesList.forEach(function(url, idx) {
    if(!url) return;
    var wrapper = document.createElement("div");
    wrapper.style.cssText = "position:relative; display:inline-block; cursor:pointer;";
    var img = document.createElement("img");
    img.src = url; img.style.cssText = "width:60px; height:60px; object-fit:cover; border-radius:4px; border:1px solid #cbd5e0; transition:transform 0.1s;";
    img.title = "クリックして拡大"; img.onclick = function(e) { e.stopPropagation(); showLargeImageModal(url); };
    
    var delBtn = document.createElement("span"); delBtn.innerText = "×";
    delBtn.style.cssText = "position:absolute; top:-6px; right:-6px; background:#e74c3c; color:#fff; border-radius:50%; width:16px; height:16px; font-size:10px; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:2;";
    delBtn.onclick = function(e) {
      e.stopPropagation(); tempFilesList.splice(idx, 1);
      if(currentEditingCard) currentEditingCard.files = tempFilesList;
      renderMemoImagePreviews(); triggerAutoSaveCard();
    };
    wrapper.appendChild(img); wrapper.appendChild(delBtn); container.appendChild(wrapper);
  });
}

function setupLinkAddLogic(card) {
  var inputs = Array.from(document.querySelectorAll("#editModal input"));
  var linkNameInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("リンク名"); });
  var linkUrlInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("URL"); });
  var addBtn = Array.from(document.querySelectorAll("#editModal button, #editModal .btn")).find(function(b) { return b.innerText && (b.innerText.includes("追加") || b.innerText.includes("Add")); });

  var listContainer = document.getElementById("linksListContainer");
  if (!listContainer && linkUrlInput) {
    listContainer = document.createElement("div"); listContainer.id = "linksListContainer";
    listContainer.style.cssText = "margin-top:8px; display:flex; flex-direction:column; gap:4px;";
    linkUrlInput.closest(".form-group, div").appendChild(listContainer);
  }

  var renderLinks = function() {
    if (!listContainer) return;
    listContainer.innerHTML = "";
    tempLinksList.forEach(function(l, idx) {
      var item = document.createElement("div");
      item.style.cssText = "display:flex; align-items:center; justify-content:space-between; background:#edf2f7; padding:4px 8px; border-radius:4px; font-size:12px;";
      item.innerHTML = '<a href="' + l.url + '" target="_blank" style="color:#3182ce; text-decoration:underline;">🔗 ' + (l.title || l.url) + '</a><span style="color:#e74c3c; cursor:pointer; font-weight:bold; margin-left:8px;">×</span>';
      item.querySelector("span").onclick = function() { tempLinksList.splice(idx, 1); card.links = tempLinksList; renderLinks(); triggerAutoSaveCard(); };
      listContainer.appendChild(item);
    });
  };

  if (addBtn) {
    addBtn.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var title = linkNameInput ? linkNameInput.value.trim() : ""; var url = linkUrlInput ? linkUrlInput.value.trim() : "";
      if (!url) return; if (!url.startsWith("http")) url = "https://" + url;
      tempLinksList.push({ title: title || url, url: url }); card.links = tempLinksList;
      if (linkNameInput) linkNameInput.value = ""; if (linkUrlInput) linkUrlInput.value = "";
      renderLinks(); triggerAutoSaveCard();
    };
  }
  renderLinks();
}

function renderModalPreviewImage(card) {
  var previewContainer = document.getElementById("thumbPreviewContainer"); if (!previewContainer) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (card && card.thumbnail) { previewContainer.innerHTML = '<img src="' + card.thumbnail + '" style="width:100%; height:100%; object-fit:contain; border-radius:4px; cursor:pointer;" alt="プレビュー" title="クリックして拡大">'; } 
  else { previewContainer.innerHTML = '<span class="thumb-placeholder">' + (d.dropPlaceholder || "画像・PDFをドラッグ＆ドロップ") + '</span>'; }
}

function setupModalImageDropZone(card) {
  var dropzone = document.getElementById("thumbDropzone"); var fileInput = document.getElementById("thumbFileInput");
  if (!dropzone) return;
  renderModalPreviewImage(card);
  dropzone.onclick = function(e) { 
    if(e.target.id === 'removeThumbBtn') return; 
    if(card && card.thumbnail && e.target.tagName === 'IMG') { showLargeImageModal(card.thumbnail); return; }
    if (fileInput) fileInput.click(); 
  };
  if (fileInput) { fileInput.onchange = function(e) { if (e.target.files && e.target.files.length > 0) handleModalFileUpload(e.target.files[0], card); }; }
  dropzone.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "#ebf8ff"; };
  dropzone.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; };
  dropzone.ondrop = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; if (e.dataTransfer.files && e.dataTransfer.files.length > 0) handleModalFileUpload(e.dataTransfer.files[0], card); };
}

function handleModalFileUpload(file, card) {
  uploadCompressedImageToSupabase(file, card.id).then(function(base64Url) { card.thumbnail = base64Url; setupModalImageDropZone(card); triggerAutoSaveCard(); });
}

function getPageSortValue(pageStr) {
  if (!pageStr) return 9999;
  var p = String(pageStr).toUpperCase();
  if (p === "H1" || p === "表紙") return -2; if (p === "H2" || p === "表紙裏") return -1;
  if (p === "H3" || p === "裏表紙裏") return 9997; if (p === "H4" || p === "裏表紙") return 9998;
  if (p === "枠外") return 10000; if (p === "中止") return 10001;
  var num = parseInt(p, 10); return isNaN(num) ? 9999 : num;
}

function setupModalPageNavigation(currentCard) {
  var prevBtn = document.getElementById("prevPageBtn") || document.querySelector(".left-arrow"); 
  var nextBtn = document.getElementById("nextPageBtn") || document.querySelector(".right-arrow");
  var allCards = projectState.cards || [];
  var sortedCards = allCards.slice().sort(function(a, b) { return getPageSortValue(a.page) - getPageSortValue(b.page); });
  var currentIndex = sortedCards.findIndex(function(c) { return c.id === currentCard.id; });
  if (currentIndex === -1) return;
  var len = sortedCards.length; var isRightBinding = projectState.binding === "right";

  if (prevBtn) {
    var newPrev = prevBtn.cloneNode(true); prevBtn.parentNode.replaceChild(newPrev, prevBtn);
    newPrev.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var nextIndex = isRightBinding ? (currentIndex + 1) % len : (currentIndex - 1 + len) % len;
      saveModalCardDataToMemory(); openModal(sortedCards[nextIndex]);
    };
  }
  if (nextBtn) {
    var newNext = nextBtn.cloneNode(true); nextBtn.parentNode.replaceChild(newNext, nextBtn);
    newNext.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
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
  } else {
    var d = i18nDict[currentLang] || i18nDict.ja;
    b.innerHTML = '<span style="font-size:11px;color:#a0aec0;text-align:center;">' + (d.statusUnset==="Unset" ? "No comments" : "コメントなし") + '</span>'; 
  }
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
  targetCard.chats = tempChatsList; targetCard.links = tempLinksList; targetCard.files = tempFilesList;
}

function closeModal() { var editM = document.getElementById("editModal"); if (editM) editM.classList.remove("active"); currentEditingCard = null; }
function deleteModalCard() {
  if (!currentEditingCard) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (confirm(d.confirmDeleteCard || "このカードを削除しますか？")) { deleteCardFromCloud(currentEditingCard.id); projectState.cards = projectState.cards.filter(function(c) { return c.id !== currentEditingCard.id; }); closeModal(); saveAndRender(); }
}

// 🌟 Supabase Edge Functions (send-email) 呼び出し用共通関数
function invokeSendEmailFunction(payload) {
  var client = getSupabaseClient();
  if (!client) {
    console.warn("Supabase client is not initialized.");
    return Promise.resolve({ success: false, error: "Supabase Client 未初期化" });
  }
  return client.functions.invoke('send-email', {
    body: payload
  }).then(function(res) {
    if (res.error) {
      console.error("Edge Function Invoke Error:", res.error);
      return { success: false, error: res.error.message || res.error };
    }
    return res.data || { success: true };
  }).catch(function(err) {
    console.error("Edge Function Call Exception:", err);
    return { success: false, error: err.message || err };
  });
}  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:",
    leftBinding: "Left-to-Right (Catalogs, Pamphlets)", 
    rightBinding: "Right-to-Left (Vertical, Books, Reports)",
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
    save: "Saving...", cancel: "Cancel", sendInvite: "Send Invite",
    frontCover: "Front Cover", backCover: "Back Cover", spreadLabel: "", youOwner: "You (Owner)",
    statusUnset: "Unset", statusRough: "Rough", status1st: "1st Check",
    status2nd: "Revising", statusCheck: "Done", statusDone: "Approved",
    sortModalTitle: "Sort Pages", sortModalDesc: "Drag and drop to reorder pages (including empty pages).",
    sortSaveBtn: "Save Order", emptyPageTitle: "(Empty Page)",
    menuExport: "Export ▾", menuTools: "Tools ▾",
    addNewProj: "+ New Project...", planStandard: "(Standard)",
    planPremium: "(Premium)", addCustomPage: "+ Custom Pages...",
    addCardPrompt: "Enter Card Name:", addCardDefault: "New Card",
    newProjectPrompt: "Enter New Project Name:", newProjectDefault: "New Project",
    renameProjectPrompt: "Change Project Title:", confirmDeleteCard: "Delete this card?",
    conflictTitle: "Conflict Resolution",
    conflictMsg: "There is already a card on this page.",
    shiftOpt: "Shift remaining pages", swapOpt: "Swap card locations",
    stackOpt: "Stack together"
  }
};

var currentLang = "ja";

var defaultCustomStatuses = [
  { name: "未設定", color: "#a0aec0" }, { name: "ラフ", color: "#f1c40f" },
  { name: "初校", color: "#3498db" }, { name: "再校", color: "#e74c3c" },
  { name: "責了", color: "#2ecc71" }, { name: "校了", color: "#9b59b6" }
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
var tempSortItemsList = []; var draggedSortIndex = null;

document.addEventListener("DOMContentLoaded", function() {
  loadFromLocalStorage();
  
  document.querySelectorAll(".dropdown-menu").forEach(function(m) { m.remove(); });
  document.querySelectorAll("span, i, a, div").forEach(function(e) {
    if (e.innerText && e.innerText.trim() === "✏️") e.remove();
  });

  initEvents(); 
  initModalBackdropEvents();
  updateUndoRedoButtons(); 

  var client = getSupabaseClient();
  if (client) {
    client.auth.onAuthStateChange(function(event, session) {
      if (session && session.user) {
        currentUser = session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
      } else if (event === 'SIGNED_OUT' || (!session && !window.location.hash.includes('access_token'))) {
        showLoginModal(); saveAndRender();
      }
    });
    client.auth.getSession().then(function(res) {
      if (res.data && res.data.session) {
        currentUser = res.data.session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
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
  document.addEventListener("click", function(e) {
    if (e.target.classList.contains("modal-backdrop") || e.target.classList.contains("modal-overlay") || e.target.id === "inviteModal" || e.target.id === "sortModal" || e.target.id === "editModal" || e.target.id === "imageViewerModal" || e.target.id === "conflictModal") {
      e.target.classList.remove("active"); e.target.style.display = "none";
      if(e.target.id === "editModal") currentEditingCard = null;
    }
    if (e.target.closest(".close-btn") || e.target.closest(".modal-close") || e.target.innerText === "×" || e.target.innerText === "✖") {
      var modal = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (modal) { modal.classList.remove("active"); modal.style.display = "none"; if(modal.id === "editModal") currentEditingCard = null; }
    }
    if (e.target.innerText && e.target.innerText.includes("キャンセル")) {
      var m = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (m) { m.classList.remove("active"); m.style.display = "none"; }
    }
  });
}

function showLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.add("active"); lm.style.display = "flex"; } }
function hideLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.remove("active"); lm.style.display = "none"; } }

function initAuthEvents() { /* 認証初期化 */ }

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
      if (p.collaborators) {
        try { projectState.collaborators = typeof p.collaborators === 'string' ? JSON.parse(p.collaborators) : p.collaborators; } catch(e){}
      }
      if (p.custom_statuses) {
        try { projectState.customStatuses = typeof p.custom_statuses === 'string' ? JSON.parse(p.custom_statuses) : p.custom_statuses; } catch(e){}
      }
    }
    return client.from('cards').select('*').eq('project_id', projectState.id).then(function(cRes) {
      if (cRes.data && cRes.data.length > 0) {
        var localCards = projectState.cards || [];
        projectState.cards = cRes.data.map(function(c) {
          var existing = localCards.find(function(lc) { return lc.id === c.id; }) || {};
          
          var parsedFiles = c.files || [];
          var parsedLinks = c.links || [];
          var parsedChats = c.chats || [];
          if (typeof c.files === 'string') try { parsedFiles = JSON.parse(c.files); } catch(e){}
          if (typeof c.links === 'string') try { parsedLinks = JSON.parse(c.links); } catch(e){}
          if (typeof c.chats === 'string') try { parsedChats = JSON.parse(c.chats); } catch(e){}

          return {
            id: c.id, title: c.title || existing.title || "無題", page: c.page || existing.page || "枠外", 
            category: c.category || existing.category || "未設定", status: c.status || existing.status || "未設定",
            layoutType: c.layout_type || existing.layoutType || "normal", assignee: c.assignee || existing.assignee || "", 
            memo: c.memo || existing.memo || "", thumbnail: c.thumbnail_url || existing.thumbnail || "",
            files: parsedFiles, links: parsedLinks, chats: parsedChats
          };
        });
      }
    });
  }).catch(function(err){ console.warn("Cloud Fetch Warn:", err); });
}

function subscribeToCloudChanges() {
  var client = getSupabaseClient(); if (!client) return;
  client.removeAllChannels();
  client.channel('realtime_all_' + projectState.id).on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() { 
    fetchProjectAndCardsFromCloud().then(function() { 
      saveAndRender(); 
      if(currentEditingCard) {
        var updatedCard = projectState.cards.find(function(c) { return c.id === currentEditingCard.id; });
        if(updatedCard) {
          tempFilesList = updatedCard.files || [];
          tempLinksList = updatedCard.links || [];
          renderMemoImagePreviews();
        }
      }
    }); 
  }).subscribe();
}

function syncAllCardsToCloudWithDetails() {
  var client = getSupabaseClient(); if (!client) return Promise.resolve({ success: false });
  var uId = currentUser ? currentUser.id : "43845eac-f74e-a47b-a56c-e2c6547a8b37";

  return client.from('projects').upsert({ 
    id: projectState.id, user_id: uId, title: projectState.title, total_pages: projectState.totalPages, 
    binding: projectState.binding, bg_image: projectState.bgImage,
    collaborators: projectState.collaborators || [],
    custom_statuses: projectState.customStatuses || defaultCustomStatuses
  }).then(function(pRes) {
    if (pRes.error) console.warn("Project Sync Error:", pRes.error.message);
    if (!projectState.cards || projectState.cards.length === 0) return { success: true };
    var cardRecords = projectState.cards.map(function(c) { 
      return { 
        id: c.id, project_id: projectState.id, title: c.title || "無題", 
        page: String(c.page || "枠外"), status: c.status || "未設定",
        memo: c.memo || "", thumbnail_url: c.thumbnail || "",
        files: c.files || [],
        links: c.links || [],
        chats: c.chats || []
      }; 
    });
    return client.from('cards').upsert(cardRecords).then(function(cRes) {
      if (cRes.error) console.warn("Cards Sync Error:", cRes.error.message);
      return { success: true }; 
    }).catch(function(err){ console.warn("Cards Sync Exception:", err); });
  }).catch(function(err){ console.warn("Projects Sync Exception:", err); });
}

function syncProjectToCloud() { syncAllCardsToCloudWithDetails(); }
function syncCardToCloud(c) { syncAllCardsToCloudWithDetails(); }
function deleteCardFromCloud(id) { var client = getSupabaseClient(); if (client) client.from('cards').delete().eq('id', id).catch(function(){}); }

function processFileToFastThumbnail(file, maxPx, quality, cb) {
  if (!file) return cb("");
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var cv = document.createElement("canvas"); 
      var w = img.width, h = img.height;
      if (w > maxPx || h > maxPx) {
        if (w > h) { h = Math.round(h * maxPx / w); w = maxPx; }
        else { w = Math.round(w * maxPx / h); h = maxPx; }
      }
      cv.width = w; cv.height = h;
      var ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      cb(cv.toDataURL("image/jpeg", quality));
    };
    img.onerror = function() { cb(""); };
    img.src = e.target.result;
  };
  reader.onerror = function() { cb(""); };
  reader.readAsDataURL(file);
}

function uploadCompressedImageToSupabase(file, cardId) {
  return new Promise(function(resolve) { processFileToFastThumbnail(file, 800, 0.65, function(base64) { resolve(base64); }); });
}

function getStatusList() { return projectState.customStatuses || defaultCustomStatuses; }

function getStatusColor(statusName) {
  var list = getStatusList();
  var found = list.find(function(s) { return (typeof s === 'object') ? (s.name === statusName) : (s === statusName); });
  if (found && typeof found === 'object' && found.color) return found.color;
  return "#718096";
}

function populateStatusOptions(selVal) {
  var s = document.getElementById("editStatus"); if (!s) return;
  s.innerHTML = "";
  var list = getStatusList();
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  list.forEach(function(stObj) {
    var name = typeof stObj === 'object' ? stObj.name : stObj;
    var o = document.createElement("option"); o.value = name; o.innerText = d[name] || name;
    if (name === selVal) o.selected = true; s.appendChild(o);
  });

  var addOpt = document.createElement("option");
  addOpt.value = "__add_new_status__";
  addOpt.innerText = "+ 新規ステータス追加...";
  s.appendChild(addOpt);

  var currentColor = getStatusColor(selVal);
  s.style.backgroundColor = (selVal === "未設定") ? "#fff" : currentColor;
  s.style.color = (selVal === "未設定") ? "#2d3748" : "#fff";
  s.style.fontWeight = "bold";

  var existingPalette = document.getElementById("miniColorPalette");
  if(existingPalette) existingPalette.remove();

  var palette = document.createElement("div");
  palette.id = "miniColorPalette";
  palette.style.cssText = "display:flex; flex-wrap:wrap; width:220px; gap:6px; margin-top:8px;";
  
  var colors = ["#2ecc71", "#f1c40f", "#f39c12", "#ff6b81", "#a29bfe", "#54a0ff", "#48dbfb", "#8dc63f", "#e056fd", "#7f8c8d"];

  colors.forEach(function(c) {
    var dot = document.createElement("div");
    dot.style.cssText = "width:32px; height:24px; border-radius:4px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:bold; background-color:" + c + "; transition:transform 0.1s;";
    
    if (c === currentColor && selVal !== "未設定") {
      dot.innerHTML = "✓";
      dot.style.boxShadow = "0 0 0 2px #fff, 0 0 0 2px " + c;
    }
    
    dot.onclick = function(e) {
      e.stopPropagation();
      if(selVal === "未設定") return;
      
      var stList = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
      var st = stList.find(function(x) { return x.name === selVal; });
      if(st) { st.color = c; } 
      else { stList.push({ name: selVal, color: c }); }
      
      projectState.customStatuses = stList;
      syncProjectToCloud();
      populateStatusOptions(selVal); 
      saveAndRender(); 
      triggerAutoSaveCard();
    };
    dot.onmouseover = function() { dot.style.transform = "scale(1.1)"; };
    dot.onmouseout = function() { dot.style.transform = "scale(1)"; };
    palette.appendChild(dot);
  });
  
  s.parentNode.appendChild(palette);
}

function pushUndo() { undoStack.push(JSON.stringify(projectState)); redoStack = []; updateUndoRedoButtons(); }
function performUndo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(undoStack.pop());
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}
function performRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(redoStack.pop()));
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}

function updateUndoRedoButtons() {
  var allBtns = Array.from(document.querySelectorAll("button, .btn, span, a, div"));
  var uBtn = document.getElementById("undoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("戻る"); });
  var rBtn = document.getElementById("redoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("進む"); });
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (uBtn) {
    uBtn.id = "undoBtn"; uBtn.innerText = d.undo + " (" + undoStack.length + ")"; uBtn.onclick = performUndo;
    if (undoStack.length > 0) { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold; margin-right:8px;"; } 
    else { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default; margin-right:8px;"; }
  }
  if (rBtn) {
    rBtn.id = "redoBtn"; rBtn.innerText = d.redo + " (" + redoStack.length + ")"; rBtn.onclick = performRedo;
    if (redoStack.length > 0) { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold;"; } 
    else { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default;"; }
  }
}

function exportToPdf() { window.print(); }
function exportToJpg() {
  var grid = document.getElementById("daiwariGrid") || document.body;
  if (window.html2canvas) {
    html2canvas(grid).then(function(canvas) {
      var link = document.createElement('a');
      link.download = (projectState.title || 'PageLayout') + '.jpg';
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
    });
  } else { window.print(); }
}

function toggleDropdownPopover(targetBtn, menuType) {
  var existing = document.getElementById("activeDropdownPopover");
  if (existing) {
    var same = existing.dataset.type === menuType;
    existing.remove();
    if (same) return;
  }

  var rect = targetBtn.getBoundingClientRect();
  var menu = document.createElement("div");
  menu.id = "activeDropdownPopover";
  menu.dataset.type = menuType;
  menu.style.cssText = "position:fixed; top:" + (rect.bottom + 4) + "px; left:" + rect.left + "px; background:#fff; border:1px solid #cbd5e0; border-radius:8px; box-shadow:0 10px 25px rgba(0,0,0,0.15); z-index:10000; display:flex; flex-direction:column; min-width:160px; overflow:hidden; padding:4px 0;";

  var d = i18nDict[currentLang] || i18nDict.ja;
  var items = [
    { label: "📄 " + d.exportPdf, action: exportToPdf },
    { label: "🖼️ " + d.exportJpg, action: exportToJpg },
    { label: "💾 " + d.exportJson, action: exportProjectJson },
    { label: "📂 " + d.importJson, action: importProjectJson }
  ];

  items.forEach(function(it) {
    var row = document.createElement("div");
    row.style.cssText = "padding:10px 16px; font-size:13px; color:#2d3748; cursor:pointer; transition:background 0.1s;";
    row.innerText = it.label;
    row.onmouseover = function() { row.style.background = "#ebf8ff"; };
    row.onmouseout = function() { row.style.background = "#fff"; };
    row.onclick = function(e) {
      e.stopPropagation();
      menu.remove();
      it.action();
    };
    menu.appendChild(row);
  });

  document.body.appendChild(menu);
}

function exportProjectJson() {
  var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectState, null, 2));
  var downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", (projectState.title || "pagelayout") + ".json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function importProjectJson() {
  var fileInput = document.createElement("input");
  fileInput.type = "file"; fileInput.accept = ".json";
  fileInput.onchange = function(e) {
    if (e.target.files && e.target.files[0]) {
      var reader = new FileReader();
      reader.onload = function(evt) {
        try {
          var imported = JSON.parse(evt.target.result);
          if (imported && imported.id) {
            pushUndo();
            projectState = imported;
            syncProjectToCloud();
            saveAndRender();
            alert("JSONファイルからプロジェクトを復元しました！");
          }
        } catch(err) { alert("JSONファイルの読み込みに失敗しました。"); }
      };
      reader.readAsText(e.target.files[0]);
    }
  };
  fileInput.click();
}

function renameCurrentProject() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var newTitle = prompt(d.renameProjectPrompt || "プロジェクト名を変更:", projectState.title || "新冊子企画");
  if (newTitle && newTitle.trim()) {
    pushUndo();
    projectState.title = newTitle.trim();
    syncProjectToCloud();
    saveAndRender();
  }
}

// 🌟 メンバー招待送信 & 共同編集メンバー自動追加
function sendInviteEmail(email, message) {
  if (!email || !email.includes("@")) return alert("有効なメールアドレスを入力してください。");

  var projSelectEl = document.querySelector('#projectSelect option:checked');
  var currentProjectName = (projSelectEl ? projSelectEl.text : null) || projectState.title || 'new test';

  var im = document.getElementById("inviteModal");
  if (im) { im.style.display = "none"; im.classList.remove("active"); }

  invokeSendEmailFunction({
    to_email: email,
    type: 'invite',
    project_name: currentProjectName,
    html: message ? ("<p>" + message + "</p>") : undefined
  }).then(function(res) {
    if (res && res.error) {
      console.error('招待メール送信エラー:', res.error);
      alert('招待メール送信エラー: ' + (res.error.message || res.error));
    } else {
      alert('招待メールを送信しました！');

      pushUndo();
      if (!projectState.collaborators) {
        projectState.collaborators = [];
      }
      var existingIndex = projectState.collaborators.findIndex(function(c) { return c.email === email; });
      if (existingIndex === -1) {
        var defaultName = email.split('@')[0];
        projectState.collaborators.push({
          email: email,
          name: defaultName
        });
        syncProjectToCloud();
        saveAndRender();
      }
    }
  });
}

// 🌟 共同編集メンバー一覧の表示・名前変更・削除機能
function renderCollaborators() {
  var memberListContainer = document.getElementById("memberList");
  if (!memberListContainer) return;
  memberListContainer.innerHTML = "";

  var collabs = projectState.collaborators || [];
  if (collabs.length === 0) {
    collabs = [{ email: "owner@co.com", name: "あなた (作成者)" }];
    projectState.collaborators = collabs;
  }

  collabs.forEach(function(member, index) {
    var tag = document.createElement("div");
    tag.className = "member-tag";
    tag.style.cssText = "background:#e6f7ff; color:#0079bf; font-weight:bold; font-size:12px; padding:4px 10px; border-radius:12px; border:1px solid #bae7ff; display:inline-flex; align-items:center; gap:6px; cursor:pointer; margin-right:6px; margin-bottom:6px;";
    
    var nameSpan = document.createElement("span");
    nameSpan.innerText = "👤 " + (member.name || member.email);
    nameSpan.title = "クリックして名前を変更";
    nameSpan.onclick = function() {
      var newName = prompt("メンバーの名前を変更:", member.name || member.email);
      if (newName && newName.trim() !== "") {
        pushUndo();
        member.name = newName.trim();
        syncProjectToCloud();
        saveAndRender();
      }
    };

    var removeBtn = document.createElement("button");
    removeBtn.className = "remove-member-btn";
    removeBtn.innerText = "×";
    removeBtn.title = "メンバーを削除";
    removeBtn.style.cssText = "color:#ff4757; border:none; background:none; font-weight:bold; cursor:pointer; font-size:12px; margin-left:4px;";
    removeBtn.onclick = function(e) {
      e.stopPropagation();
      if (confirm("「" + (member.name || member.email) + "」を共同編集メンバーから削除しますか？")) {
        pushUndo();
        projectState.collaborators.splice(index, 1);
        syncProjectToCloud();
        saveAndRender();
      }
    };

    tag.appendChild(nameSpan);
    tag.appendChild(removeBtn);
    memberListContainer.appendChild(tag);
  });
}

function initEvents() {
  var langSel = document.getElementById("langSelect");
  if (langSel) langSel.addEventListener("change", function(e) { applyLanguage(e.target.value); });

  var ps = document.getElementById("projectSelect");
  if (ps) {
    ps.addEventListener("change", function(e) {
      if (e.target.value === "__add_new_project__") {
        var d = i18nDict[currentLang] || i18nDict.ja;
        var pTitle = prompt(d.newProjectPrompt || "新プロジェクト名を入力してください:", d.newProjectDefault || "新冊子企画");
        if (pTitle && pTitle.trim() !== "") {
          var newProj = { id: "proj_" + Date.now(), title: pTitle.trim(), totalPages: 20, binding: "right", bgImage: "", collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: defaultCustomStatuses.slice(), cards: [] };
          allProjectsStore.projects.push(newProj); allProjectsStore.currentProjectId = newProj.id; projectState = newProj; syncProjectToCloud(); saveAndRender();
        } else { ps.value = allProjectsStore.currentProjectId; }
      } else {
        allProjectsStore.currentProjectId = e.target.value; projectState = allProjectsStore.projects.find(function(p) { return p.id === e.target.value; }) || allProjectsStore.projects[0];
        fetchProjectAndCardsFromCloud(); saveAndRender();
      }
    });
  }

  var bindSel = document.getElementById("bindingSelect");
  if (bindSel) {
    var d = i18nDict[currentLang] || i18nDict.ja;
    if(bindSel.options && bindSel.options.length >= 2) {
      bindSel.options[0].text = d.rightBinding;
      bindSel.options[1].text = d.leftBinding;
    }
    bindSel.addEventListener("change", function(e) { pushUndo(); projectState.binding = e.target.value; syncProjectToCloud(); saveAndRender(); });
  }

  var pageSel = document.getElementById("pageSelect");
  if (pageSel) pageSel.addEventListener("change", function(e) {
    if (e.target.value === "__custom__") {
      var val = parseInt(prompt("総ページ数を入力してください (例: 120)", projectState.totalPages), 10);
      if (!isNaN(val) && val > 0) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); } else { e.target.value = projectState.totalPages; }
    } else {
      var val = parseInt(e.target.value, 10);
      if (!isNaN(val)) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); }
    }
  });

  document.addEventListener("click", function(e) {
    var target = e.target;
    var elem = target.closest("button, .btn, div, span, a");
    var txt = elem ? (elem.innerText || "").trim() : "";
    var elemId = elem ? elem.id : "";

    if (target.id === "projectTitle" || target.classList.contains("edit-project-title")) {
      renameCurrentProject();
      return;
    }

    if (txt.includes("順序変更") || elemId === "openSortModalBtn" || elemId === "sortModalBtn") {
      e.preventDefault(); e.stopPropagation();
      createAndShowSortModal();
      return;
    }

    if (txt.includes("書き出し") || txt.includes("保存 ▾") || txt.includes("Export")) {
      e.preventDefault(); e.stopPropagation();
      toggleDropdownPopover(elem, "export");
      return;
    }

    if (elemId === "sendInviteSubmitBtn" || txt.includes("招待メール送信") || txt.includes("Send Invite")) {
      e.preventDefault(); e.stopPropagation();
      var im = document.getElementById("inviteModal");
      if (im) {
        var emailInput = im.querySelector("input[type='email']") || im.querySelector("#inviteEmailInput");
        var msgInput = im.querySelector("textarea") || im.querySelector("#inviteMsgInput");
        sendInviteEmail(emailInput ? emailInput.value : "", msgInput ? msgInput.value : "");
      }
      return;
    }

    if (!target.closest("#activeDropdownPopover")) {
      var pop = document.getElementById("activeDropdownPopover");
      if(pop) pop.remove();
    }
  });

  document.addEventListener("click", function(e) {
    if(e.target.innerText && (e.target.innerText.includes("メンバー招待") || e.target.innerText.includes("Invite"))) {
      var im = document.getElementById("inviteModal");
      if (!im) {
        im = document.createElement("div"); im.id = "inviteModal"; im.className = "modal-overlay";
        im.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
        im.innerHTML = '<div style="background:#fff;padding:24px;border-radius:8px;width:350px;">' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:16px;"><b>✉️ 共同編集メンバー招待</b><span class="close-btn" style="cursor:pointer;font-size:20px;">✖</span></div>' +
          '<input type="email" id="inviteEmailInput" placeholder="メールアドレス" style="width:100%;padding:8px;margin-bottom:12px;box-sizing:border-box;">' +
          '<textarea id="inviteMsgInput" placeholder="台割の共同編集をお願いします！" style="width:100%;height:60px;padding:8px;margin-bottom:12px;box-sizing:border-box;border:1px solid #ccc;border-radius:4px;"></textarea>' +
          '<button id="sendInviteSubmitBtn" style="width:100%;padding:10px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;">招待メール送信</button>' +
        '</div>';
        document.body.appendChild(im);
      }
      im.classList.add("active"); im.style.display = "flex";
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
    }
    if(e.target.innerText && (e.target.innerText.includes("背景変更") || e.target.innerText.includes("Change BG"))) {
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
      var fileInput = document.createElement("input");
      fileInput.type = "file"; fileInput.accept = "image/*";
      fileInput.onchange = function(evt) {
        if(evt.target.files && evt.target.files.length > 0) {
          uploadCompressedImageToSupabase(evt.target.files[0], "bg_" + Date.now()).then(function(url) { projectState.bgImage = url; syncProjectToCloud(); saveAndRender(); });
        }
      };
      fileInput.click();
    }
  });

  var addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", function() {
      var d = i18nDict[currentLang] || i18nDict.ja;
      var t = prompt(d.addCardPrompt || "カード名を入力してください:", d.addCardDefault || "新規カード");
      if (t) { pushUndo(); var nc = { id: "c_" + Date.now(), title: t, page: "枠外", category: "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] }; projectState.cards.push(nc); syncCardToCloud(nc); saveAndRender(); }
    });
  }

  var editSt = document.getElementById("editStatus");
  if (editSt) {
    editSt.addEventListener("change", function(e) { 
      if (e.target.value === "__add_new_status__") {
        var newName = prompt("新しいステータス名を入力してください:");
        if (newName && newName.trim()) {
           var list = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
           list.push({ name: newName.trim(), color: "#3498db" });
           projectState.customStatuses = list; 
           syncProjectToCloud(); 
           populateStatusOptions(newName.trim());
           if(currentEditingCard) { currentEditingCard.status = newName.trim(); triggerAutoSaveCard(); }
        } else { populateStatusOptions(currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定"); }
      } else {
        triggerAutoSaveCard(); 
        populateStatusOptions(e.target.value); 
      }
    });
  }

  ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener("input", triggerAutoSaveCard); el.addEventListener("change", triggerAutoSaveCard); }
  });

  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) {
    sendBtn.addEventListener("click", function() {
      if (!currentEditingCard) return;
      var u = document.getElementById("chatUserInput").value.trim() || "担当者";
      var m = document.getElementById("chatMsgInput").value.trim();
      if (!m) return;
      var d = new Date(); var timeStr = (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + String(d.getMinutes()).padStart(2, '0');
      
      tempChatsList.push({ user: u, msg: m, time: timeStr });
      document.getElementById("chatMsgInput").value = ""; 
      renderChatThread(); triggerAutoSaveCard();

      invokeSendEmailFunction({
        type: 'update',
        project_name: projectState.title || "新冊子企画",
        title: currentEditingCard.title || "無題",
        recipient: currentUser ? currentUser.email : undefined,
        html: "<p><strong>" + u + "</strong> さんよりコメントが追加されました:</p><blockquote style=\"background:#f4f5f7;padding:8px 12px;border-left:4px solid #0066cc;\">" + m + "</blockquote>"
      });
    });
  }

  var mClose = document.getElementById("modalCloseBtn");
  if (mClose) mClose.addEventListener("click", closeModal);
  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.addEventListener("click", deleteModalCard);
}

function getAllProjectPageSlots() {
  var pages = [];
  pages.push("H1");
  var honbun = projectState.totalPages - 2;
  for (var i = 1; i <= honbun; i++) {
    pages.push(String(i));
  }
  pages.push("H4");
  return pages;
}

function createAndShowSortModal() {
  var sm = document.getElementById("sortModal");
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (!sm) {
    sm = document.createElement("div"); sm.id = "sortModal"; sm.className = "modal-overlay";
    document.body.appendChild(sm);
  }

  sm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
  
  sm.innerHTML = 
    '<div style="background:#fff;padding:24px;border-radius:8px;width:420px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
        '<h3 id="sortTitle" style="margin:0;font-size:16px;">' + d.sortModalTitle + '</h3>' +
        '<button class="close-btn" style="border:none;background:none;font-size:24px;cursor:pointer;color:#a0aec0;">&times;</button>' +
      '</div>' +
      '<p id="sortDesc" style="font-size:12px;color:#718096;margin-top:0;">' + d.sortModalDesc + '</p>' +
      '<div id="sortItemsContainer" style="flex:1;overflow-y:auto;border:1px solid #e2e8f0;border-radius:6px;padding:8px;background:#f7fafc;display:flex;flex-direction:column;"></div>' +
      '<div style="margin-top:16px;text-align:right;">' +
        '<button id="saveSortBtn" style="padding:10px 20px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;">' + d.sortSaveBtn + '</button>' +
      '</div>' +
    '</div>';

  sm.querySelector(".close-btn").onclick = function() { sm.style.display = "none"; sm.classList.remove("active"); };
  sm.querySelector("#saveSortBtn").onclick = function() { saveSortedOrder(); sm.style.display = "none"; sm.classList.remove("active"); };

  sm.style.display = "flex";
  sm.classList.add("active");
  renderSortItems();
}

function renderSortItems() {
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  
  var slots = getAllProjectPageSlots();
  var itemsList = [];

  slots.forEach(function(pageVal) {
    var cardsOnPage = (projectState.cards || []).filter(function(c) { return String(c.page) === pageVal; });
    if (cardsOnPage.length > 0) {
      cardsOnPage.forEach(function(c) { itemsList.push({ pageVal: pageVal, card: c, isBlank: false }); });
    } else {
      itemsList.push({ pageVal: pageVal, card: null, isBlank: true });
    }
  });

  tempSortItemsList = itemsList;
  renderSortItemsWithArray(tempSortItemsList);
}

function renderSortItemsWithArray(arr) {
  tempSortItemsList = arr;
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;

  arr.forEach(function(itemData, index) {
    var item = document.createElement("div");
    item.draggable = true;
    item.style.cssText = "padding:10px;margin-bottom:6px;background:#fff;border:1px solid #cbd5e0;border-radius:6px;cursor:grab;display:flex;align-items:center;gap:12px;box-shadow:0 1px 2px rgba(0,0,0,0.05);";
    
    var pageLabel = itemData.pageVal === "H1" ? (d.frontCover + "(H1)") : (itemData.pageVal === "H4" ? (d.backCover + "(H4)") : (itemData.pageVal + "P"));

    if (!itemData.isBlank && itemData.card) {
      var thumb = itemData.card.thumbnail ? ('<img src="' + itemData.card.thumbnail + '" style="width:36px;height:36px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;">') : '<div style="width:36px;height:36px;background:#edf2f7;border-radius:4px;border:1px solid #e2e8f0;"></div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + thumb + '<div style="flex:1;font-size:13px;font-weight:500;">' + (itemData.card.title || "無題") + ' <span style="color:#3182ce;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    } else {
      var emptyThumb = '<div style="width:36px;height:36px;background:#f7fafc;border:1px dashed #cbd5e0;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#a0aec0;font-size:10px;">白紙</div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + emptyThumb + '<div style="flex:1;font-size:13px;color:#a0aec0;">' + (d.emptyPageTitle || "(空白ページ)") + ' <span style="color:#718096;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    }

    item.ondragstart = function(e) { draggedSortIndex = index; item.style.opacity = "0.4"; };
    item.ondragover = function(e) { e.preventDefault(); item.style.borderTop = "3px solid #3182ce"; };
    item.ondragleave = function(e) { item.style.borderTop = "1px solid #cbd5e0"; };
    item.ondrop = function(e) {
      e.preventDefault(); item.style.borderTop = "1px solid #cbd5e0";
      if (draggedSortIndex !== null && draggedSortIndex !== index) {
        var draggedItem = tempSortItemsList.splice(draggedSortIndex, 1)[0];
        tempSortItemsList.splice(index, 0, draggedItem);
        renderSortItemsWithArray(tempSortItemsList);
      }
    };
    item.ondragend = function() { item.style.opacity = "1"; };
    container.appendChild(item);
  });
}

function saveSortedOrder() {
  pushUndo();
  var slots = getAllProjectPageSlots();
  tempSortItemsList.forEach(function(itemData, idx) {
    var assignedPage = slots[idx] || slots[slots.length - 1];
    if (!itemData.isBlank && itemData.card) {
      var targetCard = projectState.cards.find(function(pc) { return pc.id === itemData.card.id; });
      if (targetCard) targetCard.page = assignedPage;
    }
  });
  syncProjectToCloud(); saveAndRender();
}

function showConflictModal(draggedCardIds, targetPageNum, isNewFile) {
  var cm = document.getElementById("conflictModal");
  var d = i18nDict[currentLang] || i18nDict.ja;

  if (!cm) {
    cm = document.createElement("div"); cm.id = "conflictModal"; cm.className = "modal-overlay";
    cm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;";
    cm.innerHTML = 
      '<div style="background:#fff;padding:24px;border-radius:8px;width:380px;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
        '<h3 style="margin-top:0;font-size:16px;">' + d.conflictTitle + '</h3>' +
        '<p style="font-size:13px;color:#4a5568;">' + d.conflictMsg + '</p>' +
        '<div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;">' +
          '<button id="conflictShiftBtn" style="padding:10px;background:#3182ce;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.shiftOpt + '</button>' +
          '<button id="conflictSwapBtn" style="padding:10px;background:#2b6cb0;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.swapOpt + '</button>' +
          '<button id="conflictStackBtn" style="padding:10px;background:#4a5568;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.stackOpt + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(cm);
  }

  cm.style.display = "flex"; cm.classList.add("active");

  cm.querySelector("#conflictShiftBtn").onclick = function() { executeConflictResolution("shift", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictSwapBtn").onclick = function() { executeConflictResolution("swap", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictStackBtn").onclick = function() { executeConflictResolution("stack", draggedCardIds, targetPageNum); cm.style.display = "none"; };
}

function executeConflictResolution(mode, draggedCardIds, targetPageNum) {
  pushUndo();
  var targetP = parseInt(targetPageNum, 10);
  var cards = projectState.cards || [];

  if (mode === "stack") {
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "swap") {
    var existingCard = cards.find(function(x) { return String(x.page) === String(targetPageNum) && !draggedCardIds.includes(x.id); });
    var firstDragged = cards.find(function(x) { return x.id === draggedCardIds[0]; });
    var sourcePage = firstDragged ? firstDragged.page : "枠外";
    if (existingCard) existingCard.page = sourcePage;
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "shift") {
    if (!isNaN(targetP)) {
      cards.forEach(function(c) {
        var pNum = parseInt(c.page, 10);
        if (!isNaN(pNum) && pNum >= targetP && !draggedCardIds.includes(c.id)) { c.page = String(pNum + 1); }
      });
    }
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  }

  syncProjectToCloud(); saveAndRender();
}

function triggerAutoSaveCard() {
  if (!currentEditingCard) return;
  saveModalCardDataToMemory(); syncCardToCloud(currentEditingCard); saveToLocalStorage(); renderGrid();

  var saveBtn = document.getElementById("saveCardBtn") || document.querySelector("button.save-btn");
  if (saveBtn) {
    saveBtn.className = ""; 
    saveBtn.style.cssText = "background:transparent !important; border:none !important; color:#718096 !important; font-size:13px !important; box-shadow:none !important; cursor:default; pointer-events:none; padding:0; display:block; width:100%; text-align:right;";
    saveBtn.innerText = (currentLang === "en") ? "Saving..." : "自動保存中...";
    setTimeout(function() { saveBtn.innerText = (currentLang === "en") ? "✓ Saved" : "✓ 保存完了"; }, 800);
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
  
  translateModal(); renderProjectDropdown(); renderPageSelectOptions(); renderGrid(); updateUndoRedoButtons();
}

function translateModal() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var editM = document.getElementById("editModal");
  if (!editM) return;

  var labels = editM.querySelectorAll("label, div, span, b, h3");
  labels.forEach(function(l) {
     var t = l.innerText.trim();
     if (t === "タイトル・ファイル名" || t === "Title / Filename") l.innerText = d.cardTitle;
     if (t === "カテゴリ / エリア" || t === "Category") l.innerText = d.category;
     if (t === "ステータス (進行状況)" || t === "Status") l.innerText = d.status;
     if (t === "配置スタイル (重ね/見開き)" || t === "Layout Style") l.innerText = d.layoutStyle;
     if (t === "担当者" || t === "Assignee") l.innerText = d.assignee;
     if (t === "詳細メモ・指示事項" || t === "Memo / Instructions") l.innerText = d.memo;
     if (t === "チャット・コメントスレッド" || t === "Chat / Comments") l.innerText = d.chat;
     if (t === "カードの詳細編集" || t === "Card Details") l.innerText = d.editModalTitle;
  });

  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.innerText = d.deleteCard;
  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) sendBtn.innerText = d.send;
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

function renderPageSelectOptions() {
  var ps = document.getElementById("pageSelect"); if (!ps) return;
  var currentVal = projectState.totalPages || 20;
  ps.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  [16, 20].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P"; if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [24, 28, 32, 36, 40, 48].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planStandard || "(スタンダード)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [52, 60, 64, 100].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planPremium || "(プレミアム)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  
  if (![16,20,24,28,32,36,40,48,52,60,64,100].includes(currentVal)) { var opt = document.createElement("option"); opt.value = currentVal; opt.innerText = currentVal + " P"; opt.selected = true; ps.appendChild(opt); }
  var customOpt = document.createElement("option"); customOpt.value = "__custom__"; customOpt.innerText = d.addCustomPage || "+ カスタムページ数を指定..."; ps.appendChild(customOpt);
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); updateUndoRedoButtons(); }

function renderGrid() {
  renderProjectDropdown(); renderPageSelectOptions(); renderCollaborators();
  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  if (!grid) return;
  grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";
  
  var titleEl = document.getElementById("projectTitle");
  if (titleEl) {
    titleEl.innerText = projectState.title || "新冊子企画";
    titleEl.style.cursor = "pointer";
  }

  var logoEl = document.querySelector(".app-logo, .logo");
  if (logoEl) { logoEl.innerHTML = "<b style='font-size:18px;'>PageLayout</b>"; }

  if (projectState.bgImage) {
    document.body.style.backgroundImage = "url('" + projectState.bgImage + "')";
    document.body.style.backgroundSize = "cover"; document.body.style.backgroundPosition = "center";
  } else { document.body.style.backgroundImage = "none"; }

  var isRight = projectState.binding === "right";
  var honbun = projectState.totalPages - 2;
  var d = i18nDict[currentLang] || i18nDict.ja;
  var pairsData = [];
  
  if (isRight) {
    grid.style.direction = "rtl";
    pairsData.push({ labelL: d.backCover+"(H4)", labelR: d.frontCover+"(H1)", pageL: "H4", pageR: "H1", title: d.coverLabel || "表紙・裏表紙" });
    for (var i = 1; i <= honbun; i += 2) { 
      pairsData.push({ labelL: (i + 1) + " P", labelR: i + " P", pageL: String(i + 1), pageR: String(i), title: i + " - " + (i + 1) + " P" }); 
    }
  } else {
    grid.style.direction = "ltr";
    pairsData.push({ labelL: d.frontCover+"(H1)", labelR: d.backCover+"(H4)", pageL: "H1", pageR: "H4", title: d.coverLabel || "表紙・裏表紙" });
    for (var j = 1; j <= honbun; j += 2) { 
      pairsData.push({ labelL: j + " P", labelR: (j + 1) + " P", pageL: String(j), pageR: String(j + 1), title: j + " - " + (j + 1) + " P" }); 
    }
  }

  pairsData.forEach(function(p) { createPairContainer(grid, p.labelL, p.labelR, p.pageL, p.pageR, p.title); });
  if (wg) { setupDropZone(wg, "枠外"); projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); }); }
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  var container = document.createElement("div"); container.className = "pair-container";
  container.style.direction = "ltr"; 
  var header = document.createElement("div"); header.className = "pair-header"; header.innerText = pairTitle;
  var body = document.createElement("div"); body.className = "pair-body";
  body.appendChild(createPageBox(pageValL, labelL, false)); body.appendChild(createPageBox(pageValR, labelR, false));
  container.appendChild(header); container.appendChild(body); targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText, hasSpread) {
  var box = document.createElement("div"); box.className = "page-box"; box.innerHTML = '<div class="page-label">' + labelText + '</div>';
  setupDropZone(box, pageNum); projectState.cards.filter(function(c) { return c.page === pageNum; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
  return box;
}

function createCardElement(card) {
  var el = document.createElement("div"); el.className = "layout-card"; el.draggable = true; el.id = card.id;
  var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img" alt="サムネイル">') : "";
  var statusColor = getStatusColor(card.status);
  var d = i18nDict[currentLang] || i18nDict.ja;
  var dispStatus = d[card.status] || card.status;
  
  var statusHtml = card.status ? ('<span class="card-badge card-badge-status" style="background-color:' + statusColor + '; color:#fff;">' + dispStatus + '</span>') : "";
  el.innerHTML = imgHtml + '<div class="card-badges-row">' + statusHtml + '</div><div class="card-title">' + card.title + '</div>';
  
  el.addEventListener("dragstart", function(e) { selectedCardIds.clear(); selectedCardIds.add(card.id); e.dataTransfer.setData("text/plain", JSON.stringify(Array.from(selectedCardIds))); });
  el.addEventListener("click", function() { openModal(card); });
  return el;
}

function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);
  element.addEventListener("dragover", function(e) { e.preventDefault(); e.stopPropagation(); });
  element.addEventListener("drop", function(e) {
    e.preventDefault(); e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      var file = e.dataTransfer.files[0]; pushUndo();
      var isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
      var newCardId = "c_" + Date.now();
      var nc = { id: newCardId, title: file.name.replace(/\.[^/.]+$/, ""), page: pageNum, category: isPdf ? "PDF" : "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] };
      
      var existingCards = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum); });
      projectState.cards.push(nc); saveAndRender();

      uploadCompressedImageToSupabase(file, newCardId).then(function(url) {
        nc.thumbnail = url;
        if (existingCards.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
          showConflictModal([newCardId], pageNum, true);
        } else { syncCardToCloud(nc); saveAndRender(); }
      });
      return;
    }

    var rawData = e.dataTransfer.getData("text/plain"); var draggedIds = [];
    try { draggedIds = JSON.parse(rawData); } catch (err) { if (rawData) draggedIds = [rawData]; }
    if (!draggedIds.length) return;
    
    var existingCardsOnTarget = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum) && !draggedIds.includes(c.id); });

    if (existingCardsOnTarget.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
      showConflictModal(draggedIds, pageNum, false);
    } else {
      pushUndo(); var targetP = parseInt(pageNum, 10);
      draggedIds.forEach(function(id, idx) {
        var card = projectState.cards.find(function(c) { return c.id === id; });
        if (card) { if (!isNaN(targetP)) card.page = String(targetP + idx); else card.page = pageNum; syncCardToCloud(card); }
      });
      selectedCardIds.clear(); saveAndRender();
    }
  });
}

function openModal(card) {
  currentEditingCard = card; tempThumbnailBase64 = card.thumbnail || ""; tempChatsList = card.chats ? card.chats.slice() : [];
  tempLinksList = card.links ? card.links.slice() : []; tempFilesList = card.files ? card.files.slice() : [];

  var tEl = document.getElementById("editTitle"); if (tEl) tEl.value = card.title || ""; 
  var cEl = document.getElementById("editCategory"); if (cEl) cEl.value = card.category || "";
  var aEl = document.getElementById("editAssignee"); if (aEl) aEl.value = card.assignee || ""; 
  var mEl = document.getElementById("editMemo"); if (mEl) mEl.value = card.memo || ""; 
  
  if (cEl && cEl.closest(".form-group, div")) cEl.closest(".form-group, div").style.display = "none";
  if (aEl && aEl.closest(".form-group, div")) aEl.closest(".form-group, div").style.display = "none";
  
  if (mEl) {
    var memoBox = mEl.parentElement;
    var previewContainer = document.getElementById("memoImagePreviews");
    if (!previewContainer) {
      previewContainer = document.createElement("div"); previewContainer.id = "memoImagePreviews";
      previewContainer.style.cssText = "display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;";
      memoBox.insertBefore(previewContainer, mEl);
    }
    renderMemoImagePreviews();

    mEl.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "#ebf8ff"; };
    mEl.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = ""; };
    mEl.ondrop = function(e) {
      e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "";
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        Array.from(e.dataTransfer.files).forEach(function(file) {
          if (file.type.startsWith("image/")) {
            uploadCompressedImageToSupabase(file, "file_" + Date.now()).then(function(url) {
              tempFilesList.push(url); card.files = tempFilesList;
              renderMemoImagePreviews(); triggerAutoSaveCard();
            });
          }
        });
      }
    };
  }

  setupLinkAddLogic(card); setupModalImageDropZone(card); setupModalPageNavigation(card);
  var chatUser = document.getElementById("chatUserInput");
  if (chatUser && currentUser) { chatUser.value = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0]; }
  
  populateStatusOptions(card.status || "未設定"); renderChatThread();
  var editM = document.getElementById("editModal"); if (editM) editM.classList.add("active");
  
  document.querySelectorAll("#editModal button").forEach(function(b) {
    if (b.innerText && (b.innerText.includes("保存する") || b.innerText.includes("Save"))) { b.style.display = "none"; }
  });
}

function showLargeImageModal(imageUrl) {
  var viewer = document.getElementById("imageViewerModal");
  if (!viewer) {
    viewer = document.createElement("div"); viewer.id = "imageViewerModal"; viewer.className = "modal-overlay";
    viewer.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:10000; display:flex; align-items:center; justify-content:center; cursor:zoom-out;";
    viewer.innerHTML = '<div style="position:relative; max-width:90%; max-height:90%;"><img id="largeImageElement" style="max-width:100%; max-height:85vh; object-fit:contain; border-radius:6px; box-shadow:0 4px 20px rgba(0,0,0,0.5);"><span class="close-btn" style="position:absolute; top:-30px; right:-10px; color:#fff; font-size:30px; cursor:pointer;">&times;</span></div>';
    document.body.appendChild(viewer);
  }
  document.getElementById("largeImageElement").src = imageUrl;
  viewer.style.display = "flex"; viewer.classList.add("active");
}

function renderMemoImagePreviews() {
  var container = document.getElementById("memoImagePreviews"); if (!container) return;
  container.innerHTML = "";
  tempFilesList.forEach(function(url, idx) {
    if(!url) return;
    var wrapper = document.createElement("div");
    wrapper.style.cssText = "position:relative; display:inline-block; cursor:pointer;";
    var img = document.createElement("img");
    img.src = url; img.style.cssText = "width:60px; height:60px; object-fit:cover; border-radius:4px; border:1px solid #cbd5e0; transition:transform 0.1s;";
    img.title = "クリックして拡大"; img.onclick = function(e) { e.stopPropagation(); showLargeImageModal(url); };
    
    var delBtn = document.createElement("span"); delBtn.innerText = "×";
    delBtn.style.cssText = "position:absolute; top:-6px; right:-6px; background:#e74c3c; color:#fff; border-radius:50%; width:16px; height:16px; font-size:10px; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:2;";
    delBtn.onclick = function(e) {
      e.stopPropagation(); tempFilesList.splice(idx, 1);
      if(currentEditingCard) currentEditingCard.files = tempFilesList;
      renderMemoImagePreviews(); triggerAutoSaveCard();
    };
    wrapper.appendChild(img); wrapper.appendChild(delBtn); container.appendChild(wrapper);
  });
}

function setupLinkAddLogic(card) {
  var inputs = Array.from(document.querySelectorAll("#editModal input"));
  var linkNameInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("リンク名"); });
  var linkUrlInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("URL"); });
  var addBtn = Array.from(document.querySelectorAll("#editModal button, #editModal .btn")).find(function(b) { return b.innerText && (b.innerText.includes("追加") || b.innerText.includes("Add")); });

  var listContainer = document.getElementById("linksListContainer");
  if (!listContainer && linkUrlInput) {
    listContainer = document.createElement("div"); listContainer.id = "linksListContainer";
    listContainer.style.cssText = "margin-top:8px; display:flex; flex-direction:column; gap:4px;";
    linkUrlInput.closest(".form-group, div").appendChild(listContainer);
  }

  var renderLinks = function() {
    if (!listContainer) return;
    listContainer.innerHTML = "";
    tempLinksList.forEach(function(l, idx) {
      var item = document.createElement("div");
      item.style.cssText = "display:flex; align-items:center; justify-content:space-between; background:#edf2f7; padding:4px 8px; border-radius:4px; font-size:12px;";
      item.innerHTML = '<a href="' + l.url + '" target="_blank" style="color:#3182ce; text-decoration:underline;">🔗 ' + (l.title || l.url) + '</a><span style="color:#e74c3c; cursor:pointer; font-weight:bold; margin-left:8px;">×</span>';
      item.querySelector("span").onclick = function() { tempLinksList.splice(idx, 1); card.links = tempLinksList; renderLinks(); triggerAutoSaveCard(); };
      listContainer.appendChild(item);
    });
  };

  if (addBtn) {
    addBtn.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var title = linkNameInput ? linkNameInput.value.trim() : ""; var url = linkUrlInput ? linkUrlInput.value.trim() : "";
      if (!url) return; if (!url.startsWith("http")) url = "https://" + url;
      tempLinksList.push({ title: title || url, url: url }); card.links = tempLinksList;
      if (linkNameInput) linkNameInput.value = ""; if (linkUrlInput) linkUrlInput.value = "";
      renderLinks(); triggerAutoSaveCard();
    };
  }
  renderLinks();
}

function renderModalPreviewImage(card) {
  var previewContainer = document.getElementById("thumbPreviewContainer"); if (!previewContainer) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (card && card.thumbnail) { previewContainer.innerHTML = '<img src="' + card.thumbnail + '" style="width:100%; height:100%; object-fit:contain; border-radius:4px; cursor:pointer;" alt="プレビュー" title="クリックして拡大">'; } 
  else { previewContainer.innerHTML = '<span class="thumb-placeholder">' + (d.dropPlaceholder || "画像・PDFをドラッグ＆ドロップ") + '</span>'; }
}

function setupModalImageDropZone(card) {
  var dropzone = document.getElementById("thumbDropzone"); var fileInput = document.getElementById("thumbFileInput");
  if (!dropzone) return;
  renderModalPreviewImage(card);
  dropzone.onclick = function(e) { 
    if(e.target.id === 'removeThumbBtn') return; 
    if(card && card.thumbnail && e.target.tagName === 'IMG') { showLargeImageModal(card.thumbnail); return; }
    if (fileInput) fileInput.click(); 
  };
  if (fileInput) { fileInput.onchange = function(e) { if (e.target.files && e.target.files.length > 0) handleModalFileUpload(e.target.files[0], card); }; }
  dropzone.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "#ebf8ff"; };
  dropzone.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; };
  dropzone.ondrop = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; if (e.dataTransfer.files && e.dataTransfer.files.length > 0) handleModalFileUpload(e.dataTransfer.files[0], card); };
}

function handleModalFileUpload(file, card) {
  uploadCompressedImageToSupabase(file, card.id).then(function(base64Url) { card.thumbnail = base64Url; setupModalImageDropZone(card); triggerAutoSaveCard(); });
}

function getPageSortValue(pageStr) {
  if (!pageStr) return 9999;
  var p = String(pageStr).toUpperCase();
  if (p === "H1" || p === "表紙") return -2; if (p === "H2" || p === "表紙裏") return -1;
  if (p === "H3" || p === "裏表紙裏") return 9997; if (p === "H4" || p === "裏表紙") return 9998;
  if (p === "枠外") return 10000; if (p === "中止") return 10001;
  var num = parseInt(p, 10); return isNaN(num) ? 9999 : num;
}

function setupModalPageNavigation(currentCard) {
  var prevBtn = document.getElementById("prevPageBtn") || document.querySelector(".left-arrow"); 
  var nextBtn = document.getElementById("nextPageBtn") || document.querySelector(".right-arrow");
  var allCards = projectState.cards || [];
  var sortedCards = allCards.slice().sort(function(a, b) { return getPageSortValue(a.page) - getPageSortValue(b.page); });
  var currentIndex = sortedCards.findIndex(function(c) { return c.id === currentCard.id; });
  if (currentIndex === -1) return;
  var len = sortedCards.length; var isRightBinding = projectState.binding === "right";

  if (prevBtn) {
    var newPrev = prevBtn.cloneNode(true); prevBtn.parentNode.replaceChild(newPrev, prevBtn);
    newPrev.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var nextIndex = isRightBinding ? (currentIndex + 1) % len : (currentIndex - 1 + len) % len;
      saveModalCardDataToMemory(); openModal(sortedCards[nextIndex]);
    };
  }
  if (nextBtn) {
    var newNext = nextBtn.cloneNode(true); nextBtn.parentNode.replaceChild(newNext, nextBtn);
    newNext.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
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
  } else {
    var d = i18nDict[currentLang] || i18nDict.ja;
    b.innerHTML = '<span style="font-size:11px;color:#a0aec0;text-align:center;">' + (d.statusUnset==="Unset" ? "No comments" : "コメントなし") + '</span>'; 
  }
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
  targetCard.chats = tempChatsList; targetCard.links = tempLinksList; targetCard.files = tempFilesList;
}

function closeModal() { var editM = document.getElementById("editModal"); if (editM) editM.classList.remove("active"); currentEditingCard = null; }
function deleteModalCard() {
  if (!currentEditingCard) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (confirm(d.confirmDeleteCard || "このカードを削除しますか？")) { deleteCardFromCloud(currentEditingCard.id); projectState.cards = projectState.cards.filter(function(c) { return c.id !== currentEditingCard.id; }); closeModal(); saveAndRender(); }
}

// 🌟 Supabase Edge Functions (send-email) 呼び出し用共通関数
function invokeSendEmailFunction(payload) {
  var client = getSupabaseClient();
  if (!client) {
    console.warn("Supabase client is not initialized.");
    return Promise.resolve({ success: false, error: "Supabase Client 未初期化" });
  }
  return client.functions.invoke('send-email', {
    body: payload
  }).then(function(res) {
    if (res.error) {
      console.error("Edge Function Invoke Error:", res.error);
      return { success: false, error: res.error.message || res.error };
    }
    return res.data || { success: true };
  }).catch(function(err) {
    console.error("Edge Function Call Exception:", err);
    return { success: false, error: err.message || err };
  });
}  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:",
    leftBinding: "Left-to-Right (Catalogs, Pamphlets)", 
    rightBinding: "Right-to-Left (Vertical, Books, Reports)",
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
    save: "Saving...", cancel: "Cancel", sendInvite: "Send Invite",
    frontCover: "Front Cover", backCover: "Back Cover", spreadLabel: "", youOwner: "You (Owner)",
    statusUnset: "Unset", statusRough: "Rough", status1st: "1st Check",
    status2nd: "Revising", statusCheck: "Done", statusDone: "Approved",
    sortModalTitle: "Sort Pages", sortModalDesc: "Drag and drop to reorder pages (including empty pages).",
    sortSaveBtn: "Save Order", emptyPageTitle: "(Empty Page)",
    menuExport: "Export ▾", menuTools: "Tools ▾",
    addNewProj: "+ New Project...", planStandard: "(Standard)",
    planPremium: "(Premium)", addCustomPage: "+ Custom Pages...",
    addCardPrompt: "Enter Card Name:", addCardDefault: "New Card",
    newProjectPrompt: "Enter New Project Name:", newProjectDefault: "New Project",
    renameProjectPrompt: "Change Project Title:", confirmDeleteCard: "Delete this card?",
    conflictTitle: "Conflict Resolution",
    conflictMsg: "There is already a card on this page.",
    shiftOpt: "Shift remaining pages", swapOpt: "Swap card locations",
    stackOpt: "Stack together"
  }
};

var currentLang = "ja";

var defaultCustomStatuses = [
  { name: "未設定", color: "#a0aec0" }, { name: "ラフ", color: "#f1c40f" },
  { name: "初校", color: "#3498db" }, { name: "再校", color: "#e74c3c" },
  { name: "責了", color: "#2ecc71" }, { name: "校了", color: "#9b59b6" }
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
var tempSortItemsList = []; var draggedSortIndex = null;

document.addEventListener("DOMContentLoaded", function() {
  loadFromLocalStorage();
  
  document.querySelectorAll(".dropdown-menu").forEach(function(m) { m.remove(); });
  document.querySelectorAll("span, i, a, div").forEach(function(e) {
    if (e.innerText && e.innerText.trim() === "✏️") e.remove();
  });

  initEvents(); 
  initModalBackdropEvents();
  updateUndoRedoButtons(); 

  var client = getSupabaseClient();
  if (client) {
    client.auth.onAuthStateChange(function(event, session) {
      if (session && session.user) {
        currentUser = session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
      } else if (event === 'SIGNED_OUT' || (!session && !window.location.hash.includes('access_token'))) {
        showLoginModal(); saveAndRender();
      }
    });
    client.auth.getSession().then(function(res) {
      if (res.data && res.data.session) {
        currentUser = res.data.session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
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
  document.addEventListener("click", function(e) {
    if (e.target.classList.contains("modal-backdrop") || e.target.classList.contains("modal-overlay") || e.target.id === "inviteModal" || e.target.id === "sortModal" || e.target.id === "editModal" || e.target.id === "imageViewerModal" || e.target.id === "conflictModal") {
      e.target.classList.remove("active"); e.target.style.display = "none";
      if(e.target.id === "editModal") currentEditingCard = null;
    }
    if (e.target.closest(".close-btn") || e.target.closest(".modal-close") || e.target.innerText === "×" || e.target.innerText === "✖") {
      var modal = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (modal) { modal.classList.remove("active"); modal.style.display = "none"; if(modal.id === "editModal") currentEditingCard = null; }
    }
    if (e.target.innerText && e.target.innerText.includes("キャンセル")) {
      var m = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (m) { m.classList.remove("active"); m.style.display = "none"; }
    }
  });
}

function showLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.add("active"); lm.style.display = "flex"; } }
function hideLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.remove("active"); lm.style.display = "none"; } }

function initAuthEvents() { /* 認証初期化 */ }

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
      if (p.collaborators) {
        try { projectState.collaborators = typeof p.collaborators === 'string' ? JSON.parse(p.collaborators) : p.collaborators; } catch(e){}
      }
      if (p.custom_statuses) {
        try { projectState.customStatuses = typeof p.custom_statuses === 'string' ? JSON.parse(p.custom_statuses) : p.custom_statuses; } catch(e){}
      }
    }
    return client.from('cards').select('*').eq('project_id', projectState.id).then(function(cRes) {
      if (cRes.data && cRes.data.length > 0) {
        var localCards = projectState.cards || [];
        projectState.cards = cRes.data.map(function(c) {
          var existing = localCards.find(function(lc) { return lc.id === c.id; }) || {};
          
          var parsedFiles = c.files || [];
          var parsedLinks = c.links || [];
          var parsedChats = c.chats || [];
          if (typeof c.files === 'string') try { parsedFiles = JSON.parse(c.files); } catch(e){}
          if (typeof c.links === 'string') try { parsedLinks = JSON.parse(c.links); } catch(e){}
          if (typeof c.chats === 'string') try { parsedChats = JSON.parse(c.chats); } catch(e){}

          return {
            id: c.id, title: c.title || existing.title || "無題", page: c.page || existing.page || "枠外", 
            category: c.category || existing.category || "未設定", status: c.status || existing.status || "未設定",
            layoutType: c.layout_type || existing.layoutType || "normal", assignee: c.assignee || existing.assignee || "", 
            memo: c.memo || existing.memo || "", thumbnail: c.thumbnail_url || existing.thumbnail || "",
            files: parsedFiles, links: parsedLinks, chats: parsedChats
          };
        });
      }
    });
  }).catch(function(err){ console.warn("Cloud Fetch Warn:", err); });
}

function subscribeToCloudChanges() {
  var client = getSupabaseClient(); if (!client) return;
  client.removeAllChannels();
  client.channel('realtime_all_' + projectState.id).on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() { 
    fetchProjectAndCardsFromCloud().then(function() { 
      saveAndRender(); 
      if(currentEditingCard) {
        var updatedCard = projectState.cards.find(function(c) { return c.id === currentEditingCard.id; });
        if(updatedCard) {
          tempFilesList = updatedCard.files || [];
          tempLinksList = updatedCard.links || [];
          renderMemoImagePreviews();
        }
      }
    }); 
  }).subscribe();
}

function syncAllCardsToCloudWithDetails() {
  var client = getSupabaseClient(); if (!client) return Promise.resolve({ success: false });
  var uId = currentUser ? currentUser.id : "43845eac-f74e-a47b-a56c-e2c6547a8b37";

  return client.from('projects').upsert({ 
    id: projectState.id, user_id: uId, title: projectState.title, total_pages: projectState.totalPages, 
    binding: projectState.binding, bg_image: projectState.bgImage,
    collaborators: projectState.collaborators || [],
    custom_statuses: projectState.customStatuses || defaultCustomStatuses
  }).then(function(pRes) {
    if (pRes.error) console.warn("Project Sync Error:", pRes.error.message);
    if (!projectState.cards || projectState.cards.length === 0) return { success: true };
    var cardRecords = projectState.cards.map(function(c) { 
      return { 
        id: c.id, project_id: projectState.id, title: c.title || "無題", 
        page: String(c.page || "枠外"), status: c.status || "未設定",
        memo: c.memo || "", thumbnail_url: c.thumbnail || "",
        files: c.files || [],
        links: c.links || [],
        chats: c.chats || []
      }; 
    });
    return client.from('cards').upsert(cardRecords).then(function(cRes) {
      if (cRes.error) console.warn("Cards Sync Error:", cRes.error.message);
      return { success: true }; 
    }).catch(function(err){ console.warn("Cards Sync Exception:", err); });
  }).catch(function(err){ console.warn("Projects Sync Exception:", err); });
}

function syncProjectToCloud() { syncAllCardsToCloudWithDetails(); }
function syncCardToCloud(c) { syncAllCardsToCloudWithDetails(); }
function deleteCardFromCloud(id) { var client = getSupabaseClient(); if (client) client.from('cards').delete().eq('id', id).catch(function(){}); }

function processFileToFastThumbnail(file, maxPx, quality, cb) {
  if (!file) return cb("");
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var cv = document.createElement("canvas"); 
      var w = img.width, h = img.height;
      if (w > maxPx || h > maxPx) {
        if (w > h) { h = Math.round(h * maxPx / w); w = maxPx; }
        else { w = Math.round(w * maxPx / h); h = maxPx; }
      }
      cv.width = w; cv.height = h;
      var ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      cb(cv.toDataURL("image/jpeg", quality));
    };
    img.onerror = function() { cb(""); };
    img.src = e.target.result;
  };
  reader.onerror = function() { cb(""); };
  reader.readAsDataURL(file);
}

function uploadCompressedImageToSupabase(file, cardId) {
  return new Promise(function(resolve) { processFileToFastThumbnail(file, 800, 0.65, function(base64) { resolve(base64); }); });
}

function getStatusList() { return projectState.customStatuses || defaultCustomStatuses; }

function getStatusColor(statusName) {
  var list = getStatusList();
  var found = list.find(function(s) { return (typeof s === 'object') ? (s.name === statusName) : (s === statusName); });
  if (found && typeof found === 'object' && found.color) return found.color;
  return "#718096";
}

function populateStatusOptions(selVal) {
  var s = document.getElementById("editStatus"); if (!s) return;
  s.innerHTML = "";
  var list = getStatusList();
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  list.forEach(function(stObj) {
    var name = typeof stObj === 'object' ? stObj.name : stObj;
    var o = document.createElement("option"); o.value = name; o.innerText = d[name] || name;
    if (name === selVal) o.selected = true; s.appendChild(o);
  });

  var addOpt = document.createElement("option");
  addOpt.value = "__add_new_status__";
  addOpt.innerText = "+ 新規ステータス追加...";
  s.appendChild(addOpt);

  var currentColor = getStatusColor(selVal);
  s.style.backgroundColor = (selVal === "未設定") ? "#fff" : currentColor;
  s.style.color = (selVal === "未設定") ? "#2d3748" : "#fff";
  s.style.fontWeight = "bold";

  var existingPalette = document.getElementById("miniColorPalette");
  if(existingPalette) existingPalette.remove();

  var palette = document.createElement("div");
  palette.id = "miniColorPalette";
  palette.style.cssText = "display:flex; flex-wrap:wrap; width:220px; gap:6px; margin-top:8px;";
  
  var colors = ["#2ecc71", "#f1c40f", "#f39c12", "#ff6b81", "#a29bfe", "#54a0ff", "#48dbfb", "#8dc63f", "#e056fd", "#7f8c8d"];

  colors.forEach(function(c) {
    var dot = document.createElement("div");
    dot.style.cssText = "width:32px; height:24px; border-radius:4px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:bold; background-color:" + c + "; transition:transform 0.1s;";
    
    if (c === currentColor && selVal !== "未設定") {
      dot.innerHTML = "✓";
      dot.style.boxShadow = "0 0 0 2px #fff, 0 0 0 2px " + c;
    }
    
    dot.onclick = function(e) {
      e.stopPropagation();
      if(selVal === "未設定") return;
      
      var stList = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
      var st = stList.find(function(x) { return x.name === selVal; });
      if(st) { st.color = c; } 
      else { stList.push({ name: selVal, color: c }); }
      
      projectState.customStatuses = stList;
      syncProjectToCloud();
      populateStatusOptions(selVal); 
      saveAndRender(); 
      triggerAutoSaveCard();
    };
    dot.onmouseover = function() { dot.style.transform = "scale(1.1)"; };
    dot.onmouseout = function() { dot.style.transform = "scale(1)"; };
    palette.appendChild(dot);
  });
  
  s.parentNode.appendChild(palette);
}

function pushUndo() { undoStack.push(JSON.stringify(projectState)); redoStack = []; updateUndoRedoButtons(); }
function performUndo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(undoStack.pop());
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}
function performRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(redoStack.pop()));
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}

function updateUndoRedoButtons() {
  var allBtns = Array.from(document.querySelectorAll("button, .btn, span, a, div"));
  var uBtn = document.getElementById("undoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("戻る"); });
  var rBtn = document.getElementById("redoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("進む"); });
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (uBtn) {
    uBtn.id = "undoBtn"; uBtn.innerText = d.undo + " (" + undoStack.length + ")"; uBtn.onclick = performUndo;
    if (undoStack.length > 0) { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold; margin-right:8px;"; } 
    else { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default; margin-right:8px;"; }
  }
  if (rBtn) {
    rBtn.id = "redoBtn"; rBtn.innerText = d.redo + " (" + redoStack.length + ")"; rBtn.onclick = performRedo;
    if (redoStack.length > 0) { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold;"; } 
    else { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default;"; }
  }
}

function exportToPdf() { window.print(); }
function exportToJpg() {
  var grid = document.getElementById("daiwariGrid") || document.body;
  if (window.html2canvas) {
    html2canvas(grid).then(function(canvas) {
      var link = document.createElement('a');
      link.download = (projectState.title || 'PageLayout') + '.jpg';
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
    });
  } else { window.print(); }
}

function toggleDropdownPopover(targetBtn, menuType) {
  var existing = document.getElementById("activeDropdownPopover");
  if (existing) {
    var same = existing.dataset.type === menuType;
    existing.remove();
    if (same) return;
  }

  var rect = targetBtn.getBoundingClientRect();
  var menu = document.createElement("div");
  menu.id = "activeDropdownPopover";
  menu.dataset.type = menuType;
  menu.style.cssText = "position:fixed; top:" + (rect.bottom + 4) + "px; left:" + rect.left + "px; background:#fff; border:1px solid #cbd5e0; border-radius:8px; box-shadow:0 10px 25px rgba(0,0,0,0.15); z-index:10000; display:flex; flex-direction:column; min-width:160px; overflow:hidden; padding:4px 0;";

  var d = i18nDict[currentLang] || i18nDict.ja;
  var items = [
    { label: "📄 " + d.exportPdf, action: exportToPdf },
    { label: "🖼️ " + d.exportJpg, action: exportToJpg },
    { label: "💾 " + d.exportJson, action: exportProjectJson },
    { label: "📂 " + d.importJson, action: importProjectJson }
  ];

  items.forEach(function(it) {
    var row = document.createElement("div");
    row.style.cssText = "padding:10px 16px; font-size:13px; color:#2d3748; cursor:pointer; transition:background 0.1s;";
    row.innerText = it.label;
    row.onmouseover = function() { row.style.background = "#ebf8ff"; };
    row.onmouseout = function() { row.style.background = "#fff"; };
    row.onclick = function(e) {
      e.stopPropagation();
      menu.remove();
      it.action();
    };
    menu.appendChild(row);
  });

  document.body.appendChild(menu);
}

function exportProjectJson() {
  var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectState, null, 2));
  var downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", (projectState.title || "pagelayout") + ".json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function importProjectJson() {
  var fileInput = document.createElement("input");
  fileInput.type = "file"; fileInput.accept = ".json";
  fileInput.onchange = function(e) {
    if (e.target.files && e.target.files[0]) {
      var reader = new FileReader();
      reader.onload = function(evt) {
        try {
          var imported = JSON.parse(evt.target.result);
          if (imported && imported.id) {
            pushUndo();
            projectState = imported;
            syncProjectToCloud();
            saveAndRender();
            alert("JSONファイルからプロジェクトを復元しました！");
          }
        } catch(err) { alert("JSONファイルの読み込みに失敗しました。"); }
      };
      reader.readAsText(e.target.files[0]);
    }
  };
  fileInput.click();
}

function renameCurrentProject() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var newTitle = prompt(d.renameProjectPrompt || "プロジェクト名を変更:", projectState.title || "新冊子企画");
  if (newTitle && newTitle.trim()) {
    pushUndo();
    projectState.title = newTitle.trim();
    syncProjectToCloud();
    saveAndRender();
  }
}

// 🌟 メンバー招待送信 & 共同編集メンバー自動追加
function sendInviteEmail(email, message) {
  if (!email || !email.includes("@")) return alert("有効なメールアドレスを入力してください。");

  var projSelectEl = document.querySelector('#projectSelect option:checked');
  var currentProjectName = (projSelectEl ? projSelectEl.text : null) || projectState.title || 'new test';

  var im = document.getElementById("inviteModal");
  if (im) { im.style.display = "none"; im.classList.remove("active"); }

  invokeSendEmailFunction({
    to_email: email,
    type: 'invite',
    project_name: currentProjectName,
    html: message ? ("<p>" + message + "</p>") : undefined
  }).then(function(res) {
    if (res && res.error) {
      console.error('招待メール送信エラー:', res.error);
      alert('招待メール送信エラー: ' + (res.error.message || res.error));
    } else {
      alert('招待メールを送信しました！');

      pushUndo();
      if (!projectState.collaborators) {
        projectState.collaborators = [];
      }
      var existingIndex = projectState.collaborators.findIndex(function(c) { return c.email === email; });
      if (existingIndex === -1) {
        var defaultName = email.split('@')[0];
        projectState.collaborators.push({
          email: email,
          name: defaultName
        });
        syncProjectToCloud();
        saveAndRender();
      }
    }
  });
}

// 🌟 共同編集メンバー一覧の表示・名前変更・削除機能
function renderCollaborators() {
  var memberListContainer = document.getElementById("memberList");
  if (!memberListContainer) return;
  memberListContainer.innerHTML = "";

  var collabs = projectState.collaborators || [];
  if (collabs.length === 0) {
    collabs = [{ email: "owner@co.com", name: "あなた (作成者)" }];
    projectState.collaborators = collabs;
  }

  collabs.forEach(function(member, index) {
    var tag = document.createElement("div");
    tag.className = "member-tag";
    tag.style.cssText = "background:#e6f7ff; color:#0079bf; font-weight:bold; font-size:12px; padding:4px 10px; border-radius:12px; border:1px solid #bae7ff; display:inline-flex; align-items:center; gap:6px; cursor:pointer; margin-right:6px; margin-bottom:6px;";
    
    var nameSpan = document.createElement("span");
    nameSpan.innerText = "👤 " + (member.name || member.email);
    nameSpan.title = "クリックして名前を変更";
    nameSpan.onclick = function() {
      var newName = prompt("メンバーの名前を変更:", member.name || member.email);
      if (newName && newName.trim() !== "") {
        pushUndo();
        member.name = newName.trim();
        syncProjectToCloud();
        saveAndRender();
      }
    };

    var removeBtn = document.createElement("button");
    removeBtn.className = "remove-member-btn";
    removeBtn.innerText = "×";
    removeBtn.title = "メンバーを削除";
    removeBtn.style.cssText = "color:#ff4757; border:none; background:none; font-weight:bold; cursor:pointer; font-size:12px; margin-left:4px;";
    removeBtn.onclick = function(e) {
      e.stopPropagation();
      if (confirm("「" + (member.name || member.email) + "」を共同編集メンバーから削除しますか？")) {
        pushUndo();
        projectState.collaborators.splice(index, 1);
        syncProjectToCloud();
        saveAndRender();
      }
    };

    tag.appendChild(nameSpan);
    tag.appendChild(removeBtn);
    memberListContainer.appendChild(tag);
  });
}

function initEvents() {
  var langSel = document.getElementById("langSelect");
  if (langSel) langSel.addEventListener("change", function(e) { applyLanguage(e.target.value); });

  var ps = document.getElementById("projectSelect");
  if (ps) {
    ps.addEventListener("change", function(e) {
      if (e.target.value === "__add_new_project__") {
        var d = i18nDict[currentLang] || i18nDict.ja;
        var pTitle = prompt(d.newProjectPrompt || "新プロジェクト名を入力してください:", d.newProjectDefault || "新冊子企画");
        if (pTitle && pTitle.trim() !== "") {
          var newProj = { id: "proj_" + Date.now(), title: pTitle.trim(), totalPages: 20, binding: "right", bgImage: "", collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: defaultCustomStatuses.slice(), cards: [] };
          allProjectsStore.projects.push(newProj); allProjectsStore.currentProjectId = newProj.id; projectState = newProj; syncProjectToCloud(); saveAndRender();
        } else { ps.value = allProjectsStore.currentProjectId; }
      } else {
        allProjectsStore.currentProjectId = e.target.value; projectState = allProjectsStore.projects.find(function(p) { return p.id === e.target.value; }) || allProjectsStore.projects[0];
        fetchProjectAndCardsFromCloud(); saveAndRender();
      }
    });
  }

  var bindSel = document.getElementById("bindingSelect");
  if (bindSel) {
    var d = i18nDict[currentLang] || i18nDict.ja;
    if(bindSel.options && bindSel.options.length >= 2) {
      bindSel.options[0].text = d.rightBinding;
      bindSel.options[1].text = d.leftBinding;
    }
    bindSel.addEventListener("change", function(e) { pushUndo(); projectState.binding = e.target.value; syncProjectToCloud(); saveAndRender(); });
  }

  var pageSel = document.getElementById("pageSelect");
  if (pageSel) pageSel.addEventListener("change", function(e) {
    if (e.target.value === "__custom__") {
      var val = parseInt(prompt("総ページ数を入力してください (例: 120)", projectState.totalPages), 10);
      if (!isNaN(val) && val > 0) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); } else { e.target.value = projectState.totalPages; }
    } else {
      var val = parseInt(e.target.value, 10);
      if (!isNaN(val)) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); }
    }
  });

  document.addEventListener("click", function(e) {
    var target = e.target;
    var elem = target.closest("button, .btn, div, span, a");
    var txt = elem ? (elem.innerText || "").trim() : "";
    var elemId = elem ? elem.id : "";

    if (target.id === "projectTitle" || target.classList.contains("edit-project-title")) {
      renameCurrentProject();
      return;
    }

    if (txt.includes("順序変更") || elemId === "openSortModalBtn" || elemId === "sortModalBtn") {
      e.preventDefault(); e.stopPropagation();
      createAndShowSortModal();
      return;
    }

    if (txt.includes("書き出し") || txt.includes("保存 ▾") || txt.includes("Export")) {
      e.preventDefault(); e.stopPropagation();
      toggleDropdownPopover(elem, "export");
      return;
    }

    if (elemId === "sendInviteSubmitBtn" || txt.includes("招待メール送信") || txt.includes("Send Invite")) {
      e.preventDefault(); e.stopPropagation();
      var im = document.getElementById("inviteModal");
      if (im) {
        var emailInput = im.querySelector("input[type='email']") || im.querySelector("#inviteEmailInput");
        var msgInput = im.querySelector("textarea") || im.querySelector("#inviteMsgInput");
        sendInviteEmail(emailInput ? emailInput.value : "", msgInput ? msgInput.value : "");
      }
      return;
    }

    if (!target.closest("#activeDropdownPopover")) {
      var pop = document.getElementById("activeDropdownPopover");
      if(pop) pop.remove();
    }
  });

  document.addEventListener("click", function(e) {
    if(e.target.innerText && (e.target.innerText.includes("メンバー招待") || e.target.innerText.includes("Invite"))) {
      var im = document.getElementById("inviteModal");
      if (!im) {
        im = document.createElement("div"); im.id = "inviteModal"; im.className = "modal-overlay";
        im.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
        im.innerHTML = '<div style="background:#fff;padding:24px;border-radius:8px;width:350px;">' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:16px;"><b>✉️ 共同編集メンバー招待</b><span class="close-btn" style="cursor:pointer;font-size:20px;">✖</span></div>' +
          '<input type="email" id="inviteEmailInput" placeholder="メールアドレス" style="width:100%;padding:8px;margin-bottom:12px;box-sizing:border-box;">' +
          '<textarea id="inviteMsgInput" placeholder="台割の共同編集をお願いします！" style="width:100%;height:60px;padding:8px;margin-bottom:12px;box-sizing:border-box;border:1px solid #ccc;border-radius:4px;"></textarea>' +
          '<button id="sendInviteSubmitBtn" style="width:100%;padding:10px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;">招待メール送信</button>' +
        '</div>';
        document.body.appendChild(im);
      }
      im.classList.add("active"); im.style.display = "flex";
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
    }
    if(e.target.innerText && (e.target.innerText.includes("背景変更") || e.target.innerText.includes("Change BG"))) {
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
      var fileInput = document.createElement("input");
      fileInput.type = "file"; fileInput.accept = "image/*";
      fileInput.onchange = function(evt) {
        if(evt.target.files && evt.target.files.length > 0) {
          uploadCompressedImageToSupabase(evt.target.files[0], "bg_" + Date.now()).then(function(url) { projectState.bgImage = url; syncProjectToCloud(); saveAndRender(); });
        }
      };
      fileInput.click();
    }
  });

  var addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", function() {
      var d = i18nDict[currentLang] || i18nDict.ja;
      var t = prompt(d.addCardPrompt || "カード名を入力してください:", d.addCardDefault || "新規カード");
      if (t) { pushUndo(); var nc = { id: "c_" + Date.now(), title: t, page: "枠外", category: "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] }; projectState.cards.push(nc); syncCardToCloud(nc); saveAndRender(); }
    });
  }

  var editSt = document.getElementById("editStatus");
  if (editSt) {
    editSt.addEventListener("change", function(e) { 
      if (e.target.value === "__add_new_status__") {
        var newName = prompt("新しいステータス名を入力してください:");
        if (newName && newName.trim()) {
           var list = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
           list.push({ name: newName.trim(), color: "#3498db" });
           projectState.customStatuses = list; 
           syncProjectToCloud(); 
           populateStatusOptions(newName.trim());
           if(currentEditingCard) { currentEditingCard.status = newName.trim(); triggerAutoSaveCard(); }
        } else { populateStatusOptions(currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定"); }
      } else {
        triggerAutoSaveCard(); 
        populateStatusOptions(e.target.value); 
      }
    });
  }

  ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener("input", triggerAutoSaveCard); el.addEventListener("change", triggerAutoSaveCard); }
  });

  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) {
    sendBtn.addEventListener("click", function() {
      if (!currentEditingCard) return;
      var u = document.getElementById("chatUserInput").value.trim() || "担当者";
      var m = document.getElementById("chatMsgInput").value.trim();
      if (!m) return;
      var d = new Date(); var timeStr = (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + String(d.getMinutes()).padStart(2, '0');
      
      tempChatsList.push({ user: u, msg: m, time: timeStr });
      document.getElementById("chatMsgInput").value = ""; 
      renderChatThread(); triggerAutoSaveCard();

      invokeSendEmailFunction({
        type: 'update',
        project_name: projectState.title || "新冊子企画",
        title: currentEditingCard.title || "無題",
        recipient: currentUser ? currentUser.email : undefined,
        html: "<p><strong>" + u + "</strong> さんよりコメントが追加されました:</p><blockquote style=\"background:#f4f5f7;padding:8px 12px;border-left:4px solid #0066cc;\">" + m + "</blockquote>"
      });
    });
  }

  var mClose = document.getElementById("modalCloseBtn");
  if (mClose) mClose.addEventListener("click", closeModal);
  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.addEventListener("click", deleteModalCard);
}

function getAllProjectPageSlots() {
  var pages = [];
  pages.push("H1");
  var honbun = projectState.totalPages - 2;
  for (var i = 1; i <= honbun; i++) {
    pages.push(String(i));
  }
  pages.push("H4");
  return pages;
}

function createAndShowSortModal() {
  var sm = document.getElementById("sortModal");
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (!sm) {
    sm = document.createElement("div"); sm.id = "sortModal"; sm.className = "modal-overlay";
    document.body.appendChild(sm);
  }

  sm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
  
  sm.innerHTML = 
    '<div style="background:#fff;padding:24px;border-radius:8px;width:420px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
        '<h3 id="sortTitle" style="margin:0;font-size:16px;">' + d.sortModalTitle + '</h3>' +
        '<button class="close-btn" style="border:none;background:none;font-size:24px;cursor:pointer;color:#a0aec0;">&times;</button>' +
      '</div>' +
      '<p id="sortDesc" style="font-size:12px;color:#718096;margin-top:0;">' + d.sortModalDesc + '</p>' +
      '<div id="sortItemsContainer" style="flex:1;overflow-y:auto;border:1px solid #e2e8f0;border-radius:6px;padding:8px;background:#f7fafc;display:flex;flex-direction:column;"></div>' +
      '<div style="margin-top:16px;text-align:right;">' +
        '<button id="saveSortBtn" style="padding:10px 20px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;">' + d.sortSaveBtn + '</button>' +
      '</div>' +
    '</div>';

  sm.querySelector(".close-btn").onclick = function() { sm.style.display = "none"; sm.classList.remove("active"); };
  sm.querySelector("#saveSortBtn").onclick = function() { saveSortedOrder(); sm.style.display = "none"; sm.classList.remove("active"); };

  sm.style.display = "flex";
  sm.classList.add("active");
  renderSortItems();
}

function renderSortItems() {
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  
  var slots = getAllProjectPageSlots();
  var itemsList = [];

  slots.forEach(function(pageVal) {
    var cardsOnPage = (projectState.cards || []).filter(function(c) { return String(c.page) === pageVal; });
    if (cardsOnPage.length > 0) {
      cardsOnPage.forEach(function(c) { itemsList.push({ pageVal: pageVal, card: c, isBlank: false }); });
    } else {
      itemsList.push({ pageVal: pageVal, card: null, isBlank: true });
    }
  });

  tempSortItemsList = itemsList;
  renderSortItemsWithArray(tempSortItemsList);
}

function renderSortItemsWithArray(arr) {
  tempSortItemsList = arr;
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;

  arr.forEach(function(itemData, index) {
    var item = document.createElement("div");
    item.draggable = true;
    item.style.cssText = "padding:10px;margin-bottom:6px;background:#fff;border:1px solid #cbd5e0;border-radius:6px;cursor:grab;display:flex;align-items:center;gap:12px;box-shadow:0 1px 2px rgba(0,0,0,0.05);";
    
    var pageLabel = itemData.pageVal === "H1" ? (d.frontCover + "(H1)") : (itemData.pageVal === "H4" ? (d.backCover + "(H4)") : (itemData.pageVal + "P"));

    if (!itemData.isBlank && itemData.card) {
      var thumb = itemData.card.thumbnail ? ('<img src="' + itemData.card.thumbnail + '" style="width:36px;height:36px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;">') : '<div style="width:36px;height:36px;background:#edf2f7;border-radius:4px;border:1px solid #e2e8f0;"></div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + thumb + '<div style="flex:1;font-size:13px;font-weight:500;">' + (itemData.card.title || "無題") + ' <span style="color:#3182ce;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    } else {
      var emptyThumb = '<div style="width:36px;height:36px;background:#f7fafc;border:1px dashed #cbd5e0;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#a0aec0;font-size:10px;">白紙</div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + emptyThumb + '<div style="flex:1;font-size:13px;color:#a0aec0;">' + (d.emptyPageTitle || "(空白ページ)") + ' <span style="color:#718096;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    }

    item.ondragstart = function(e) { draggedSortIndex = index; item.style.opacity = "0.4"; };
    item.ondragover = function(e) { e.preventDefault(); item.style.borderTop = "3px solid #3182ce"; };
    item.ondragleave = function(e) { item.style.borderTop = "1px solid #cbd5e0"; };
    item.ondrop = function(e) {
      e.preventDefault(); item.style.borderTop = "1px solid #cbd5e0";
      if (draggedSortIndex !== null && draggedSortIndex !== index) {
        var draggedItem = tempSortItemsList.splice(draggedSortIndex, 1)[0];
        tempSortItemsList.splice(index, 0, draggedItem);
        renderSortItemsWithArray(tempSortItemsList);
      }
    };
    item.ondragend = function() { item.style.opacity = "1"; };
    container.appendChild(item);
  });
}

function saveSortedOrder() {
  pushUndo();
  var slots = getAllProjectPageSlots();
  tempSortItemsList.forEach(function(itemData, idx) {
    var assignedPage = slots[idx] || slots[slots.length - 1];
    if (!itemData.isBlank && itemData.card) {
      var targetCard = projectState.cards.find(function(pc) { return pc.id === itemData.card.id; });
      if (targetCard) targetCard.page = assignedPage;
    }
  });
  syncProjectToCloud(); saveAndRender();
}

function showConflictModal(draggedCardIds, targetPageNum, isNewFile) {
  var cm = document.getElementById("conflictModal");
  var d = i18nDict[currentLang] || i18nDict.ja;

  if (!cm) {
    cm = document.createElement("div"); cm.id = "conflictModal"; cm.className = "modal-overlay";
    cm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;";
    cm.innerHTML = 
      '<div style="background:#fff;padding:24px;border-radius:8px;width:380px;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
        '<h3 style="margin-top:0;font-size:16px;">' + d.conflictTitle + '</h3>' +
        '<p style="font-size:13px;color:#4a5568;">' + d.conflictMsg + '</p>' +
        '<div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;">' +
          '<button id="conflictShiftBtn" style="padding:10px;background:#3182ce;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.shiftOpt + '</button>' +
          '<button id="conflictSwapBtn" style="padding:10px;background:#2b6cb0;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.swapOpt + '</button>' +
          '<button id="conflictStackBtn" style="padding:10px;background:#4a5568;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.stackOpt + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(cm);
  }

  cm.style.display = "flex"; cm.classList.add("active");

  cm.querySelector("#conflictShiftBtn").onclick = function() { executeConflictResolution("shift", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictSwapBtn").onclick = function() { executeConflictResolution("swap", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictStackBtn").onclick = function() { executeConflictResolution("stack", draggedCardIds, targetPageNum); cm.style.display = "none"; };
}

function executeConflictResolution(mode, draggedCardIds, targetPageNum) {
  pushUndo();
  var targetP = parseInt(targetPageNum, 10);
  var cards = projectState.cards || [];

  if (mode === "stack") {
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "swap") {
    var existingCard = cards.find(function(x) { return String(x.page) === String(targetPageNum) && !draggedCardIds.includes(x.id); });
    var firstDragged = cards.find(function(x) { return x.id === draggedCardIds[0]; });
    var sourcePage = firstDragged ? firstDragged.page : "枠外";
    if (existingCard) existingCard.page = sourcePage;
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "shift") {
    if (!isNaN(targetP)) {
      cards.forEach(function(c) {
        var pNum = parseInt(c.page, 10);
        if (!isNaN(pNum) && pNum >= targetP && !draggedCardIds.includes(c.id)) { c.page = String(pNum + 1); }
      });
    }
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  }

  syncProjectToCloud(); saveAndRender();
}

function triggerAutoSaveCard() {
  if (!currentEditingCard) return;
  saveModalCardDataToMemory(); syncCardToCloud(currentEditingCard); saveToLocalStorage(); renderGrid();

  var saveBtn = document.getElementById("saveCardBtn") || document.querySelector("button.save-btn");
  if (saveBtn) {
    saveBtn.className = ""; 
    saveBtn.style.cssText = "background:transparent !important; border:none !important; color:#718096 !important; font-size:13px !important; box-shadow:none !important; cursor:default; pointer-events:none; padding:0; display:block; width:100%; text-align:right;";
    saveBtn.innerText = (currentLang === "en") ? "Saving..." : "自動保存中...";
    setTimeout(function() { saveBtn.innerText = (currentLang === "en") ? "✓ Saved" : "✓ 保存完了"; }, 800);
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
  
  translateModal(); renderProjectDropdown(); renderPageSelectOptions(); renderGrid(); updateUndoRedoButtons();
}

function translateModal() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var editM = document.getElementById("editModal");
  if (!editM) return;

  var labels = editM.querySelectorAll("label, div, span, b, h3");
  labels.forEach(function(l) {
     var t = l.innerText.trim();
     if (t === "タイトル・ファイル名" || t === "Title / Filename") l.innerText = d.cardTitle;
     if (t === "カテゴリ / エリア" || t === "Category") l.innerText = d.category;
     if (t === "ステータス (進行状況)" || t === "Status") l.innerText = d.status;
     if (t === "配置スタイル (重ね/見開き)" || t === "Layout Style") l.innerText = d.layoutStyle;
     if (t === "担当者" || t === "Assignee") l.innerText = d.assignee;
     if (t === "詳細メモ・指示事項" || t === "Memo / Instructions") l.innerText = d.memo;
     if (t === "チャット・コメントスレッド" || t === "Chat / Comments") l.innerText = d.chat;
     if (t === "カードの詳細編集" || t === "Card Details") l.innerText = d.editModalTitle;
  });

  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.innerText = d.deleteCard;
  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) sendBtn.innerText = d.send;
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

function renderPageSelectOptions() {
  var ps = document.getElementById("pageSelect"); if (!ps) return;
  var currentVal = projectState.totalPages || 20;
  ps.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  [16, 20].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P"; if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [24, 28, 32, 36, 40, 48].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planStandard || "(スタンダード)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [52, 60, 64, 100].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planPremium || "(プレミアム)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  
  if (![16,20,24,28,32,36,40,48,52,60,64,100].includes(currentVal)) { var opt = document.createElement("option"); opt.value = currentVal; opt.innerText = currentVal + " P"; opt.selected = true; ps.appendChild(opt); }
  var customOpt = document.createElement("option"); customOpt.value = "__custom__"; customOpt.innerText = d.addCustomPage || "+ カスタムページ数を指定..."; ps.appendChild(customOpt);
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); updateUndoRedoButtons(); }

function renderGrid() {
  renderProjectDropdown(); renderPageSelectOptions(); renderCollaborators();
  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  if (!grid) return;
  grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";
  
  var titleEl = document.getElementById("projectTitle");
  if (titleEl) {
    titleEl.innerText = projectState.title || "新冊子企画";
    titleEl.style.cursor = "pointer";
  }

  var logoEl = document.querySelector(".app-logo, .logo");
  if (logoEl) { logoEl.innerHTML = "<b style='font-size:18px;'>PageLayout</b>"; }

  if (projectState.bgImage) {
    document.body.style.backgroundImage = "url('" + projectState.bgImage + "')";
    document.body.style.backgroundSize = "cover"; document.body.style.backgroundPosition = "center";
  } else { document.body.style.backgroundImage = "none"; }

  var isRight = projectState.binding === "right";
  var honbun = projectState.totalPages - 2;
  var d = i18nDict[currentLang] || i18nDict.ja;
  var pairsData = [];
  
  if (isRight) {
    grid.style.direction = "rtl";
    pairsData.push({ labelL: d.backCover+"(H4)", labelR: d.frontCover+"(H1)", pageL: "H4", pageR: "H1", title: d.coverLabel || "表紙・裏表紙" });
    for (var i = 1; i <= honbun; i += 2) { 
      pairsData.push({ labelL: (i + 1) + " P", labelR: i + " P", pageL: String(i + 1), pageR: String(i), title: i + " - " + (i + 1) + " P" }); 
    }
  } else {
    grid.style.direction = "ltr";
    pairsData.push({ labelL: d.frontCover+"(H1)", labelR: d.backCover+"(H4)", pageL: "H1", pageR: "H4", title: d.coverLabel || "表紙・裏表紙" });
    for (var j = 1; j <= honbun; j += 2) { 
      pairsData.push({ labelL: j + " P", labelR: (j + 1) + " P", pageL: String(j), pageR: String(j + 1), title: j + " - " + (j + 1) + " P" }); 
    }
  }

  pairsData.forEach(function(p) { createPairContainer(grid, p.labelL, p.labelR, p.pageL, p.pageR, p.title); });
  if (wg) { setupDropZone(wg, "枠外"); projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); }); }
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  var container = document.createElement("div"); container.className = "pair-container";
  container.style.direction = "ltr"; 
  var header = document.createElement("div"); header.className = "pair-header"; header.innerText = pairTitle;
  var body = document.createElement("div"); body.className = "pair-body";
  body.appendChild(createPageBox(pageValL, labelL, false)); body.appendChild(createPageBox(pageValR, labelR, false));
  container.appendChild(header); container.appendChild(body); targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText, hasSpread) {
  var box = document.createElement("div"); box.className = "page-box"; box.innerHTML = '<div class="page-label">' + labelText + '</div>';
  setupDropZone(box, pageNum); projectState.cards.filter(function(c) { return c.page === pageNum; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
  return box;
}

function createCardElement(card) {
  var el = document.createElement("div"); el.className = "layout-card"; el.draggable = true; el.id = card.id;
  var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img" alt="サムネイル">') : "";
  var statusColor = getStatusColor(card.status);
  var d = i18nDict[currentLang] || i18nDict.ja;
  var dispStatus = d[card.status] || card.status;
  
  var statusHtml = card.status ? ('<span class="card-badge card-badge-status" style="background-color:' + statusColor + '; color:#fff;">' + dispStatus + '</span>') : "";
  el.innerHTML = imgHtml + '<div class="card-badges-row">' + statusHtml + '</div><div class="card-title">' + card.title + '</div>';
  
  el.addEventListener("dragstart", function(e) { selectedCardIds.clear(); selectedCardIds.add(card.id); e.dataTransfer.setData("text/plain", JSON.stringify(Array.from(selectedCardIds))); });
  el.addEventListener("click", function() { openModal(card); });
  return el;
}

function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);
  element.addEventListener("dragover", function(e) { e.preventDefault(); e.stopPropagation(); });
  element.addEventListener("drop", function(e) {
    e.preventDefault(); e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      var file = e.dataTransfer.files[0]; pushUndo();
      var isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
      var newCardId = "c_" + Date.now();
      var nc = { id: newCardId, title: file.name.replace(/\.[^/.]+$/, ""), page: pageNum, category: isPdf ? "PDF" : "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] };
      
      var existingCards = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum); });
      projectState.cards.push(nc); saveAndRender();

      uploadCompressedImageToSupabase(file, newCardId).then(function(url) {
        nc.thumbnail = url;
        if (existingCards.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
          showConflictModal([newCardId], pageNum, true);
        } else { syncCardToCloud(nc); saveAndRender(); }
      });
      return;
    }

    var rawData = e.dataTransfer.getData("text/plain"); var draggedIds = [];
    try { draggedIds = JSON.parse(rawData); } catch (err) { if (rawData) draggedIds = [rawData]; }
    if (!draggedIds.length) return;
    
    var existingCardsOnTarget = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum) && !draggedIds.includes(c.id); });

    if (existingCardsOnTarget.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
      showConflictModal(draggedIds, pageNum, false);
    } else {
      pushUndo(); var targetP = parseInt(pageNum, 10);
      draggedIds.forEach(function(id, idx) {
        var card = projectState.cards.find(function(c) { return c.id === id; });
        if (card) { if (!isNaN(targetP)) card.page = String(targetP + idx); else card.page = pageNum; syncCardToCloud(card); }
      });
      selectedCardIds.clear(); saveAndRender();
    }
  });
}

function openModal(card) {
  currentEditingCard = card; tempThumbnailBase64 = card.thumbnail || ""; tempChatsList = card.chats ? card.chats.slice() : [];
  tempLinksList = card.links ? card.links.slice() : []; tempFilesList = card.files ? card.files.slice() : [];

  var tEl = document.getElementById("editTitle"); if (tEl) tEl.value = card.title || ""; 
  var cEl = document.getElementById("editCategory"); if (cEl) cEl.value = card.category || "";
  var aEl = document.getElementById("editAssignee"); if (aEl) aEl.value = card.assignee || ""; 
  var mEl = document.getElementById("editMemo"); if (mEl) mEl.value = card.memo || ""; 
  
  if (cEl && cEl.closest(".form-group, div")) cEl.closest(".form-group, div").style.display = "none";
  if (aEl && aEl.closest(".form-group, div")) aEl.closest(".form-group, div").style.display = "none";
  
  if (mEl) {
    var memoBox = mEl.parentElement;
    var previewContainer = document.getElementById("memoImagePreviews");
    if (!previewContainer) {
      previewContainer = document.createElement("div"); previewContainer.id = "memoImagePreviews";
      previewContainer.style.cssText = "display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;";
      memoBox.insertBefore(previewContainer, mEl);
    }
    renderMemoImagePreviews();

    mEl.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "#ebf8ff"; };
    mEl.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = ""; };
    mEl.ondrop = function(e) {
      e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "";
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        Array.from(e.dataTransfer.files).forEach(function(file) {
          if (file.type.startsWith("image/")) {
            uploadCompressedImageToSupabase(file, "file_" + Date.now()).then(function(url) {
              tempFilesList.push(url); card.files = tempFilesList;
              renderMemoImagePreviews(); triggerAutoSaveCard();
            });
          }
        });
      }
    };
  }

  setupLinkAddLogic(card); setupModalImageDropZone(card); setupModalPageNavigation(card);
  var chatUser = document.getElementById("chatUserInput");
  if (chatUser && currentUser) { chatUser.value = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0]; }
  
  populateStatusOptions(card.status || "未設定"); renderChatThread();
  var editM = document.getElementById("editModal"); if (editM) editM.classList.add("active");
  
  document.querySelectorAll("#editModal button").forEach(function(b) {
    if (b.innerText && (b.innerText.includes("保存する") || b.innerText.includes("Save"))) { b.style.display = "none"; }
  });
}

function showLargeImageModal(imageUrl) {
  var viewer = document.getElementById("imageViewerModal");
  if (!viewer) {
    viewer = document.createElement("div"); viewer.id = "imageViewerModal"; viewer.className = "modal-overlay";
    viewer.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:10000; display:flex; align-items:center; justify-content:center; cursor:zoom-out;";
    viewer.innerHTML = '<div style="position:relative; max-width:90%; max-height:90%;"><img id="largeImageElement" style="max-width:100%; max-height:85vh; object-fit:contain; border-radius:6px; box-shadow:0 4px 20px rgba(0,0,0,0.5);"><span class="close-btn" style="position:absolute; top:-30px; right:-10px; color:#fff; font-size:30px; cursor:pointer;">&times;</span></div>';
    document.body.appendChild(viewer);
  }
  document.getElementById("largeImageElement").src = imageUrl;
  viewer.style.display = "flex"; viewer.classList.add("active");
}

function renderMemoImagePreviews() {
  var container = document.getElementById("memoImagePreviews"); if (!container) return;
  container.innerHTML = "";
  tempFilesList.forEach(function(url, idx) {
    if(!url) return;
    var wrapper = document.createElement("div");
    wrapper.style.cssText = "position:relative; display:inline-block; cursor:pointer;";
    var img = document.createElement("img");
    img.src = url; img.style.cssText = "width:60px; height:60px; object-fit:cover; border-radius:4px; border:1px solid #cbd5e0; transition:transform 0.1s;";
    img.title = "クリックして拡大"; img.onclick = function(e) { e.stopPropagation(); showLargeImageModal(url); };
    
    var delBtn = document.createElement("span"); delBtn.innerText = "×";
    delBtn.style.cssText = "position:absolute; top:-6px; right:-6px; background:#e74c3c; color:#fff; border-radius:50%; width:16px; height:16px; font-size:10px; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:2;";
    delBtn.onclick = function(e) {
      e.stopPropagation(); tempFilesList.splice(idx, 1);
      if(currentEditingCard) currentEditingCard.files = tempFilesList;
      renderMemoImagePreviews(); triggerAutoSaveCard();
    };
    wrapper.appendChild(img); wrapper.appendChild(delBtn); container.appendChild(wrapper);
  });
}

function setupLinkAddLogic(card) {
  var inputs = Array.from(document.querySelectorAll("#editModal input"));
  var linkNameInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("リンク名"); });
  var linkUrlInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("URL"); });
  var addBtn = Array.from(document.querySelectorAll("#editModal button, #editModal .btn")).find(function(b) { return b.innerText && (b.innerText.includes("追加") || b.innerText.includes("Add")); });

  var listContainer = document.getElementById("linksListContainer");
  if (!listContainer && linkUrlInput) {
    listContainer = document.createElement("div"); listContainer.id = "linksListContainer";
    listContainer.style.cssText = "margin-top:8px; display:flex; flex-direction:column; gap:4px;";
    linkUrlInput.closest(".form-group, div").appendChild(listContainer);
  }

  var renderLinks = function() {
    if (!listContainer) return;
    listContainer.innerHTML = "";
    tempLinksList.forEach(function(l, idx) {
      var item = document.createElement("div");
      item.style.cssText = "display:flex; align-items:center; justify-content:space-between; background:#edf2f7; padding:4px 8px; border-radius:4px; font-size:12px;";
      item.innerHTML = '<a href="' + l.url + '" target="_blank" style="color:#3182ce; text-decoration:underline;">🔗 ' + (l.title || l.url) + '</a><span style="color:#e74c3c; cursor:pointer; font-weight:bold; margin-left:8px;">×</span>';
      item.querySelector("span").onclick = function() { tempLinksList.splice(idx, 1); card.links = tempLinksList; renderLinks(); triggerAutoSaveCard(); };
      listContainer.appendChild(item);
    });
  };

  if (addBtn) {
    addBtn.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var title = linkNameInput ? linkNameInput.value.trim() : ""; var url = linkUrlInput ? linkUrlInput.value.trim() : "";
      if (!url) return; if (!url.startsWith("http")) url = "https://" + url;
      tempLinksList.push({ title: title || url, url: url }); card.links = tempLinksList;
      if (linkNameInput) linkNameInput.value = ""; if (linkUrlInput) linkUrlInput.value = "";
      renderLinks(); triggerAutoSaveCard();
    };
  }
  renderLinks();
}

function renderModalPreviewImage(card) {
  var previewContainer = document.getElementById("thumbPreviewContainer"); if (!previewContainer) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (card && card.thumbnail) { previewContainer.innerHTML = '<img src="' + card.thumbnail + '" style="width:100%; height:100%; object-fit:contain; border-radius:4px; cursor:pointer;" alt="プレビュー" title="クリックして拡大">'; } 
  else { previewContainer.innerHTML = '<span class="thumb-placeholder">' + (d.dropPlaceholder || "画像・PDFをドラッグ＆ドロップ") + '</span>'; }
}

function setupModalImageDropZone(card) {
  var dropzone = document.getElementById("thumbDropzone"); var fileInput = document.getElementById("thumbFileInput");
  if (!dropzone) return;
  renderModalPreviewImage(card);
  dropzone.onclick = function(e) { 
    if(e.target.id === 'removeThumbBtn') return; 
    if(card && card.thumbnail && e.target.tagName === 'IMG') { showLargeImageModal(card.thumbnail); return; }
    if (fileInput) fileInput.click(); 
  };
  if (fileInput) { fileInput.onchange = function(e) { if (e.target.files && e.target.files.length > 0) handleModalFileUpload(e.target.files[0], card); }; }
  dropzone.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "#ebf8ff"; };
  dropzone.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; };
  dropzone.ondrop = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; if (e.dataTransfer.files && e.dataTransfer.files.length > 0) handleModalFileUpload(e.dataTransfer.files[0], card); };
}

function handleModalFileUpload(file, card) {
  uploadCompressedImageToSupabase(file, card.id).then(function(base64Url) { card.thumbnail = base64Url; setupModalImageDropZone(card); triggerAutoSaveCard(); });
}

function getPageSortValue(pageStr) {
  if (!pageStr) return 9999;
  var p = String(pageStr).toUpperCase();
  if (p === "H1" || p === "表紙") return -2; if (p === "H2" || p === "表紙裏") return -1;
  if (p === "H3" || p === "裏表紙裏") return 9997; if (p === "H4" || p === "裏表紙") return 9998;
  if (p === "枠外") return 10000; if (p === "中止") return 10001;
  var num = parseInt(p, 10); return isNaN(num) ? 9999 : num;
}

function setupModalPageNavigation(currentCard) {
  var prevBtn = document.getElementById("prevPageBtn") || document.querySelector(".left-arrow"); 
  var nextBtn = document.getElementById("nextPageBtn") || document.querySelector(".right-arrow");
  var allCards = projectState.cards || [];
  var sortedCards = allCards.slice().sort(function(a, b) { return getPageSortValue(a.page) - getPageSortValue(b.page); });
  var currentIndex = sortedCards.findIndex(function(c) { return c.id === currentCard.id; });
  if (currentIndex === -1) return;
  var len = sortedCards.length; var isRightBinding = projectState.binding === "right";

  if (prevBtn) {
    var newPrev = prevBtn.cloneNode(true); prevBtn.parentNode.replaceChild(newPrev, prevBtn);
    newPrev.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var nextIndex = isRightBinding ? (currentIndex + 1) % len : (currentIndex - 1 + len) % len;
      saveModalCardDataToMemory(); openModal(sortedCards[nextIndex]);
    };
  }
  if (nextBtn) {
    var newNext = nextBtn.cloneNode(true); nextBtn.parentNode.replaceChild(newNext, nextBtn);
    newNext.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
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
  } else {
    var d = i18nDict[currentLang] || i18nDict.ja;
    b.innerHTML = '<span style="font-size:11px;color:#a0aec0;text-align:center;">' + (d.statusUnset==="Unset" ? "No comments" : "コメントなし") + '</span>'; 
  }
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
  targetCard.chats = tempChatsList; targetCard.links = tempLinksList; targetCard.files = tempFilesList;
}

function closeModal() { var editM = document.getElementById("editModal"); if (editM) editM.classList.remove("active"); currentEditingCard = null; }
function deleteModalCard() {
  if (!currentEditingCard) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (confirm(d.confirmDeleteCard || "このカードを削除しますか？")) { deleteCardFromCloud(currentEditingCard.id); projectState.cards = projectState.cards.filter(function(c) { return c.id !== currentEditingCard.id; }); closeModal(); saveAndRender(); }
}

// 🌟 Supabase Edge Functions (send-email) 呼び出し用共通関数
function invokeSendEmailFunction(payload) {
  var client = getSupabaseClient();
  if (!client) {
    console.warn("Supabase client is not initialized.");
    return Promise.resolve({ success: false, error: "Supabase Client 未初期化" });
  }
  return client.functions.invoke('send-email', {
    body: payload
  }).then(function(res) {
    if (res.error) {
      console.error("Edge Function Invoke Error:", res.error);
      return { success: false, error: res.error.message || res.error };
    }
    return res.data || { success: true };
  }).catch(function(err) {
    console.error("Edge Function Call Exception:", err);
    return { success: false, error: err.message || err };
  });
}  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:",
    leftBinding: "Left-to-Right (Catalogs, Pamphlets)", 
    rightBinding: "Right-to-Left (Vertical, Books, Reports)",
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
    save: "Saving...", cancel: "Cancel", sendInvite: "Send Invite",
    frontCover: "Front Cover", backCover: "Back Cover", spreadLabel: "", youOwner: "You (Owner)",
    statusUnset: "Unset", statusRough: "Rough", status1st: "1st Check",
    status2nd: "Revising", statusCheck: "Done", statusDone: "Approved",
    sortModalTitle: "Sort Pages", sortModalDesc: "Drag and drop to reorder pages (including empty pages).",
    sortSaveBtn: "Save Order", emptyPageTitle: "(Empty Page)",
    menuExport: "Export ▾", menuTools: "Tools ▾",
    addNewProj: "+ New Project...", planStandard: "(Standard)",
    planPremium: "(Premium)", addCustomPage: "+ Custom Pages...",
    addCardPrompt: "Enter Card Name:", addCardDefault: "New Card",
    newProjectPrompt: "Enter New Project Name:", newProjectDefault: "New Project",
    renameProjectPrompt: "Change Project Title:", confirmDeleteCard: "Delete this card?",
    conflictTitle: "Conflict Resolution",
    conflictMsg: "There is already a card on this page.",
    shiftOpt: "Shift remaining pages", swapOpt: "Swap card locations",
    stackOpt: "Stack together"
  }
};

var currentLang = "ja";

var defaultCustomStatuses = [
  { name: "未設定", color: "#a0aec0" }, { name: "ラフ", color: "#f1c40f" },
  { name: "初校", color: "#3498db" }, { name: "再校", color: "#e74c3c" },
  { name: "責了", color: "#2ecc71" }, { name: "校了", color: "#9b59b6" }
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
var tempSortItemsList = []; var draggedSortIndex = null;

document.addEventListener("DOMContentLoaded", function() {
  loadFromLocalStorage();
  
  document.querySelectorAll(".dropdown-menu").forEach(function(m) { m.remove(); });
  document.querySelectorAll("span, i, a, div").forEach(function(e) {
    if (e.innerText && e.innerText.trim() === "✏️") e.remove();
  });

  initEvents(); 
  initModalBackdropEvents();
  updateUndoRedoButtons(); 

  var client = getSupabaseClient();
  if (client) {
    client.auth.onAuthStateChange(function(event, session) {
      if (session && session.user) {
        currentUser = session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
      } else if (event === 'SIGNED_OUT' || (!session && !window.location.hash.includes('access_token'))) {
        showLoginModal(); saveAndRender();
      }
    });
    client.auth.getSession().then(function(res) {
      if (res.data && res.data.session) {
        currentUser = res.data.session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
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
  document.addEventListener("click", function(e) {
    if (e.target.classList.contains("modal-backdrop") || e.target.classList.contains("modal-overlay") || e.target.id === "inviteModal" || e.target.id === "sortModal" || e.target.id === "editModal" || e.target.id === "imageViewerModal" || e.target.id === "conflictModal") {
      e.target.classList.remove("active"); e.target.style.display = "none";
      if(e.target.id === "editModal") currentEditingCard = null;
    }
    if (e.target.closest(".close-btn") || e.target.closest(".modal-close") || e.target.innerText === "×" || e.target.innerText === "✖") {
      var modal = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (modal) { modal.classList.remove("active"); modal.style.display = "none"; if(modal.id === "editModal") currentEditingCard = null; }
    }
    if (e.target.innerText && e.target.innerText.includes("キャンセル")) {
      var m = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (m) { m.classList.remove("active"); m.style.display = "none"; }
    }
  });
}

function showLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.add("active"); lm.style.display = "flex"; } }
function hideLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.remove("active"); lm.style.display = "none"; } }

function initAuthEvents() { /* 認証初期化 */ }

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
      if (p.collaborators) {
        try { projectState.collaborators = typeof p.collaborators === 'string' ? JSON.parse(p.collaborators) : p.collaborators; } catch(e){}
      }
      if (p.custom_statuses) {
        try { projectState.customStatuses = typeof p.custom_statuses === 'string' ? JSON.parse(p.custom_statuses) : p.custom_statuses; } catch(e){}
      }
    }
    return client.from('cards').select('*').eq('project_id', projectState.id).then(function(cRes) {
      if (cRes.data && cRes.data.length > 0) {
        var localCards = projectState.cards || [];
        projectState.cards = cRes.data.map(function(c) {
          var existing = localCards.find(function(lc) { return lc.id === c.id; }) || {};
          
          var parsedFiles = c.files || [];
          var parsedLinks = c.links || [];
          var parsedChats = c.chats || [];
          if (typeof c.files === 'string') try { parsedFiles = JSON.parse(c.files); } catch(e){}
          if (typeof c.links === 'string') try { parsedLinks = JSON.parse(c.links); } catch(e){}
          if (typeof c.chats === 'string') try { parsedChats = JSON.parse(c.chats); } catch(e){}

          return {
            id: c.id, title: c.title || existing.title || "無題", page: c.page || existing.page || "枠外", 
            category: c.category || existing.category || "未設定", status: c.status || existing.status || "未設定",
            layoutType: c.layout_type || existing.layoutType || "normal", assignee: c.assignee || existing.assignee || "", 
            memo: c.memo || existing.memo || "", thumbnail: c.thumbnail_url || existing.thumbnail || "",
            files: parsedFiles, links: parsedLinks, chats: parsedChats
          };
        });
      }
    });
  }).catch(function(err){ console.warn("Cloud Fetch Warn:", err); });
}

function subscribeToCloudChanges() {
  var client = getSupabaseClient(); if (!client) return;
  client.removeAllChannels();
  client.channel('realtime_all_' + projectState.id).on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() { 
    fetchProjectAndCardsFromCloud().then(function() { 
      saveAndRender(); 
      if(currentEditingCard) {
        var updatedCard = projectState.cards.find(function(c) { return c.id === currentEditingCard.id; });
        if(updatedCard) {
          tempFilesList = updatedCard.files || [];
          tempLinksList = updatedCard.links || [];
          renderMemoImagePreviews();
        }
      }
    }); 
  }).subscribe();
}

function syncAllCardsToCloudWithDetails() {
  var client = getSupabaseClient(); if (!client) return Promise.resolve({ success: false });
  var uId = currentUser ? currentUser.id : "43845eac-f74e-a47b-a56c-e2c6547a8b37";

  return client.from('projects').upsert({ 
    id: projectState.id, user_id: uId, title: projectState.title, total_pages: projectState.totalPages, 
    binding: projectState.binding, bg_image: projectState.bgImage,
    collaborators: projectState.collaborators || [],
    custom_statuses: projectState.customStatuses || defaultCustomStatuses
  }).then(function(pRes) {
    if (pRes.error) console.warn("Project Sync Error:", pRes.error.message);
    if (!projectState.cards || projectState.cards.length === 0) return { success: true };
    var cardRecords = projectState.cards.map(function(c) { 
      return { 
        id: c.id, project_id: projectState.id, title: c.title || "無題", 
        page: String(c.page || "枠外"), status: c.status || "未設定",
        memo: c.memo || "", thumbnail_url: c.thumbnail || "",
        files: c.files || [],
        links: c.links || [],
        chats: c.chats || []
      }; 
    });
    return client.from('cards').upsert(cardRecords).then(function(cRes) {
      if (cRes.error) console.warn("Cards Sync Error:", cRes.error.message);
      return { success: true }; 
    }).catch(function(err){ console.warn("Cards Sync Exception:", err); });
  }).catch(function(err){ console.warn("Projects Sync Exception:", err); });
}

function syncProjectToCloud() { syncAllCardsToCloudWithDetails(); }
function syncCardToCloud(c) { syncAllCardsToCloudWithDetails(); }
function deleteCardFromCloud(id) { var client = getSupabaseClient(); if (client) client.from('cards').delete().eq('id', id).catch(function(){}); }

function processFileToFastThumbnail(file, maxPx, quality, cb) {
  if (!file) return cb("");
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var cv = document.createElement("canvas"); 
      var w = img.width, h = img.height;
      if (w > maxPx || h > maxPx) {
        if (w > h) { h = Math.round(h * maxPx / w); w = maxPx; }
        else { w = Math.round(w * maxPx / h); h = maxPx; }
      }
      cv.width = w; cv.height = h;
      var ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      cb(cv.toDataURL("image/jpeg", quality));
    };
    img.onerror = function() { cb(""); };
    img.src = e.target.result;
  };
  reader.onerror = function() { cb(""); };
  reader.readAsDataURL(file);
}

function uploadCompressedImageToSupabase(file, cardId) {
  return new Promise(function(resolve) { processFileToFastThumbnail(file, 800, 0.65, function(base64) { resolve(base64); }); });
}

function getStatusList() { return projectState.customStatuses || defaultCustomStatuses; }

function getStatusColor(statusName) {
  var list = getStatusList();
  var found = list.find(function(s) { return (typeof s === 'object') ? (s.name === statusName) : (s === statusName); });
  if (found && typeof found === 'object' && found.color) return found.color;
  return "#718096";
}

function populateStatusOptions(selVal) {
  var s = document.getElementById("editStatus"); if (!s) return;
  s.innerHTML = "";
  var list = getStatusList();
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  list.forEach(function(stObj) {
    var name = typeof stObj === 'object' ? stObj.name : stObj;
    var o = document.createElement("option"); o.value = name; o.innerText = d[name] || name;
    if (name === selVal) o.selected = true; s.appendChild(o);
  });

  var addOpt = document.createElement("option");
  addOpt.value = "__add_new_status__";
  addOpt.innerText = "+ 新規ステータス追加...";
  s.appendChild(addOpt);

  var currentColor = getStatusColor(selVal);
  s.style.backgroundColor = (selVal === "未設定") ? "#fff" : currentColor;
  s.style.color = (selVal === "未設定") ? "#2d3748" : "#fff";
  s.style.fontWeight = "bold";

  var existingPalette = document.getElementById("miniColorPalette");
  if(existingPalette) existingPalette.remove();

  var palette = document.createElement("div");
  palette.id = "miniColorPalette";
  palette.style.cssText = "display:flex; flex-wrap:wrap; width:220px; gap:6px; margin-top:8px;";
  
  var colors = ["#2ecc71", "#f1c40f", "#f39c12", "#ff6b81", "#a29bfe", "#54a0ff", "#48dbfb", "#8dc63f", "#e056fd", "#7f8c8d"];

  colors.forEach(function(c) {
    var dot = document.createElement("div");
    dot.style.cssText = "width:32px; height:24px; border-radius:4px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:bold; background-color:" + c + "; transition:transform 0.1s;";
    
    if (c === currentColor && selVal !== "未設定") {
      dot.innerHTML = "✓";
      dot.style.boxShadow = "0 0 0 2px #fff, 0 0 0 2px " + c;
    }
    
    dot.onclick = function(e) {
      e.stopPropagation();
      if(selVal === "未設定") return;
      
      var stList = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
      var st = stList.find(function(x) { return x.name === selVal; });
      if(st) { st.color = c; } 
      else { stList.push({ name: selVal, color: c }); }
      
      projectState.customStatuses = stList;
      syncProjectToCloud();
      populateStatusOptions(selVal); 
      saveAndRender(); 
      triggerAutoSaveCard();
    };
    dot.onmouseover = function() { dot.style.transform = "scale(1.1)"; };
    dot.onmouseout = function() { dot.style.transform = "scale(1)"; };
    palette.appendChild(dot);
  });
  
  s.parentNode.appendChild(palette);
}

function pushUndo() { undoStack.push(JSON.stringify(projectState)); redoStack = []; updateUndoRedoButtons(); }
function performUndo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(undoStack.pop());
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}
function performRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(redoStack.pop()));
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}

function updateUndoRedoButtons() {
  var allBtns = Array.from(document.querySelectorAll("button, .btn, span, a, div"));
  var uBtn = document.getElementById("undoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("戻る"); });
  var rBtn = document.getElementById("redoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("進む"); });
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (uBtn) {
    uBtn.id = "undoBtn"; uBtn.innerText = d.undo + " (" + undoStack.length + ")"; uBtn.onclick = performUndo;
    if (undoStack.length > 0) { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold; margin-right:8px;"; } 
    else { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default; margin-right:8px;"; }
  }
  if (rBtn) {
    rBtn.id = "redoBtn"; rBtn.innerText = d.redo + " (" + redoStack.length + ")"; rBtn.onclick = performRedo;
    if (redoStack.length > 0) { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold;"; } 
    else { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default;"; }
  }
}

function exportToPdf() { window.print(); }
function exportToJpg() {
  var grid = document.getElementById("daiwariGrid") || document.body;
  if (window.html2canvas) {
    html2canvas(grid).then(function(canvas) {
      var link = document.createElement('a');
      link.download = (projectState.title || 'PageLayout') + '.jpg';
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
    });
  } else { window.print(); }
}

function toggleDropdownPopover(targetBtn, menuType) {
  var existing = document.getElementById("activeDropdownPopover");
  if (existing) {
    var same = existing.dataset.type === menuType;
    existing.remove();
    if (same) return;
  }

  var rect = targetBtn.getBoundingClientRect();
  var menu = document.createElement("div");
  menu.id = "activeDropdownPopover";
  menu.dataset.type = menuType;
  menu.style.cssText = "position:fixed; top:" + (rect.bottom + 4) + "px; left:" + rect.left + "px; background:#fff; border:1px solid #cbd5e0; border-radius:8px; box-shadow:0 10px 25px rgba(0,0,0,0.15); z-index:10000; display:flex; flex-direction:column; min-width:160px; overflow:hidden; padding:4px 0;";

  var d = i18nDict[currentLang] || i18nDict.ja;
  var items = [
    { label: "📄 " + d.exportPdf, action: exportToPdf },
    { label: "🖼️ " + d.exportJpg, action: exportToJpg },
    { label: "💾 " + d.exportJson, action: exportProjectJson },
    { label: "📂 " + d.importJson, action: importProjectJson }
  ];

  items.forEach(function(it) {
    var row = document.createElement("div");
    row.style.cssText = "padding:10px 16px; font-size:13px; color:#2d3748; cursor:pointer; transition:background 0.1s;";
    row.innerText = it.label;
    row.onmouseover = function() { row.style.background = "#ebf8ff"; };
    row.onmouseout = function() { row.style.background = "#fff"; };
    row.onclick = function(e) {
      e.stopPropagation();
      menu.remove();
      it.action();
    };
    menu.appendChild(row);
  });

  document.body.appendChild(menu);
}

function exportProjectJson() {
  var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectState, null, 2));
  var downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", (projectState.title || "pagelayout") + ".json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function importProjectJson() {
  var fileInput = document.createElement("input");
  fileInput.type = "file"; fileInput.accept = ".json";
  fileInput.onchange = function(e) {
    if (e.target.files && e.target.files[0]) {
      var reader = new FileReader();
      reader.onload = function(evt) {
        try {
          var imported = JSON.parse(evt.target.result);
          if (imported && imported.id) {
            pushUndo();
            projectState = imported;
            syncProjectToCloud();
            saveAndRender();
            alert("JSONファイルからプロジェクトを復元しました！");
          }
        } catch(err) { alert("JSONファイルの読み込みに失敗しました。"); }
      };
      reader.readAsText(e.target.files[0]);
    }
  };
  fileInput.click();
}

function renameCurrentProject() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var newTitle = prompt(d.renameProjectPrompt || "プロジェクト名を変更:", projectState.title || "新冊子企画");
  if (newTitle && newTitle.trim()) {
    pushUndo();
    projectState.title = newTitle.trim();
    syncProjectToCloud();
    saveAndRender();
  }
}

// 🌟 メンバー招待送信 & 共同編集メンバー自動追加
function sendInviteEmail(email, message) {
  if (!email || !email.includes("@")) return alert("有効なメールアドレスを入力してください。");

  var projSelectEl = document.querySelector('#projectSelect option:checked');
  var currentProjectName = (projSelectEl ? projSelectEl.text : null) || projectState.title || 'new test';

  var im = document.getElementById("inviteModal");
  if (im) { im.style.display = "none"; im.classList.remove("active"); }

  invokeSendEmailFunction({
    to_email: email,
    type: 'invite',
    project_name: currentProjectName,
    html: message ? ("<p>" + message + "</p>") : undefined
  }).then(function(res) {
    if (res && res.error) {
      console.error('招待メール送信エラー:', res.error);
      alert('招待メール送信エラー: ' + (res.error.message || res.error));
    } else {
      alert('招待メールを送信しました！');

      pushUndo();
      if (!projectState.collaborators) {
        projectState.collaborators = [];
      }
      var existingIndex = projectState.collaborators.findIndex(function(c) { return c.email === email; });
      if (existingIndex === -1) {
        var defaultName = email.split('@')[0];
        projectState.collaborators.push({
          email: email,
          name: defaultName
        });
        syncProjectToCloud();
        saveAndRender();
      }
    }
  });
}

// 🌟 共同編集メンバー一覧の表示・名前変更・削除機能
function renderCollaborators() {
  var memberListContainer = document.getElementById("memberList");
  if (!memberListContainer) return;
  memberListContainer.innerHTML = "";

  var collabs = projectState.collaborators || [];
  if (collabs.length === 0) {
    collabs = [{ email: "owner@co.com", name: "あなた (作成者)" }];
    projectState.collaborators = collabs;
  }

  collabs.forEach(function(member, index) {
    var tag = document.createElement("div");
    tag.className = "member-tag";
    tag.style.cssText = "background:#e6f7ff; color:#0079bf; font-weight:bold; font-size:12px; padding:4px 10px; border-radius:12px; border:1px solid #bae7ff; display:inline-flex; align-items:center; gap:6px; cursor:pointer; margin-right:6px; margin-bottom:6px;";
    
    var nameSpan = document.createElement("span");
    nameSpan.innerText = "👤 " + (member.name || member.email);
    nameSpan.title = "クリックして名前を変更";
    nameSpan.onclick = function() {
      var newName = prompt("メンバーの名前を変更:", member.name || member.email);
      if (newName && newName.trim() !== "") {
        pushUndo();
        member.name = newName.trim();
        syncProjectToCloud();
        saveAndRender();
      }
    };

    var removeBtn = document.createElement("button");
    removeBtn.className = "remove-member-btn";
    removeBtn.innerText = "×";
    removeBtn.title = "メンバーを削除";
    removeBtn.style.cssText = "color:#ff4757; border:none; background:none; font-weight:bold; cursor:pointer; font-size:12px; margin-left:4px;";
    removeBtn.onclick = function(e) {
      e.stopPropagation();
      if (confirm("「" + (member.name || member.email) + "」を共同編集メンバーから削除しますか？")) {
        pushUndo();
        projectState.collaborators.splice(index, 1);
        syncProjectToCloud();
        saveAndRender();
      }
    };

    tag.appendChild(nameSpan);
    tag.appendChild(removeBtn);
    memberListContainer.appendChild(tag);
  });
}

function initEvents() {
  var langSel = document.getElementById("langSelect");
  if (langSel) langSel.addEventListener("change", function(e) { applyLanguage(e.target.value); });

  var ps = document.getElementById("projectSelect");
  if (ps) {
    ps.addEventListener("change", function(e) {
      if (e.target.value === "__add_new_project__") {
        var d = i18nDict[currentLang] || i18nDict.ja;
        var pTitle = prompt(d.newProjectPrompt || "新プロジェクト名を入力してください:", d.newProjectDefault || "新冊子企画");
        if (pTitle && pTitle.trim() !== "") {
          var newProj = { id: "proj_" + Date.now(), title: pTitle.trim(), totalPages: 20, binding: "right", bgImage: "", collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: defaultCustomStatuses.slice(), cards: [] };
          allProjectsStore.projects.push(newProj); allProjectsStore.currentProjectId = newProj.id; projectState = newProj; syncProjectToCloud(); saveAndRender();
        } else { ps.value = allProjectsStore.currentProjectId; }
      } else {
        allProjectsStore.currentProjectId = e.target.value; projectState = allProjectsStore.projects.find(function(p) { return p.id === e.target.value; }) || allProjectsStore.projects[0];
        fetchProjectAndCardsFromCloud(); saveAndRender();
      }
    });
  }

  var bindSel = document.getElementById("bindingSelect");
  if (bindSel) {
    var d = i18nDict[currentLang] || i18nDict.ja;
    if(bindSel.options && bindSel.options.length >= 2) {
      bindSel.options[0].text = d.rightBinding;
      bindSel.options[1].text = d.leftBinding;
    }
    bindSel.addEventListener("change", function(e) { pushUndo(); projectState.binding = e.target.value; syncProjectToCloud(); saveAndRender(); });
  }

  var pageSel = document.getElementById("pageSelect");
  if (pageSel) pageSel.addEventListener("change", function(e) {
    if (e.target.value === "__custom__") {
      var val = parseInt(prompt("総ページ数を入力してください (例: 120)", projectState.totalPages), 10);
      if (!isNaN(val) && val > 0) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); } else { e.target.value = projectState.totalPages; }
    } else {
      var val = parseInt(e.target.value, 10);
      if (!isNaN(val)) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); }
    }
  });

  document.addEventListener("click", function(e) {
    var target = e.target;
    var elem = target.closest("button, .btn, div, span, a");
    var txt = elem ? (elem.innerText || "").trim() : "";
    var elemId = elem ? elem.id : "";

    if (target.id === "projectTitle" || target.classList.contains("edit-project-title")) {
      renameCurrentProject();
      return;
    }

    if (txt.includes("順序変更") || elemId === "openSortModalBtn" || elemId === "sortModalBtn") {
      e.preventDefault(); e.stopPropagation();
      createAndShowSortModal();
      return;
    }

    if (txt.includes("書き出し") || txt.includes("保存 ▾") || txt.includes("Export")) {
      e.preventDefault(); e.stopPropagation();
      toggleDropdownPopover(elem, "export");
      return;
    }

    if (elemId === "sendInviteSubmitBtn" || txt.includes("招待メール送信") || txt.includes("Send Invite")) {
      e.preventDefault(); e.stopPropagation();
      var im = document.getElementById("inviteModal");
      if (im) {
        var emailInput = im.querySelector("input[type='email']") || im.querySelector("#inviteEmailInput");
        var msgInput = im.querySelector("textarea") || im.querySelector("#inviteMsgInput");
        sendInviteEmail(emailInput ? emailInput.value : "", msgInput ? msgInput.value : "");
      }
      return;
    }

    if (!target.closest("#activeDropdownPopover")) {
      var pop = document.getElementById("activeDropdownPopover");
      if(pop) pop.remove();
    }
  });

  document.addEventListener("click", function(e) {
    if(e.target.innerText && (e.target.innerText.includes("メンバー招待") || e.target.innerText.includes("Invite"))) {
      var im = document.getElementById("inviteModal");
      if (!im) {
        im = document.createElement("div"); im.id = "inviteModal"; im.className = "modal-overlay";
        im.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
        im.innerHTML = '<div style="background:#fff;padding:24px;border-radius:8px;width:350px;">' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:16px;"><b>✉️ 共同編集メンバー招待</b><span class="close-btn" style="cursor:pointer;font-size:20px;">✖</span></div>' +
          '<input type="email" id="inviteEmailInput" placeholder="メールアドレス" style="width:100%;padding:8px;margin-bottom:12px;box-sizing:border-box;">' +
          '<textarea id="inviteMsgInput" placeholder="台割の共同編集をお願いします！" style="width:100%;height:60px;padding:8px;margin-bottom:12px;box-sizing:border-box;border:1px solid #ccc;border-radius:4px;"></textarea>' +
          '<button id="sendInviteSubmitBtn" style="width:100%;padding:10px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;">招待メール送信</button>' +
        '</div>';
        document.body.appendChild(im);
      }
      im.classList.add("active"); im.style.display = "flex";
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
    }
    if(e.target.innerText && (e.target.innerText.includes("背景変更") || e.target.innerText.includes("Change BG"))) {
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
      var fileInput = document.createElement("input");
      fileInput.type = "file"; fileInput.accept = "image/*";
      fileInput.onchange = function(evt) {
        if(evt.target.files && evt.target.files.length > 0) {
          uploadCompressedImageToSupabase(evt.target.files[0], "bg_" + Date.now()).then(function(url) { projectState.bgImage = url; syncProjectToCloud(); saveAndRender(); });
        }
      };
      fileInput.click();
    }
  });

  var addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", function() {
      var d = i18nDict[currentLang] || i18nDict.ja;
      var t = prompt(d.addCardPrompt || "カード名を入力してください:", d.addCardDefault || "新規カード");
      if (t) { pushUndo(); var nc = { id: "c_" + Date.now(), title: t, page: "枠外", category: "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] }; projectState.cards.push(nc); syncCardToCloud(nc); saveAndRender(); }
    });
  }

  var editSt = document.getElementById("editStatus");
  if (editSt) {
    editSt.addEventListener("change", function(e) { 
      if (e.target.value === "__add_new_status__") {
        var newName = prompt("新しいステータス名を入力してください:");
        if (newName && newName.trim()) {
           var list = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
           list.push({ name: newName.trim(), color: "#3498db" });
           projectState.customStatuses = list; 
           syncProjectToCloud(); 
           populateStatusOptions(newName.trim());
           if(currentEditingCard) { currentEditingCard.status = newName.trim(); triggerAutoSaveCard(); }
        } else { populateStatusOptions(currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定"); }
      } else {
        triggerAutoSaveCard(); 
        populateStatusOptions(e.target.value); 
      }
    });
  }

  ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener("input", triggerAutoSaveCard); el.addEventListener("change", triggerAutoSaveCard); }
  });

  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) {
    sendBtn.addEventListener("click", function() {
      if (!currentEditingCard) return;
      var u = document.getElementById("chatUserInput").value.trim() || "担当者";
      var m = document.getElementById("chatMsgInput").value.trim();
      if (!m) return;
      var d = new Date(); var timeStr = (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + String(d.getMinutes()).padStart(2, '0');
      
      tempChatsList.push({ user: u, msg: m, time: timeStr });
      document.getElementById("chatMsgInput").value = ""; 
      renderChatThread(); triggerAutoSaveCard();

      invokeSendEmailFunction({
        type: 'update',
        project_name: projectState.title || "新冊子企画",
        title: currentEditingCard.title || "無題",
        recipient: currentUser ? currentUser.email : undefined,
        html: "<p><strong>" + u + "</strong> さんよりコメントが追加されました:</p><blockquote style=\"background:#f4f5f7;padding:8px 12px;border-left:4px solid #0066cc;\">" + m + "</blockquote>"
      });
    });
  }

  var mClose = document.getElementById("modalCloseBtn");
  if (mClose) mClose.addEventListener("click", closeModal);
  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.addEventListener("click", deleteModalCard);
}

function getAllProjectPageSlots() {
  var pages = [];
  pages.push("H1");
  var honbun = projectState.totalPages - 2;
  for (var i = 1; i <= honbun; i++) {
    pages.push(String(i));
  }
  pages.push("H4");
  return pages;
}

function createAndShowSortModal() {
  var sm = document.getElementById("sortModal");
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (!sm) {
    sm = document.createElement("div"); sm.id = "sortModal"; sm.className = "modal-overlay";
    document.body.appendChild(sm);
  }

  sm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
  
  sm.innerHTML = 
    '<div style="background:#fff;padding:24px;border-radius:8px;width:420px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
        '<h3 id="sortTitle" style="margin:0;font-size:16px;">' + d.sortModalTitle + '</h3>' +
        '<button class="close-btn" style="border:none;background:none;font-size:24px;cursor:pointer;color:#a0aec0;">&times;</button>' +
      '</div>' +
      '<p id="sortDesc" style="font-size:12px;color:#718096;margin-top:0;">' + d.sortModalDesc + '</p>' +
      '<div id="sortItemsContainer" style="flex:1;overflow-y:auto;border:1px solid #e2e8f0;border-radius:6px;padding:8px;background:#f7fafc;display:flex;flex-direction:column;"></div>' +
      '<div style="margin-top:16px;text-align:right;">' +
        '<button id="saveSortBtn" style="padding:10px 20px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;">' + d.sortSaveBtn + '</button>' +
      '</div>' +
    '</div>';

  sm.querySelector(".close-btn").onclick = function() { sm.style.display = "none"; sm.classList.remove("active"); };
  sm.querySelector("#saveSortBtn").onclick = function() { saveSortedOrder(); sm.style.display = "none"; sm.classList.remove("active"); };

  sm.style.display = "flex";
  sm.classList.add("active");
  renderSortItems();
}

function renderSortItems() {
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  
  var slots = getAllProjectPageSlots();
  var itemsList = [];

  slots.forEach(function(pageVal) {
    var cardsOnPage = (projectState.cards || []).filter(function(c) { return String(c.page) === pageVal; });
    if (cardsOnPage.length > 0) {
      cardsOnPage.forEach(function(c) { itemsList.push({ pageVal: pageVal, card: c, isBlank: false }); });
    } else {
      itemsList.push({ pageVal: pageVal, card: null, isBlank: true });
    }
  });

  tempSortItemsList = itemsList;
  renderSortItemsWithArray(tempSortItemsList);
}

function renderSortItemsWithArray(arr) {
  tempSortItemsList = arr;
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;

  arr.forEach(function(itemData, index) {
    var item = document.createElement("div");
    item.draggable = true;
    item.style.cssText = "padding:10px;margin-bottom:6px;background:#fff;border:1px solid #cbd5e0;border-radius:6px;cursor:grab;display:flex;align-items:center;gap:12px;box-shadow:0 1px 2px rgba(0,0,0,0.05);";
    
    var pageLabel = itemData.pageVal === "H1" ? (d.frontCover + "(H1)") : (itemData.pageVal === "H4" ? (d.backCover + "(H4)") : (itemData.pageVal + "P"));

    if (!itemData.isBlank && itemData.card) {
      var thumb = itemData.card.thumbnail ? ('<img src="' + itemData.card.thumbnail + '" style="width:36px;height:36px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;">') : '<div style="width:36px;height:36px;background:#edf2f7;border-radius:4px;border:1px solid #e2e8f0;"></div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + thumb + '<div style="flex:1;font-size:13px;font-weight:500;">' + (itemData.card.title || "無題") + ' <span style="color:#3182ce;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    } else {
      var emptyThumb = '<div style="width:36px;height:36px;background:#f7fafc;border:1px dashed #cbd5e0;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#a0aec0;font-size:10px;">白紙</div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + emptyThumb + '<div style="flex:1;font-size:13px;color:#a0aec0;">' + (d.emptyPageTitle || "(空白ページ)") + ' <span style="color:#718096;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    }

    item.ondragstart = function(e) { draggedSortIndex = index; item.style.opacity = "0.4"; };
    item.ondragover = function(e) { e.preventDefault(); item.style.borderTop = "3px solid #3182ce"; };
    item.ondragleave = function(e) { item.style.borderTop = "1px solid #cbd5e0"; };
    item.ondrop = function(e) {
      e.preventDefault(); item.style.borderTop = "1px solid #cbd5e0";
      if (draggedSortIndex !== null && draggedSortIndex !== index) {
        var draggedItem = tempSortItemsList.splice(draggedSortIndex, 1)[0];
        tempSortItemsList.splice(index, 0, draggedItem);
        renderSortItemsWithArray(tempSortItemsList);
      }
    };
    item.ondragend = function() { item.style.opacity = "1"; };
    container.appendChild(item);
  });
}

function saveSortedOrder() {
  pushUndo();
  var slots = getAllProjectPageSlots();
  tempSortItemsList.forEach(function(itemData, idx) {
    var assignedPage = slots[idx] || slots[slots.length - 1];
    if (!itemData.isBlank && itemData.card) {
      var targetCard = projectState.cards.find(function(pc) { return pc.id === itemData.card.id; });
      if (targetCard) targetCard.page = assignedPage;
    }
  });
  syncProjectToCloud(); saveAndRender();
}

function showConflictModal(draggedCardIds, targetPageNum, isNewFile) {
  var cm = document.getElementById("conflictModal");
  var d = i18nDict[currentLang] || i18nDict.ja;

  if (!cm) {
    cm = document.createElement("div"); cm.id = "conflictModal"; cm.className = "modal-overlay";
    cm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;";
    cm.innerHTML = 
      '<div style="background:#fff;padding:24px;border-radius:8px;width:380px;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
        '<h3 style="margin-top:0;font-size:16px;">' + d.conflictTitle + '</h3>' +
        '<p style="font-size:13px;color:#4a5568;">' + d.conflictMsg + '</p>' +
        '<div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;">' +
          '<button id="conflictShiftBtn" style="padding:10px;background:#3182ce;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.shiftOpt + '</button>' +
          '<button id="conflictSwapBtn" style="padding:10px;background:#2b6cb0;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.swapOpt + '</button>' +
          '<button id="conflictStackBtn" style="padding:10px;background:#4a5568;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.stackOpt + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(cm);
  }

  cm.style.display = "flex"; cm.classList.add("active");

  cm.querySelector("#conflictShiftBtn").onclick = function() { executeConflictResolution("shift", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictSwapBtn").onclick = function() { executeConflictResolution("swap", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictStackBtn").onclick = function() { executeConflictResolution("stack", draggedCardIds, targetPageNum); cm.style.display = "none"; };
}

function executeConflictResolution(mode, draggedCardIds, targetPageNum) {
  pushUndo();
  var targetP = parseInt(targetPageNum, 10);
  var cards = projectState.cards || [];

  if (mode === "stack") {
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "swap") {
    var existingCard = cards.find(function(x) { return String(x.page) === String(targetPageNum) && !draggedCardIds.includes(x.id); });
    var firstDragged = cards.find(function(x) { return x.id === draggedCardIds[0]; });
    var sourcePage = firstDragged ? firstDragged.page : "枠外";
    if (existingCard) existingCard.page = sourcePage;
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "shift") {
    if (!isNaN(targetP)) {
      cards.forEach(function(c) {
        var pNum = parseInt(c.page, 10);
        if (!isNaN(pNum) && pNum >= targetP && !draggedCardIds.includes(c.id)) { c.page = String(pNum + 1); }
      });
    }
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  }

  syncProjectToCloud(); saveAndRender();
}

function triggerAutoSaveCard() {
  if (!currentEditingCard) return;
  saveModalCardDataToMemory(); syncCardToCloud(currentEditingCard); saveToLocalStorage(); renderGrid();

  var saveBtn = document.getElementById("saveCardBtn") || document.querySelector("button.save-btn");
  if (saveBtn) {
    saveBtn.className = ""; 
    saveBtn.style.cssText = "background:transparent !important; border:none !important; color:#718096 !important; font-size:13px !important; box-shadow:none !important; cursor:default; pointer-events:none; padding:0; display:block; width:100%; text-align:right;";
    saveBtn.innerText = (currentLang === "en") ? "Saving..." : "自動保存中...";
    setTimeout(function() { saveBtn.innerText = (currentLang === "en") ? "✓ Saved" : "✓ 保存完了"; }, 800);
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
  
  translateModal(); renderProjectDropdown(); renderPageSelectOptions(); renderGrid(); updateUndoRedoButtons();
}

function translateModal() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var editM = document.getElementById("editModal");
  if (!editM) return;

  var labels = editM.querySelectorAll("label, div, span, b, h3");
  labels.forEach(function(l) {
     var t = l.innerText.trim();
     if (t === "タイトル・ファイル名" || t === "Title / Filename") l.innerText = d.cardTitle;
     if (t === "カテゴリ / エリア" || t === "Category") l.innerText = d.category;
     if (t === "ステータス (進行状況)" || t === "Status") l.innerText = d.status;
     if (t === "配置スタイル (重ね/見開き)" || t === "Layout Style") l.innerText = d.layoutStyle;
     if (t === "担当者" || t === "Assignee") l.innerText = d.assignee;
     if (t === "詳細メモ・指示事項" || t === "Memo / Instructions") l.innerText = d.memo;
     if (t === "チャット・コメントスレッド" || t === "Chat / Comments") l.innerText = d.chat;
     if (t === "カードの詳細編集" || t === "Card Details") l.innerText = d.editModalTitle;
  });

  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.innerText = d.deleteCard;
  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) sendBtn.innerText = d.send;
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

function renderPageSelectOptions() {
  var ps = document.getElementById("pageSelect"); if (!ps) return;
  var currentVal = projectState.totalPages || 20;
  ps.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  [16, 20].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P"; if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [24, 28, 32, 36, 40, 48].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planStandard || "(スタンダード)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [52, 60, 64, 100].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planPremium || "(プレミアム)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  
  if (![16,20,24,28,32,36,40,48,52,60,64,100].includes(currentVal)) { var opt = document.createElement("option"); opt.value = currentVal; opt.innerText = currentVal + " P"; opt.selected = true; ps.appendChild(opt); }
  var customOpt = document.createElement("option"); customOpt.value = "__custom__"; customOpt.innerText = d.addCustomPage || "+ カスタムページ数を指定..."; ps.appendChild(customOpt);
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); updateUndoRedoButtons(); }

function renderGrid() {
  renderProjectDropdown(); renderPageSelectOptions(); renderCollaborators();
  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  if (!grid) return;
  grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";
  
  var titleEl = document.getElementById("projectTitle");
  if (titleEl) {
    titleEl.innerText = projectState.title || "新冊子企画";
    titleEl.style.cursor = "pointer";
  }

  var logoEl = document.querySelector(".app-logo, .logo");
  if (logoEl) { logoEl.innerHTML = "<b style='font-size:18px;'>PageLayout</b>"; }

  if (projectState.bgImage) {
    document.body.style.backgroundImage = "url('" + projectState.bgImage + "')";
    document.body.style.backgroundSize = "cover"; document.body.style.backgroundPosition = "center";
  } else { document.body.style.backgroundImage = "none"; }

  var isRight = projectState.binding === "right";
  var honbun = projectState.totalPages - 2;
  var d = i18nDict[currentLang] || i18nDict.ja;
  var pairsData = [];
  
  if (isRight) {
    grid.style.direction = "rtl";
    pairsData.push({ labelL: d.backCover+"(H4)", labelR: d.frontCover+"(H1)", pageL: "H4", pageR: "H1", title: d.coverLabel || "表紙・裏表紙" });
    for (var i = 1; i <= honbun; i += 2) { 
      pairsData.push({ labelL: (i + 1) + " P", labelR: i + " P", pageL: String(i + 1), pageR: String(i), title: i + " - " + (i + 1) + " P" }); 
    }
  } else {
    grid.style.direction = "ltr";
    pairsData.push({ labelL: d.frontCover+"(H1)", labelR: d.backCover+"(H4)", pageL: "H1", pageR: "H4", title: d.coverLabel || "表紙・裏表紙" });
    for (var j = 1; j <= honbun; j += 2) { 
      pairsData.push({ labelL: j + " P", labelR: (j + 1) + " P", pageL: String(j), pageR: String(j + 1), title: j + " - " + (j + 1) + " P" }); 
    }
  }

  pairsData.forEach(function(p) { createPairContainer(grid, p.labelL, p.labelR, p.pageL, p.pageR, p.title); });
  if (wg) { setupDropZone(wg, "枠外"); projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); }); }
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  var container = document.createElement("div"); container.className = "pair-container";
  container.style.direction = "ltr"; 
  var header = document.createElement("div"); header.className = "pair-header"; header.innerText = pairTitle;
  var body = document.createElement("div"); body.className = "pair-body";
  body.appendChild(createPageBox(pageValL, labelL, false)); body.appendChild(createPageBox(pageValR, labelR, false));
  container.appendChild(header); container.appendChild(body); targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText, hasSpread) {
  var box = document.createElement("div"); box.className = "page-box"; box.innerHTML = '<div class="page-label">' + labelText + '</div>';
  setupDropZone(box, pageNum); projectState.cards.filter(function(c) { return c.page === pageNum; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
  return box;
}

function createCardElement(card) {
  var el = document.createElement("div"); el.className = "layout-card"; el.draggable = true; el.id = card.id;
  var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img" alt="サムネイル">') : "";
  var statusColor = getStatusColor(card.status);
  var d = i18nDict[currentLang] || i18nDict.ja;
  var dispStatus = d[card.status] || card.status;
  
  var statusHtml = card.status ? ('<span class="card-badge card-badge-status" style="background-color:' + statusColor + '; color:#fff;">' + dispStatus + '</span>') : "";
  el.innerHTML = imgHtml + '<div class="card-badges-row">' + statusHtml + '</div><div class="card-title">' + card.title + '</div>';
  
  el.addEventListener("dragstart", function(e) { selectedCardIds.clear(); selectedCardIds.add(card.id); e.dataTransfer.setData("text/plain", JSON.stringify(Array.from(selectedCardIds))); });
  el.addEventListener("click", function() { openModal(card); });
  return el;
}

function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);
  element.addEventListener("dragover", function(e) { e.preventDefault(); e.stopPropagation(); });
  element.addEventListener("drop", function(e) {
    e.preventDefault(); e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      var file = e.dataTransfer.files[0]; pushUndo();
      var isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
      var newCardId = "c_" + Date.now();
      var nc = { id: newCardId, title: file.name.replace(/\.[^/.]+$/, ""), page: pageNum, category: isPdf ? "PDF" : "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] };
      
      var existingCards = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum); });
      projectState.cards.push(nc); saveAndRender();

      uploadCompressedImageToSupabase(file, newCardId).then(function(url) {
        nc.thumbnail = url;
        if (existingCards.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
          showConflictModal([newCardId], pageNum, true);
        } else { syncCardToCloud(nc); saveAndRender(); }
      });
      return;
    }

    var rawData = e.dataTransfer.getData("text/plain"); var draggedIds = [];
    try { draggedIds = JSON.parse(rawData); } catch (err) { if (rawData) draggedIds = [rawData]; }
    if (!draggedIds.length) return;
    
    var existingCardsOnTarget = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum) && !draggedIds.includes(c.id); });

    if (existingCardsOnTarget.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
      showConflictModal(draggedIds, pageNum, false);
    } else {
      pushUndo(); var targetP = parseInt(pageNum, 10);
      draggedIds.forEach(function(id, idx) {
        var card = projectState.cards.find(function(c) { return c.id === id; });
        if (card) { if (!isNaN(targetP)) card.page = String(targetP + idx); else card.page = pageNum; syncCardToCloud(card); }
      });
      selectedCardIds.clear(); saveAndRender();
    }
  });
}

function openModal(card) {
  currentEditingCard = card; tempThumbnailBase64 = card.thumbnail || ""; tempChatsList = card.chats ? card.chats.slice() : [];
  tempLinksList = card.links ? card.links.slice() : []; tempFilesList = card.files ? card.files.slice() : [];

  var tEl = document.getElementById("editTitle"); if (tEl) tEl.value = card.title || ""; 
  var cEl = document.getElementById("editCategory"); if (cEl) cEl.value = card.category || "";
  var aEl = document.getElementById("editAssignee"); if (aEl) aEl.value = card.assignee || ""; 
  var mEl = document.getElementById("editMemo"); if (mEl) mEl.value = card.memo || ""; 
  
  if (cEl && cEl.closest(".form-group, div")) cEl.closest(".form-group, div").style.display = "none";
  if (aEl && aEl.closest(".form-group, div")) aEl.closest(".form-group, div").style.display = "none";
  
  if (mEl) {
    var memoBox = mEl.parentElement;
    var previewContainer = document.getElementById("memoImagePreviews");
    if (!previewContainer) {
      previewContainer = document.createElement("div"); previewContainer.id = "memoImagePreviews";
      previewContainer.style.cssText = "display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;";
      memoBox.insertBefore(previewContainer, mEl);
    }
    renderMemoImagePreviews();

    mEl.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "#ebf8ff"; };
    mEl.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = ""; };
    mEl.ondrop = function(e) {
      e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "";
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        Array.from(e.dataTransfer.files).forEach(function(file) {
          if (file.type.startsWith("image/")) {
            uploadCompressedImageToSupabase(file, "file_" + Date.now()).then(function(url) {
              tempFilesList.push(url); card.files = tempFilesList;
              renderMemoImagePreviews(); triggerAutoSaveCard();
            });
          }
        });
      }
    };
  }

  setupLinkAddLogic(card); setupModalImageDropZone(card); setupModalPageNavigation(card);
  var chatUser = document.getElementById("chatUserInput");
  if (chatUser && currentUser) { chatUser.value = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0]; }
  
  populateStatusOptions(card.status || "未設定"); renderChatThread();
  var editM = document.getElementById("editModal"); if (editM) editM.classList.add("active");
  
  document.querySelectorAll("#editModal button").forEach(function(b) {
    if (b.innerText && (b.innerText.includes("保存する") || b.innerText.includes("Save"))) { b.style.display = "none"; }
  });
}

function showLargeImageModal(imageUrl) {
  var viewer = document.getElementById("imageViewerModal");
  if (!viewer) {
    viewer = document.createElement("div"); viewer.id = "imageViewerModal"; viewer.className = "modal-overlay";
    viewer.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:10000; display:flex; align-items:center; justify-content:center; cursor:zoom-out;";
    viewer.innerHTML = '<div style="position:relative; max-width:90%; max-height:90%;"><img id="largeImageElement" style="max-width:100%; max-height:85vh; object-fit:contain; border-radius:6px; box-shadow:0 4px 20px rgba(0,0,0,0.5);"><span class="close-btn" style="position:absolute; top:-30px; right:-10px; color:#fff; font-size:30px; cursor:pointer;">&times;</span></div>';
    document.body.appendChild(viewer);
  }
  document.getElementById("largeImageElement").src = imageUrl;
  viewer.style.display = "flex"; viewer.classList.add("active");
}

function renderMemoImagePreviews() {
  var container = document.getElementById("memoImagePreviews"); if (!container) return;
  container.innerHTML = "";
  tempFilesList.forEach(function(url, idx) {
    if(!url) return;
    var wrapper = document.createElement("div");
    wrapper.style.cssText = "position:relative; display:inline-block; cursor:pointer;";
    var img = document.createElement("img");
    img.src = url; img.style.cssText = "width:60px; height:60px; object-fit:cover; border-radius:4px; border:1px solid #cbd5e0; transition:transform 0.1s;";
    img.title = "クリックして拡大"; img.onclick = function(e) { e.stopPropagation(); showLargeImageModal(url); };
    
    var delBtn = document.createElement("span"); delBtn.innerText = "×";
    delBtn.style.cssText = "position:absolute; top:-6px; right:-6px; background:#e74c3c; color:#fff; border-radius:50%; width:16px; height:16px; font-size:10px; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:2;";
    delBtn.onclick = function(e) {
      e.stopPropagation(); tempFilesList.splice(idx, 1);
      if(currentEditingCard) currentEditingCard.files = tempFilesList;
      renderMemoImagePreviews(); triggerAutoSaveCard();
    };
    wrapper.appendChild(img); wrapper.appendChild(delBtn); container.appendChild(wrapper);
  });
}

function setupLinkAddLogic(card) {
  var inputs = Array.from(document.querySelectorAll("#editModal input"));
  var linkNameInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("リンク名"); });
  var linkUrlInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("URL"); });
  var addBtn = Array.from(document.querySelectorAll("#editModal button, #editModal .btn")).find(function(b) { return b.innerText && (b.innerText.includes("追加") || b.innerText.includes("Add")); });

  var listContainer = document.getElementById("linksListContainer");
  if (!listContainer && linkUrlInput) {
    listContainer = document.createElement("div"); listContainer.id = "linksListContainer";
    listContainer.style.cssText = "margin-top:8px; display:flex; flex-direction:column; gap:4px;";
    linkUrlInput.closest(".form-group, div").appendChild(listContainer);
  }

  var renderLinks = function() {
    if (!listContainer) return;
    listContainer.innerHTML = "";
    tempLinksList.forEach(function(l, idx) {
      var item = document.createElement("div");
      item.style.cssText = "display:flex; align-items:center; justify-content:space-between; background:#edf2f7; padding:4px 8px; border-radius:4px; font-size:12px;";
      item.innerHTML = '<a href="' + l.url + '" target="_blank" style="color:#3182ce; text-decoration:underline;">🔗 ' + (l.title || l.url) + '</a><span style="color:#e74c3c; cursor:pointer; font-weight:bold; margin-left:8px;">×</span>';
      item.querySelector("span").onclick = function() { tempLinksList.splice(idx, 1); card.links = tempLinksList; renderLinks(); triggerAutoSaveCard(); };
      listContainer.appendChild(item);
    });
  };

  if (addBtn) {
    addBtn.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var title = linkNameInput ? linkNameInput.value.trim() : ""; var url = linkUrlInput ? linkUrlInput.value.trim() : "";
      if (!url) return; if (!url.startsWith("http")) url = "https://" + url;
      tempLinksList.push({ title: title || url, url: url }); card.links = tempLinksList;
      if (linkNameInput) linkNameInput.value = ""; if (linkUrlInput) linkUrlInput.value = "";
      renderLinks(); triggerAutoSaveCard();
    };
  }
  renderLinks();
}

function renderModalPreviewImage(card) {
  var previewContainer = document.getElementById("thumbPreviewContainer"); if (!previewContainer) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (card && card.thumbnail) { previewContainer.innerHTML = '<img src="' + card.thumbnail + '" style="width:100%; height:100%; object-fit:contain; border-radius:4px; cursor:pointer;" alt="プレビュー" title="クリックして拡大">'; } 
  else { previewContainer.innerHTML = '<span class="thumb-placeholder">' + (d.dropPlaceholder || "画像・PDFをドラッグ＆ドロップ") + '</span>'; }
}

function setupModalImageDropZone(card) {
  var dropzone = document.getElementById("thumbDropzone"); var fileInput = document.getElementById("thumbFileInput");
  if (!dropzone) return;
  renderModalPreviewImage(card);
  dropzone.onclick = function(e) { 
    if(e.target.id === 'removeThumbBtn') return; 
    if(card && card.thumbnail && e.target.tagName === 'IMG') { showLargeImageModal(card.thumbnail); return; }
    if (fileInput) fileInput.click(); 
  };
  if (fileInput) { fileInput.onchange = function(e) { if (e.target.files && e.target.files.length > 0) handleModalFileUpload(e.target.files[0], card); }; }
  dropzone.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "#ebf8ff"; };
  dropzone.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; };
  dropzone.ondrop = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; if (e.dataTransfer.files && e.dataTransfer.files.length > 0) handleModalFileUpload(e.dataTransfer.files[0], card); };
}

function handleModalFileUpload(file, card) {
  uploadCompressedImageToSupabase(file, card.id).then(function(base64Url) { card.thumbnail = base64Url; setupModalImageDropZone(card); triggerAutoSaveCard(); });
}

function getPageSortValue(pageStr) {
  if (!pageStr) return 9999;
  var p = String(pageStr).toUpperCase();
  if (p === "H1" || p === "表紙") return -2; if (p === "H2" || p === "表紙裏") return -1;
  if (p === "H3" || p === "裏表紙裏") return 9997; if (p === "H4" || p === "裏表紙") return 9998;
  if (p === "枠外") return 10000; if (p === "中止") return 10001;
  var num = parseInt(p, 10); return isNaN(num) ? 9999 : num;
}

function setupModalPageNavigation(currentCard) {
  var prevBtn = document.getElementById("prevPageBtn") || document.querySelector(".left-arrow"); 
  var nextBtn = document.getElementById("nextPageBtn") || document.querySelector(".right-arrow");
  var allCards = projectState.cards || [];
  var sortedCards = allCards.slice().sort(function(a, b) { return getPageSortValue(a.page) - getPageSortValue(b.page); });
  var currentIndex = sortedCards.findIndex(function(c) { return c.id === currentCard.id; });
  if (currentIndex === -1) return;
  var len = sortedCards.length; var isRightBinding = projectState.binding === "right";

  if (prevBtn) {
    var newPrev = prevBtn.cloneNode(true); prevBtn.parentNode.replaceChild(newPrev, prevBtn);
    newPrev.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var nextIndex = isRightBinding ? (currentIndex + 1) % len : (currentIndex - 1 + len) % len;
      saveModalCardDataToMemory(); openModal(sortedCards[nextIndex]);
    };
  }
  if (nextBtn) {
    var newNext = nextBtn.cloneNode(true); nextBtn.parentNode.replaceChild(newNext, nextBtn);
    newNext.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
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
  } else {
    var d = i18nDict[currentLang] || i18nDict.ja;
    b.innerHTML = '<span style="font-size:11px;color:#a0aec0;text-align:center;">' + (d.statusUnset==="Unset" ? "No comments" : "コメントなし") + '</span>'; 
  }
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
  targetCard.chats = tempChatsList; targetCard.links = tempLinksList; targetCard.files = tempFilesList;
}

function closeModal() { var editM = document.getElementById("editModal"); if (editM) editM.classList.remove("active"); currentEditingCard = null; }
function deleteModalCard() {
  if (!currentEditingCard) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (confirm(d.confirmDeleteCard || "このカードを削除しますか？")) { deleteCardFromCloud(currentEditingCard.id); projectState.cards = projectState.cards.filter(function(c) { return c.id !== currentEditingCard.id; }); closeModal(); saveAndRender(); }
}

// 🌟 Supabase Edge Functions (send-email) 呼び出し用共通関数
function invokeSendEmailFunction(payload) {
  var client = getSupabaseClient();
  if (!client) {
    console.warn("Supabase client is not initialized.");
    return Promise.resolve({ success: false, error: "Supabase Client 未初期化" });
  }
  return client.functions.invoke('send-email', {
    body: payload
  }).then(function(res) {
    if (res.error) {
      console.error("Edge Function Invoke Error:", res.error);
      return { success: false, error: res.error.message || res.error };
    }
    return res.data || { success: true };
  }).catch(function(err) {
    console.error("Edge Function Call Exception:", err);
    return { success: false, error: err.message || err };
  });
}  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:",
    leftBinding: "Left-to-Right (Catalogs, Pamphlets)", 
    rightBinding: "Right-to-Left (Vertical, Books, Reports)",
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
    save: "Saving...", cancel: "Cancel", sendInvite: "Send Invite",
    frontCover: "Front Cover", backCover: "Back Cover", spreadLabel: "", youOwner: "You (Owner)",
    statusUnset: "Unset", statusRough: "Rough", status1st: "1st Check",
    status2nd: "Revising", statusCheck: "Done", statusDone: "Approved",
    sortModalTitle: "Sort Pages", sortModalDesc: "Drag and drop to reorder pages (including empty pages).",
    sortSaveBtn: "Save Order", emptyPageTitle: "(Empty Page)",
    menuExport: "Export ▾", menuTools: "Tools ▾",
    addNewProj: "+ New Project...", planStandard: "(Standard)",
    planPremium: "(Premium)", addCustomPage: "+ Custom Pages...",
    addCardPrompt: "Enter Card Name:", addCardDefault: "New Card",
    newProjectPrompt: "Enter New Project Name:", newProjectDefault: "New Project",
    renameProjectPrompt: "Change Project Title:", confirmDeleteCard: "Delete this card?",
    conflictTitle: "Conflict Resolution",
    conflictMsg: "There is already a card on this page.",
    shiftOpt: "Shift remaining pages", swapOpt: "Swap card locations",
    stackOpt: "Stack together"
  }
};

var currentLang = "ja";

var defaultCustomStatuses = [
  { name: "未設定", color: "#a0aec0" }, { name: "ラフ", color: "#f1c40f" },
  { name: "初校", color: "#3498db" }, { name: "再校", color: "#e74c3c" },
  { name: "責了", color: "#2ecc71" }, { name: "校了", color: "#9b59b6" }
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
var tempSortItemsList = []; var draggedSortIndex = null;

document.addEventListener("DOMContentLoaded", function() {
  loadFromLocalStorage();
  
  document.querySelectorAll(".dropdown-menu").forEach(function(m) { m.remove(); });
  document.querySelectorAll("span, i, a, div").forEach(function(e) {
    if (e.innerText && e.innerText.trim() === "✏️") e.remove();
  });

  initEvents(); 
  initModalBackdropEvents();
  updateUndoRedoButtons(); 

  var client = getSupabaseClient();
  if (client) {
    client.auth.onAuthStateChange(function(event, session) {
      if (session && session.user) {
        currentUser = session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
      } else if (event === 'SIGNED_OUT' || (!session && !window.location.hash.includes('access_token'))) {
        showLoginModal(); saveAndRender();
      }
    });
    client.auth.getSession().then(function(res) {
      if (res.data && res.data.session) {
        currentUser = res.data.session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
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
  document.addEventListener("click", function(e) {
    if (e.target.classList.contains("modal-backdrop") || e.target.classList.contains("modal-overlay") || e.target.id === "inviteModal" || e.target.id === "sortModal" || e.target.id === "editModal" || e.target.id === "imageViewerModal" || e.target.id === "conflictModal") {
      e.target.classList.remove("active"); e.target.style.display = "none";
      if(e.target.id === "editModal") currentEditingCard = null;
    }
    if (e.target.closest(".close-btn") || e.target.closest(".modal-close") || e.target.innerText === "×" || e.target.innerText === "✖") {
      var modal = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (modal) { modal.classList.remove("active"); modal.style.display = "none"; if(modal.id === "editModal") currentEditingCard = null; }
    }
    if (e.target.innerText && e.target.innerText.includes("キャンセル")) {
      var m = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (m) { m.classList.remove("active"); m.style.display = "none"; }
    }
  });
}

function showLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.add("active"); lm.style.display = "flex"; } }
function hideLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.remove("active"); lm.style.display = "none"; } }

function initAuthEvents() { /* 認証初期化 */ }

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
      if (p.collaborators) {
        try { projectState.collaborators = typeof p.collaborators === 'string' ? JSON.parse(p.collaborators) : p.collaborators; } catch(e){}
      }
      if (p.custom_statuses) {
        try { projectState.customStatuses = typeof p.custom_statuses === 'string' ? JSON.parse(p.custom_statuses) : p.custom_statuses; } catch(e){}
      }
    }
    return client.from('cards').select('*').eq('project_id', projectState.id).then(function(cRes) {
      if (cRes.data && cRes.data.length > 0) {
        var localCards = projectState.cards || [];
        projectState.cards = cRes.data.map(function(c) {
          var existing = localCards.find(function(lc) { return lc.id === c.id; }) || {};
          
          var parsedFiles = c.files || [];
          var parsedLinks = c.links || [];
          var parsedChats = c.chats || [];
          if (typeof c.files === 'string') try { parsedFiles = JSON.parse(c.files); } catch(e){}
          if (typeof c.links === 'string') try { parsedLinks = JSON.parse(c.links); } catch(e){}
          if (typeof c.chats === 'string') try { parsedChats = JSON.parse(c.chats); } catch(e){}

          return {
            id: c.id, title: c.title || existing.title || "無題", page: c.page || existing.page || "枠外", 
            category: c.category || existing.category || "未設定", status: c.status || existing.status || "未設定",
            layoutType: c.layout_type || existing.layoutType || "normal", assignee: c.assignee || existing.assignee || "", 
            memo: c.memo || existing.memo || "", thumbnail: c.thumbnail_url || existing.thumbnail || "",
            files: parsedFiles, links: parsedLinks, chats: parsedChats
          };
        });
      }
    });
  }).catch(function(err){ console.warn("Cloud Fetch Warn:", err); });
}

function subscribeToCloudChanges() {
  var client = getSupabaseClient(); if (!client) return;
  client.removeAllChannels();
  client.channel('realtime_all_' + projectState.id).on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() { 
    fetchProjectAndCardsFromCloud().then(function() { 
      saveAndRender(); 
      if(currentEditingCard) {
        var updatedCard = projectState.cards.find(function(c) { return c.id === currentEditingCard.id; });
        if(updatedCard) {
          tempFilesList = updatedCard.files || [];
          tempLinksList = updatedCard.links || [];
          renderMemoImagePreviews();
        }
      }
    }); 
  }).subscribe();
}

function syncAllCardsToCloudWithDetails() {
  var client = getSupabaseClient(); if (!client) return Promise.resolve({ success: false });
  var uId = currentUser ? currentUser.id : "43845eac-f74e-a47b-a56c-e2c6547a8b37";

  return client.from('projects').upsert({ 
    id: projectState.id, user_id: uId, title: projectState.title, total_pages: projectState.totalPages, 
    binding: projectState.binding, bg_image: projectState.bgImage,
    collaborators: projectState.collaborators || [],
    custom_statuses: projectState.customStatuses || defaultCustomStatuses
  }).then(function(pRes) {
    if (pRes.error) console.warn("Project Sync Error:", pRes.error.message);
    if (!projectState.cards || projectState.cards.length === 0) return { success: true };
    var cardRecords = projectState.cards.map(function(c) { 
      return { 
        id: c.id, project_id: projectState.id, title: c.title || "無題", 
        page: String(c.page || "枠外"), status: c.status || "未設定",
        memo: c.memo || "", thumbnail_url: c.thumbnail || "",
        files: c.files || [],
        links: c.links || [],
        chats: c.chats || []
      }; 
    });
    return client.from('cards').upsert(cardRecords).then(function(cRes) {
      if (cRes.error) console.warn("Cards Sync Error:", cRes.error.message);
      return { success: true }; 
    }).catch(function(err){ console.warn("Cards Sync Exception:", err); });
  }).catch(function(err){ console.warn("Projects Sync Exception:", err); });
}

function syncProjectToCloud() { syncAllCardsToCloudWithDetails(); }
function syncCardToCloud(c) { syncAllCardsToCloudWithDetails(); }
function deleteCardFromCloud(id) { var client = getSupabaseClient(); if (client) client.from('cards').delete().eq('id', id).catch(function(){}); }

function processFileToFastThumbnail(file, maxPx, quality, cb) {
  if (!file) return cb("");
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var cv = document.createElement("canvas"); 
      var w = img.width, h = img.height;
      if (w > maxPx || h > maxPx) {
        if (w > h) { h = Math.round(h * maxPx / w); w = maxPx; }
        else { w = Math.round(w * maxPx / h); h = maxPx; }
      }
      cv.width = w; cv.height = h;
      var ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      cb(cv.toDataURL("image/jpeg", quality));
    };
    img.onerror = function() { cb(""); };
    img.src = e.target.result;
  };
  reader.onerror = function() { cb(""); };
  reader.readAsDataURL(file);
}

function uploadCompressedImageToSupabase(file, cardId) {
  return new Promise(function(resolve) { processFileToFastThumbnail(file, 800, 0.65, function(base64) { resolve(base64); }); });
}

function getStatusList() { return projectState.customStatuses || defaultCustomStatuses; }

function getStatusColor(statusName) {
  var list = getStatusList();
  var found = list.find(function(s) { return (typeof s === 'object') ? (s.name === statusName) : (s === statusName); });
  if (found && typeof found === 'object' && found.color) return found.color;
  return "#718096";
}

function populateStatusOptions(selVal) {
  var s = document.getElementById("editStatus"); if (!s) return;
  s.innerHTML = "";
  var list = getStatusList();
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  list.forEach(function(stObj) {
    var name = typeof stObj === 'object' ? stObj.name : stObj;
    var o = document.createElement("option"); o.value = name; o.innerText = d[name] || name;
    if (name === selVal) o.selected = true; s.appendChild(o);
  });

  var addOpt = document.createElement("option");
  addOpt.value = "__add_new_status__";
  addOpt.innerText = "+ 新規ステータス追加...";
  s.appendChild(addOpt);

  var currentColor = getStatusColor(selVal);
  s.style.backgroundColor = (selVal === "未設定") ? "#fff" : currentColor;
  s.style.color = (selVal === "未設定") ? "#2d3748" : "#fff";
  s.style.fontWeight = "bold";

  var existingPalette = document.getElementById("miniColorPalette");
  if(existingPalette) existingPalette.remove();

  var palette = document.createElement("div");
  palette.id = "miniColorPalette";
  palette.style.cssText = "display:flex; flex-wrap:wrap; width:220px; gap:6px; margin-top:8px;";
  
  var colors = ["#2ecc71", "#f1c40f", "#f39c12", "#ff6b81", "#a29bfe", "#54a0ff", "#48dbfb", "#8dc63f", "#e056fd", "#7f8c8d"];

  colors.forEach(function(c) {
    var dot = document.createElement("div");
    dot.style.cssText = "width:32px; height:24px; border-radius:4px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:bold; background-color:" + c + "; transition:transform 0.1s;";
    
    if (c === currentColor && selVal !== "未設定") {
      dot.innerHTML = "✓";
      dot.style.boxShadow = "0 0 0 2px #fff, 0 0 0 2px " + c;
    }
    
    dot.onclick = function(e) {
      e.stopPropagation();
      if(selVal === "未設定") return;
      
      var stList = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
      var st = stList.find(function(x) { return x.name === selVal; });
      if(st) { st.color = c; } 
      else { stList.push({ name: selVal, color: c }); }
      
      projectState.customStatuses = stList;
      syncProjectToCloud();
      populateStatusOptions(selVal); 
      saveAndRender(); 
      triggerAutoSaveCard();
    };
    dot.onmouseover = function() { dot.style.transform = "scale(1.1)"; };
    dot.onmouseout = function() { dot.style.transform = "scale(1)"; };
    palette.appendChild(dot);
  });
  
  s.parentNode.appendChild(palette);
}

function pushUndo() { undoStack.push(JSON.stringify(projectState)); redoStack = []; updateUndoRedoButtons(); }
function performUndo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(undoStack.pop());
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}
function performRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(redoStack.pop()));
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}

function updateUndoRedoButtons() {
  var allBtns = Array.from(document.querySelectorAll("button, .btn, span, a, div"));
  var uBtn = document.getElementById("undoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("戻る"); });
  var rBtn = document.getElementById("redoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("進む"); });
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (uBtn) {
    uBtn.id = "undoBtn"; uBtn.innerText = d.undo + " (" + undoStack.length + ")"; uBtn.onclick = performUndo;
    if (undoStack.length > 0) { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold; margin-right:8px;"; } 
    else { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default; margin-right:8px;"; }
  }
  if (rBtn) {
    rBtn.id = "redoBtn"; rBtn.innerText = d.redo + " (" + redoStack.length + ")"; rBtn.onclick = performRedo;
    if (redoStack.length > 0) { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold;"; } 
    else { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default;"; }
  }
}

function exportToPdf() { window.print(); }
function exportToJpg() {
  var grid = document.getElementById("daiwariGrid") || document.body;
  if (window.html2canvas) {
    html2canvas(grid).then(function(canvas) {
      var link = document.createElement('a');
      link.download = (projectState.title || 'PageLayout') + '.jpg';
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
    });
  } else { window.print(); }
}

function toggleDropdownPopover(targetBtn, menuType) {
  var existing = document.getElementById("activeDropdownPopover");
  if (existing) {
    var same = existing.dataset.type === menuType;
    existing.remove();
    if (same) return;
  }

  var rect = targetBtn.getBoundingClientRect();
  var menu = document.createElement("div");
  menu.id = "activeDropdownPopover";
  menu.dataset.type = menuType;
  menu.style.cssText = "position:fixed; top:" + (rect.bottom + 4) + "px; left:" + rect.left + "px; background:#fff; border:1px solid #cbd5e0; border-radius:8px; box-shadow:0 10px 25px rgba(0,0,0,0.15); z-index:10000; display:flex; flex-direction:column; min-width:160px; overflow:hidden; padding:4px 0;";

  var d = i18nDict[currentLang] || i18nDict.ja;
  var items = [
    { label: "📄 " + d.exportPdf, action: exportToPdf },
    { label: "🖼️ " + d.exportJpg, action: exportToJpg },
    { label: "💾 " + d.exportJson, action: exportProjectJson },
    { label: "📂 " + d.importJson, action: importProjectJson }
  ];

  items.forEach(function(it) {
    var row = document.createElement("div");
    row.style.cssText = "padding:10px 16px; font-size:13px; color:#2d3748; cursor:pointer; transition:background 0.1s;";
    row.innerText = it.label;
    row.onmouseover = function() { row.style.background = "#ebf8ff"; };
    row.onmouseout = function() { row.style.background = "#fff"; };
    row.onclick = function(e) {
      e.stopPropagation();
      menu.remove();
      it.action();
    };
    menu.appendChild(row);
  });

  document.body.appendChild(menu);
}

function exportProjectJson() {
  var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectState, null, 2));
  var downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", (projectState.title || "pagelayout") + ".json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function importProjectJson() {
  var fileInput = document.createElement("input");
  fileInput.type = "file"; fileInput.accept = ".json";
  fileInput.onchange = function(e) {
    if (e.target.files && e.target.files[0]) {
      var reader = new FileReader();
      reader.onload = function(evt) {
        try {
          var imported = JSON.parse(evt.target.result);
          if (imported && imported.id) {
            pushUndo();
            projectState = imported;
            syncProjectToCloud();
            saveAndRender();
            alert("JSONファイルからプロジェクトを復元しました！");
          }
        } catch(err) { alert("JSONファイルの読み込みに失敗しました。"); }
      };
      reader.readAsText(e.target.files[0]);
    }
  };
  fileInput.click();
}

function renameCurrentProject() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var newTitle = prompt(d.renameProjectPrompt || "プロジェクト名を変更:", projectState.title || "新冊子企画");
  if (newTitle && newTitle.trim()) {
    pushUndo();
    projectState.title = newTitle.trim();
    syncProjectToCloud();
    saveAndRender();
  }
}

// 🌟 メンバー招待送信 & 共同編集メンバー自動追加
function sendInviteEmail(email, message) {
  if (!email || !email.includes("@")) return alert("有効なメールアドレスを入力してください。");

  var projSelectEl = document.querySelector('#projectSelect option:checked');
  var currentProjectName = (projSelectEl ? projSelectEl.text : null) || projectState.title || 'new test';

  var im = document.getElementById("inviteModal");
  if (im) { im.style.display = "none"; im.classList.remove("active"); }

  invokeSendEmailFunction({
    to_email: email,
    type: 'invite',
    project_name: currentProjectName,
    html: message ? ("<p>" + message + "</p>") : undefined
  }).then(function(res) {
    if (res && res.error) {
      console.error('招待メール送信エラー:', res.error);
      alert('招待メール送信エラー: ' + (res.error.message || res.error));
    } else {
      alert('招待メールを送信しました！');

      pushUndo();
      if (!projectState.collaborators) {
        projectState.collaborators = [];
      }
      var existingIndex = projectState.collaborators.findIndex(function(c) { return c.email === email; });
      if (existingIndex === -1) {
        var defaultName = email.split('@')[0];
        projectState.collaborators.push({
          email: email,
          name: defaultName
        });
        syncProjectToCloud();
        saveAndRender();
      }
    }
  });
}

// 🌟 共同編集メンバー一覧の表示・名前変更・削除機能
function renderCollaborators() {
  var memberListContainer = document.getElementById("memberList");
  if (!memberListContainer) return;
  memberListContainer.innerHTML = "";

  var collabs = projectState.collaborators || [];
  if (collabs.length === 0) {
    collabs = [{ email: "owner@co.com", name: "あなた (作成者)" }];
    projectState.collaborators = collabs;
  }

  collabs.forEach(function(member, index) {
    var tag = document.createElement("div");
    tag.className = "member-tag";
    tag.style.cssText = "background:#e6f7ff; color:#0079bf; font-weight:bold; font-size:12px; padding:4px 10px; border-radius:12px; border:1px solid #bae7ff; display:inline-flex; align-items:center; gap:6px; cursor:pointer; margin-right:6px; margin-bottom:6px;";
    
    var nameSpan = document.createElement("span");
    nameSpan.innerText = "👤 " + (member.name || member.email);
    nameSpan.title = "クリックして名前を変更";
    nameSpan.onclick = function() {
      var newName = prompt("メンバーの名前を変更:", member.name || member.email);
      if (newName && newName.trim() !== "") {
        pushUndo();
        member.name = newName.trim();
        syncProjectToCloud();
        saveAndRender();
      }
    };

    var removeBtn = document.createElement("button");
    removeBtn.className = "remove-member-btn";
    removeBtn.innerText = "×";
    removeBtn.title = "メンバーを削除";
    removeBtn.style.cssText = "color:#ff4757; border:none; background:none; font-weight:bold; cursor:pointer; font-size:12px; margin-left:4px;";
    removeBtn.onclick = function(e) {
      e.stopPropagation();
      if (confirm("「" + (member.name || member.email) + "」を共同編集メンバーから削除しますか？")) {
        pushUndo();
        projectState.collaborators.splice(index, 1);
        syncProjectToCloud();
        saveAndRender();
      }
    };

    tag.appendChild(nameSpan);
    tag.appendChild(removeBtn);
    memberListContainer.appendChild(tag);
  });
}

function initEvents() {
  var langSel = document.getElementById("langSelect");
  if (langSel) langSel.addEventListener("change", function(e) { applyLanguage(e.target.value); });

  var ps = document.getElementById("projectSelect");
  if (ps) {
    ps.addEventListener("change", function(e) {
      if (e.target.value === "__add_new_project__") {
        var d = i18nDict[currentLang] || i18nDict.ja;
        var pTitle = prompt(d.newProjectPrompt || "新プロジェクト名を入力してください:", d.newProjectDefault || "新冊子企画");
        if (pTitle && pTitle.trim() !== "") {
          var newProj = { id: "proj_" + Date.now(), title: pTitle.trim(), totalPages: 20, binding: "right", bgImage: "", collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: defaultCustomStatuses.slice(), cards: [] };
          allProjectsStore.projects.push(newProj); allProjectsStore.currentProjectId = newProj.id; projectState = newProj; syncProjectToCloud(); saveAndRender();
        } else { ps.value = allProjectsStore.currentProjectId; }
      } else {
        allProjectsStore.currentProjectId = e.target.value; projectState = allProjectsStore.projects.find(function(p) { return p.id === e.target.value; }) || allProjectsStore.projects[0];
        fetchProjectAndCardsFromCloud(); saveAndRender();
      }
    });
  }

  var bindSel = document.getElementById("bindingSelect");
  if (bindSel) {
    var d = i18nDict[currentLang] || i18nDict.ja;
    if(bindSel.options && bindSel.options.length >= 2) {
      bindSel.options[0].text = d.rightBinding;
      bindSel.options[1].text = d.leftBinding;
    }
    bindSel.addEventListener("change", function(e) { pushUndo(); projectState.binding = e.target.value; syncProjectToCloud(); saveAndRender(); });
  }

  var pageSel = document.getElementById("pageSelect");
  if (pageSel) pageSel.addEventListener("change", function(e) {
    if (e.target.value === "__custom__") {
      var val = parseInt(prompt("総ページ数を入力してください (例: 120)", projectState.totalPages), 10);
      if (!isNaN(val) && val > 0) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); } else { e.target.value = projectState.totalPages; }
    } else {
      var val = parseInt(e.target.value, 10);
      if (!isNaN(val)) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); }
    }
  });

  document.addEventListener("click", function(e) {
    var target = e.target;
    var elem = target.closest("button, .btn, div, span, a");
    var txt = elem ? (elem.innerText || "").trim() : "";
    var elemId = elem ? elem.id : "";

    if (target.id === "projectTitle" || target.classList.contains("edit-project-title")) {
      renameCurrentProject();
      return;
    }

    if (txt.includes("順序変更") || elemId === "openSortModalBtn" || elemId === "sortModalBtn") {
      e.preventDefault(); e.stopPropagation();
      createAndShowSortModal();
      return;
    }

    if (txt.includes("書き出し") || txt.includes("保存 ▾") || txt.includes("Export")) {
      e.preventDefault(); e.stopPropagation();
      toggleDropdownPopover(elem, "export");
      return;
    }

    if (elemId === "sendInviteSubmitBtn" || txt.includes("招待メール送信") || txt.includes("Send Invite")) {
      e.preventDefault(); e.stopPropagation();
      var im = document.getElementById("inviteModal");
      if (im) {
        var emailInput = im.querySelector("input[type='email']") || im.querySelector("#inviteEmailInput");
        var msgInput = im.querySelector("textarea") || im.querySelector("#inviteMsgInput");
        sendInviteEmail(emailInput ? emailInput.value : "", msgInput ? msgInput.value : "");
      }
      return;
    }

    if (!target.closest("#activeDropdownPopover")) {
      var pop = document.getElementById("activeDropdownPopover");
      if(pop) pop.remove();
    }
  });

  document.addEventListener("click", function(e) {
    if(e.target.innerText && (e.target.innerText.includes("メンバー招待") || e.target.innerText.includes("Invite"))) {
      var im = document.getElementById("inviteModal");
      if (!im) {
        im = document.createElement("div"); im.id = "inviteModal"; im.className = "modal-overlay";
        im.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
        im.innerHTML = '<div style="background:#fff;padding:24px;border-radius:8px;width:350px;">' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:16px;"><b>✉️ 共同編集メンバー招待</b><span class="close-btn" style="cursor:pointer;font-size:20px;">✖</span></div>' +
          '<input type="email" id="inviteEmailInput" placeholder="メールアドレス" style="width:100%;padding:8px;margin-bottom:12px;box-sizing:border-box;">' +
          '<textarea id="inviteMsgInput" placeholder="台割の共同編集をお願いします！" style="width:100%;height:60px;padding:8px;margin-bottom:12px;box-sizing:border-box;border:1px solid #ccc;border-radius:4px;"></textarea>' +
          '<button id="sendInviteSubmitBtn" style="width:100%;padding:10px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;">招待メール送信</button>' +
        '</div>';
        document.body.appendChild(im);
      }
      im.classList.add("active"); im.style.display = "flex";
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
    }
    if(e.target.innerText && (e.target.innerText.includes("背景変更") || e.target.innerText.includes("Change BG"))) {
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
      var fileInput = document.createElement("input");
      fileInput.type = "file"; fileInput.accept = "image/*";
      fileInput.onchange = function(evt) {
        if(evt.target.files && evt.target.files.length > 0) {
          uploadCompressedImageToSupabase(evt.target.files[0], "bg_" + Date.now()).then(function(url) { projectState.bgImage = url; syncProjectToCloud(); saveAndRender(); });
        }
      };
      fileInput.click();
    }
  });

  var addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", function() {
      var d = i18nDict[currentLang] || i18nDict.ja;
      var t = prompt(d.addCardPrompt || "カード名を入力してください:", d.addCardDefault || "新規カード");
      if (t) { pushUndo(); var nc = { id: "c_" + Date.now(), title: t, page: "枠外", category: "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] }; projectState.cards.push(nc); syncCardToCloud(nc); saveAndRender(); }
    });
  }

  var editSt = document.getElementById("editStatus");
  if (editSt) {
    editSt.addEventListener("change", function(e) { 
      if (e.target.value === "__add_new_status__") {
        var newName = prompt("新しいステータス名を入力してください:");
        if (newName && newName.trim()) {
           var list = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
           list.push({ name: newName.trim(), color: "#3498db" });
           projectState.customStatuses = list; 
           syncProjectToCloud(); 
           populateStatusOptions(newName.trim());
           if(currentEditingCard) { currentEditingCard.status = newName.trim(); triggerAutoSaveCard(); }
        } else { populateStatusOptions(currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定"); }
      } else {
        triggerAutoSaveCard(); 
        populateStatusOptions(e.target.value); 
      }
    });
  }

  ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener("input", triggerAutoSaveCard); el.addEventListener("change", triggerAutoSaveCard); }
  });

  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) {
    sendBtn.addEventListener("click", function() {
      if (!currentEditingCard) return;
      var u = document.getElementById("chatUserInput").value.trim() || "担当者";
      var m = document.getElementById("chatMsgInput").value.trim();
      if (!m) return;
      var d = new Date(); var timeStr = (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + String(d.getMinutes()).padStart(2, '0');
      
      tempChatsList.push({ user: u, msg: m, time: timeStr });
      document.getElementById("chatMsgInput").value = ""; 
      renderChatThread(); triggerAutoSaveCard();

      invokeSendEmailFunction({
        type: 'update',
        project_name: projectState.title || "新冊子企画",
        title: currentEditingCard.title || "無題",
        recipient: currentUser ? currentUser.email : undefined,
        html: "<p><strong>" + u + "</strong> さんよりコメントが追加されました:</p><blockquote style=\"background:#f4f5f7;padding:8px 12px;border-left:4px solid #0066cc;\">" + m + "</blockquote>"
      });
    });
  }

  var mClose = document.getElementById("modalCloseBtn");
  if (mClose) mClose.addEventListener("click", closeModal);
  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.addEventListener("click", deleteModalCard);
}

function getAllProjectPageSlots() {
  var pages = [];
  pages.push("H1");
  var honbun = projectState.totalPages - 2;
  for (var i = 1; i <= honbun; i++) {
    pages.push(String(i));
  }
  pages.push("H4");
  return pages;
}

function createAndShowSortModal() {
  var sm = document.getElementById("sortModal");
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (!sm) {
    sm = document.createElement("div"); sm.id = "sortModal"; sm.className = "modal-overlay";
    document.body.appendChild(sm);
  }

  sm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
  
  sm.innerHTML = 
    '<div style="background:#fff;padding:24px;border-radius:8px;width:420px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
        '<h3 id="sortTitle" style="margin:0;font-size:16px;">' + d.sortModalTitle + '</h3>' +
        '<button class="close-btn" style="border:none;background:none;font-size:24px;cursor:pointer;color:#a0aec0;">&times;</button>' +
      '</div>' +
      '<p id="sortDesc" style="font-size:12px;color:#718096;margin-top:0;">' + d.sortModalDesc + '</p>' +
      '<div id="sortItemsContainer" style="flex:1;overflow-y:auto;border:1px solid #e2e8f0;border-radius:6px;padding:8px;background:#f7fafc;display:flex;flex-direction:column;"></div>' +
      '<div style="margin-top:16px;text-align:right;">' +
        '<button id="saveSortBtn" style="padding:10px 20px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;">' + d.sortSaveBtn + '</button>' +
      '</div>' +
    '</div>';

  sm.querySelector(".close-btn").onclick = function() { sm.style.display = "none"; sm.classList.remove("active"); };
  sm.querySelector("#saveSortBtn").onclick = function() { saveSortedOrder(); sm.style.display = "none"; sm.classList.remove("active"); };

  sm.style.display = "flex";
  sm.classList.add("active");
  renderSortItems();
}

function renderSortItems() {
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  
  var slots = getAllProjectPageSlots();
  var itemsList = [];

  slots.forEach(function(pageVal) {
    var cardsOnPage = (projectState.cards || []).filter(function(c) { return String(c.page) === pageVal; });
    if (cardsOnPage.length > 0) {
      cardsOnPage.forEach(function(c) { itemsList.push({ pageVal: pageVal, card: c, isBlank: false }); });
    } else {
      itemsList.push({ pageVal: pageVal, card: null, isBlank: true });
    }
  });

  tempSortItemsList = itemsList;
  renderSortItemsWithArray(tempSortItemsList);
}

function renderSortItemsWithArray(arr) {
  tempSortItemsList = arr;
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;

  arr.forEach(function(itemData, index) {
    var item = document.createElement("div");
    item.draggable = true;
    item.style.cssText = "padding:10px;margin-bottom:6px;background:#fff;border:1px solid #cbd5e0;border-radius:6px;cursor:grab;display:flex;align-items:center;gap:12px;box-shadow:0 1px 2px rgba(0,0,0,0.05);";
    
    var pageLabel = itemData.pageVal === "H1" ? (d.frontCover + "(H1)") : (itemData.pageVal === "H4" ? (d.backCover + "(H4)") : (itemData.pageVal + "P"));

    if (!itemData.isBlank && itemData.card) {
      var thumb = itemData.card.thumbnail ? ('<img src="' + itemData.card.thumbnail + '" style="width:36px;height:36px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;">') : '<div style="width:36px;height:36px;background:#edf2f7;border-radius:4px;border:1px solid #e2e8f0;"></div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + thumb + '<div style="flex:1;font-size:13px;font-weight:500;">' + (itemData.card.title || "無題") + ' <span style="color:#3182ce;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    } else {
      var emptyThumb = '<div style="width:36px;height:36px;background:#f7fafc;border:1px dashed #cbd5e0;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#a0aec0;font-size:10px;">白紙</div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + emptyThumb + '<div style="flex:1;font-size:13px;color:#a0aec0;">' + (d.emptyPageTitle || "(空白ページ)") + ' <span style="color:#718096;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    }

    item.ondragstart = function(e) { draggedSortIndex = index; item.style.opacity = "0.4"; };
    item.ondragover = function(e) { e.preventDefault(); item.style.borderTop = "3px solid #3182ce"; };
    item.ondragleave = function(e) { item.style.borderTop = "1px solid #cbd5e0"; };
    item.ondrop = function(e) {
      e.preventDefault(); item.style.borderTop = "1px solid #cbd5e0";
      if (draggedSortIndex !== null && draggedSortIndex !== index) {
        var draggedItem = tempSortItemsList.splice(draggedSortIndex, 1)[0];
        tempSortItemsList.splice(index, 0, draggedItem);
        renderSortItemsWithArray(tempSortItemsList);
      }
    };
    item.ondragend = function() { item.style.opacity = "1"; };
    container.appendChild(item);
  });
}

function saveSortedOrder() {
  pushUndo();
  var slots = getAllProjectPageSlots();
  tempSortItemsList.forEach(function(itemData, idx) {
    var assignedPage = slots[idx] || slots[slots.length - 1];
    if (!itemData.isBlank && itemData.card) {
      var targetCard = projectState.cards.find(function(pc) { return pc.id === itemData.card.id; });
      if (targetCard) targetCard.page = assignedPage;
    }
  });
  syncProjectToCloud(); saveAndRender();
}

function showConflictModal(draggedCardIds, targetPageNum, isNewFile) {
  var cm = document.getElementById("conflictModal");
  var d = i18nDict[currentLang] || i18nDict.ja;

  if (!cm) {
    cm = document.createElement("div"); cm.id = "conflictModal"; cm.className = "modal-overlay";
    cm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;";
    cm.innerHTML = 
      '<div style="background:#fff;padding:24px;border-radius:8px;width:380px;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
        '<h3 style="margin-top:0;font-size:16px;">' + d.conflictTitle + '</h3>' +
        '<p style="font-size:13px;color:#4a5568;">' + d.conflictMsg + '</p>' +
        '<div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;">' +
          '<button id="conflictShiftBtn" style="padding:10px;background:#3182ce;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.shiftOpt + '</button>' +
          '<button id="conflictSwapBtn" style="padding:10px;background:#2b6cb0;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.swapOpt + '</button>' +
          '<button id="conflictStackBtn" style="padding:10px;background:#4a5568;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.stackOpt + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(cm);
  }

  cm.style.display = "flex"; cm.classList.add("active");

  cm.querySelector("#conflictShiftBtn").onclick = function() { executeConflictResolution("shift", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictSwapBtn").onclick = function() { executeConflictResolution("swap", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictStackBtn").onclick = function() { executeConflictResolution("stack", draggedCardIds, targetPageNum); cm.style.display = "none"; };
}

function executeConflictResolution(mode, draggedCardIds, targetPageNum) {
  pushUndo();
  var targetP = parseInt(targetPageNum, 10);
  var cards = projectState.cards || [];

  if (mode === "stack") {
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "swap") {
    var existingCard = cards.find(function(x) { return String(x.page) === String(targetPageNum) && !draggedCardIds.includes(x.id); });
    var firstDragged = cards.find(function(x) { return x.id === draggedCardIds[0]; });
    var sourcePage = firstDragged ? firstDragged.page : "枠外";
    if (existingCard) existingCard.page = sourcePage;
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "shift") {
    if (!isNaN(targetP)) {
      cards.forEach(function(c) {
        var pNum = parseInt(c.page, 10);
        if (!isNaN(pNum) && pNum >= targetP && !draggedCardIds.includes(c.id)) { c.page = String(pNum + 1); }
      });
    }
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  }

  syncProjectToCloud(); saveAndRender();
}

function triggerAutoSaveCard() {
  if (!currentEditingCard) return;
  saveModalCardDataToMemory(); syncCardToCloud(currentEditingCard); saveToLocalStorage(); renderGrid();

  var saveBtn = document.getElementById("saveCardBtn") || document.querySelector("button.save-btn");
  if (saveBtn) {
    saveBtn.className = ""; 
    saveBtn.style.cssText = "background:transparent !important; border:none !important; color:#718096 !important; font-size:13px !important; box-shadow:none !important; cursor:default; pointer-events:none; padding:0; display:block; width:100%; text-align:right;";
    saveBtn.innerText = (currentLang === "en") ? "Saving..." : "自動保存中...";
    setTimeout(function() { saveBtn.innerText = (currentLang === "en") ? "✓ Saved" : "✓ 保存完了"; }, 800);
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
  
  translateModal(); renderProjectDropdown(); renderPageSelectOptions(); renderGrid(); updateUndoRedoButtons();
}

function translateModal() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var editM = document.getElementById("editModal");
  if (!editM) return;

  var labels = editM.querySelectorAll("label, div, span, b, h3");
  labels.forEach(function(l) {
     var t = l.innerText.trim();
     if (t === "タイトル・ファイル名" || t === "Title / Filename") l.innerText = d.cardTitle;
     if (t === "カテゴリ / エリア" || t === "Category") l.innerText = d.category;
     if (t === "ステータス (進行状況)" || t === "Status") l.innerText = d.status;
     if (t === "配置スタイル (重ね/見開き)" || t === "Layout Style") l.innerText = d.layoutStyle;
     if (t === "担当者" || t === "Assignee") l.innerText = d.assignee;
     if (t === "詳細メモ・指示事項" || t === "Memo / Instructions") l.innerText = d.memo;
     if (t === "チャット・コメントスレッド" || t === "Chat / Comments") l.innerText = d.chat;
     if (t === "カードの詳細編集" || t === "Card Details") l.innerText = d.editModalTitle;
  });

  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.innerText = d.deleteCard;
  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) sendBtn.innerText = d.send;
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

function renderPageSelectOptions() {
  var ps = document.getElementById("pageSelect"); if (!ps) return;
  var currentVal = projectState.totalPages || 20;
  ps.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  [16, 20].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P"; if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [24, 28, 32, 36, 40, 48].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planStandard || "(スタンダード)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [52, 60, 64, 100].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planPremium || "(プレミアム)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  
  if (![16,20,24,28,32,36,40,48,52,60,64,100].includes(currentVal)) { var opt = document.createElement("option"); opt.value = currentVal; opt.innerText = currentVal + " P"; opt.selected = true; ps.appendChild(opt); }
  var customOpt = document.createElement("option"); customOpt.value = "__custom__"; customOpt.innerText = d.addCustomPage || "+ カスタムページ数を指定..."; ps.appendChild(customOpt);
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); updateUndoRedoButtons(); }

function renderGrid() {
  renderProjectDropdown(); renderPageSelectOptions(); renderCollaborators();
  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  if (!grid) return;
  grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";
  
  var titleEl = document.getElementById("projectTitle");
  if (titleEl) {
    titleEl.innerText = projectState.title || "新冊子企画";
    titleEl.style.cursor = "pointer";
  }

  var logoEl = document.querySelector(".app-logo, .logo");
  if (logoEl) { logoEl.innerHTML = "<b style='font-size:18px;'>PageLayout</b>"; }

  if (projectState.bgImage) {
    document.body.style.backgroundImage = "url('" + projectState.bgImage + "')";
    document.body.style.backgroundSize = "cover"; document.body.style.backgroundPosition = "center";
  } else { document.body.style.backgroundImage = "none"; }

  var isRight = projectState.binding === "right";
  var honbun = projectState.totalPages - 2;
  var d = i18nDict[currentLang] || i18nDict.ja;
  var pairsData = [];
  
  if (isRight) {
    grid.style.direction = "rtl";
    pairsData.push({ labelL: d.backCover+"(H4)", labelR: d.frontCover+"(H1)", pageL: "H4", pageR: "H1", title: d.coverLabel || "表紙・裏表紙" });
    for (var i = 1; i <= honbun; i += 2) { 
      pairsData.push({ labelL: (i + 1) + " P", labelR: i + " P", pageL: String(i + 1), pageR: String(i), title: i + " - " + (i + 1) + " P" }); 
    }
  } else {
    grid.style.direction = "ltr";
    pairsData.push({ labelL: d.frontCover+"(H1)", labelR: d.backCover+"(H4)", pageL: "H1", pageR: "H4", title: d.coverLabel || "表紙・裏表紙" });
    for (var j = 1; j <= honbun; j += 2) { 
      pairsData.push({ labelL: j + " P", labelR: (j + 1) + " P", pageL: String(j), pageR: String(j + 1), title: j + " - " + (j + 1) + " P" }); 
    }
  }

  pairsData.forEach(function(p) { createPairContainer(grid, p.labelL, p.labelR, p.pageL, p.pageR, p.title); });
  if (wg) { setupDropZone(wg, "枠外"); projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); }); }
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  var container = document.createElement("div"); container.className = "pair-container";
  container.style.direction = "ltr"; 
  var header = document.createElement("div"); header.className = "pair-header"; header.innerText = pairTitle;
  var body = document.createElement("div"); body.className = "pair-body";
  body.appendChild(createPageBox(pageValL, labelL, false)); body.appendChild(createPageBox(pageValR, labelR, false));
  container.appendChild(header); container.appendChild(body); targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText, hasSpread) {
  var box = document.createElement("div"); box.className = "page-box"; box.innerHTML = '<div class="page-label">' + labelText + '</div>';
  setupDropZone(box, pageNum); projectState.cards.filter(function(c) { return c.page === pageNum; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
  return box;
}

function createCardElement(card) {
  var el = document.createElement("div"); el.className = "layout-card"; el.draggable = true; el.id = card.id;
  var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img" alt="サムネイル">') : "";
  var statusColor = getStatusColor(card.status);
  var d = i18nDict[currentLang] || i18nDict.ja;
  var dispStatus = d[card.status] || card.status;
  
  var statusHtml = card.status ? ('<span class="card-badge card-badge-status" style="background-color:' + statusColor + '; color:#fff;">' + dispStatus + '</span>') : "";
  el.innerHTML = imgHtml + '<div class="card-badges-row">' + statusHtml + '</div><div class="card-title">' + card.title + '</div>';
  
  el.addEventListener("dragstart", function(e) { selectedCardIds.clear(); selectedCardIds.add(card.id); e.dataTransfer.setData("text/plain", JSON.stringify(Array.from(selectedCardIds))); });
  el.addEventListener("click", function() { openModal(card); });
  return el;
}

function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);
  element.addEventListener("dragover", function(e) { e.preventDefault(); e.stopPropagation(); });
  element.addEventListener("drop", function(e) {
    e.preventDefault(); e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      var file = e.dataTransfer.files[0]; pushUndo();
      var isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
      var newCardId = "c_" + Date.now();
      var nc = { id: newCardId, title: file.name.replace(/\.[^/.]+$/, ""), page: pageNum, category: isPdf ? "PDF" : "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] };
      
      var existingCards = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum); });
      projectState.cards.push(nc); saveAndRender();

      uploadCompressedImageToSupabase(file, newCardId).then(function(url) {
        nc.thumbnail = url;
        if (existingCards.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
          showConflictModal([newCardId], pageNum, true);
        } else { syncCardToCloud(nc); saveAndRender(); }
      });
      return;
    }

    var rawData = e.dataTransfer.getData("text/plain"); var draggedIds = [];
    try { draggedIds = JSON.parse(rawData); } catch (err) { if (rawData) draggedIds = [rawData]; }
    if (!draggedIds.length) return;
    
    var existingCardsOnTarget = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum) && !draggedIds.includes(c.id); });

    if (existingCardsOnTarget.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
      showConflictModal(draggedIds, pageNum, false);
    } else {
      pushUndo(); var targetP = parseInt(pageNum, 10);
      draggedIds.forEach(function(id, idx) {
        var card = projectState.cards.find(function(c) { return c.id === id; });
        if (card) { if (!isNaN(targetP)) card.page = String(targetP + idx); else card.page = pageNum; syncCardToCloud(card); }
      });
      selectedCardIds.clear(); saveAndRender();
    }
  });
}

function openModal(card) {
  currentEditingCard = card; tempThumbnailBase64 = card.thumbnail || ""; tempChatsList = card.chats ? card.chats.slice() : [];
  tempLinksList = card.links ? card.links.slice() : []; tempFilesList = card.files ? card.files.slice() : [];

  var tEl = document.getElementById("editTitle"); if (tEl) tEl.value = card.title || ""; 
  var cEl = document.getElementById("editCategory"); if (cEl) cEl.value = card.category || "";
  var aEl = document.getElementById("editAssignee"); if (aEl) aEl.value = card.assignee || ""; 
  var mEl = document.getElementById("editMemo"); if (mEl) mEl.value = card.memo || ""; 
  
  if (cEl && cEl.closest(".form-group, div")) cEl.closest(".form-group, div").style.display = "none";
  if (aEl && aEl.closest(".form-group, div")) aEl.closest(".form-group, div").style.display = "none";
  
  if (mEl) {
    var memoBox = mEl.parentElement;
    var previewContainer = document.getElementById("memoImagePreviews");
    if (!previewContainer) {
      previewContainer = document.createElement("div"); previewContainer.id = "memoImagePreviews";
      previewContainer.style.cssText = "display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;";
      memoBox.insertBefore(previewContainer, mEl);
    }
    renderMemoImagePreviews();

    mEl.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "#ebf8ff"; };
    mEl.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = ""; };
    mEl.ondrop = function(e) {
      e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "";
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        Array.from(e.dataTransfer.files).forEach(function(file) {
          if (file.type.startsWith("image/")) {
            uploadCompressedImageToSupabase(file, "file_" + Date.now()).then(function(url) {
              tempFilesList.push(url); card.files = tempFilesList;
              renderMemoImagePreviews(); triggerAutoSaveCard();
            });
          }
        });
      }
    };
  }

  setupLinkAddLogic(card); setupModalImageDropZone(card); setupModalPageNavigation(card);
  var chatUser = document.getElementById("chatUserInput");
  if (chatUser && currentUser) { chatUser.value = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0]; }
  
  populateStatusOptions(card.status || "未設定"); renderChatThread();
  var editM = document.getElementById("editModal"); if (editM) editM.classList.add("active");
  
  document.querySelectorAll("#editModal button").forEach(function(b) {
    if (b.innerText && (b.innerText.includes("保存する") || b.innerText.includes("Save"))) { b.style.display = "none"; }
  });
}

function showLargeImageModal(imageUrl) {
  var viewer = document.getElementById("imageViewerModal");
  if (!viewer) {
    viewer = document.createElement("div"); viewer.id = "imageViewerModal"; viewer.className = "modal-overlay";
    viewer.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:10000; display:flex; align-items:center; justify-content:center; cursor:zoom-out;";
    viewer.innerHTML = '<div style="position:relative; max-width:90%; max-height:90%;"><img id="largeImageElement" style="max-width:100%; max-height:85vh; object-fit:contain; border-radius:6px; box-shadow:0 4px 20px rgba(0,0,0,0.5);"><span class="close-btn" style="position:absolute; top:-30px; right:-10px; color:#fff; font-size:30px; cursor:pointer;">&times;</span></div>';
    document.body.appendChild(viewer);
  }
  document.getElementById("largeImageElement").src = imageUrl;
  viewer.style.display = "flex"; viewer.classList.add("active");
}

function renderMemoImagePreviews() {
  var container = document.getElementById("memoImagePreviews"); if (!container) return;
  container.innerHTML = "";
  tempFilesList.forEach(function(url, idx) {
    if(!url) return;
    var wrapper = document.createElement("div");
    wrapper.style.cssText = "position:relative; display:inline-block; cursor:pointer;";
    var img = document.createElement("img");
    img.src = url; img.style.cssText = "width:60px; height:60px; object-fit:cover; border-radius:4px; border:1px solid #cbd5e0; transition:transform 0.1s;";
    img.title = "クリックして拡大"; img.onclick = function(e) { e.stopPropagation(); showLargeImageModal(url); };
    
    var delBtn = document.createElement("span"); delBtn.innerText = "×";
    delBtn.style.cssText = "position:absolute; top:-6px; right:-6px; background:#e74c3c; color:#fff; border-radius:50%; width:16px; height:16px; font-size:10px; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:2;";
    delBtn.onclick = function(e) {
      e.stopPropagation(); tempFilesList.splice(idx, 1);
      if(currentEditingCard) currentEditingCard.files = tempFilesList;
      renderMemoImagePreviews(); triggerAutoSaveCard();
    };
    wrapper.appendChild(img); wrapper.appendChild(delBtn); container.appendChild(wrapper);
  });
}

function setupLinkAddLogic(card) {
  var inputs = Array.from(document.querySelectorAll("#editModal input"));
  var linkNameInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("リンク名"); });
  var linkUrlInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("URL"); });
  var addBtn = Array.from(document.querySelectorAll("#editModal button, #editModal .btn")).find(function(b) { return b.innerText && (b.innerText.includes("追加") || b.innerText.includes("Add")); });

  var listContainer = document.getElementById("linksListContainer");
  if (!listContainer && linkUrlInput) {
    listContainer = document.createElement("div"); listContainer.id = "linksListContainer";
    listContainer.style.cssText = "margin-top:8px; display:flex; flex-direction:column; gap:4px;";
    linkUrlInput.closest(".form-group, div").appendChild(listContainer);
  }

  var renderLinks = function() {
    if (!listContainer) return;
    listContainer.innerHTML = "";
    tempLinksList.forEach(function(l, idx) {
      var item = document.createElement("div");
      item.style.cssText = "display:flex; align-items:center; justify-content:space-between; background:#edf2f7; padding:4px 8px; border-radius:4px; font-size:12px;";
      item.innerHTML = '<a href="' + l.url + '" target="_blank" style="color:#3182ce; text-decoration:underline;">🔗 ' + (l.title || l.url) + '</a><span style="color:#e74c3c; cursor:pointer; font-weight:bold; margin-left:8px;">×</span>';
      item.querySelector("span").onclick = function() { tempLinksList.splice(idx, 1); card.links = tempLinksList; renderLinks(); triggerAutoSaveCard(); };
      listContainer.appendChild(item);
    });
  };

  if (addBtn) {
    addBtn.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var title = linkNameInput ? linkNameInput.value.trim() : ""; var url = linkUrlInput ? linkUrlInput.value.trim() : "";
      if (!url) return; if (!url.startsWith("http")) url = "https://" + url;
      tempLinksList.push({ title: title || url, url: url }); card.links = tempLinksList;
      if (linkNameInput) linkNameInput.value = ""; if (linkUrlInput) linkUrlInput.value = "";
      renderLinks(); triggerAutoSaveCard();
    };
  }
  renderLinks();
}

function renderModalPreviewImage(card) {
  var previewContainer = document.getElementById("thumbPreviewContainer"); if (!previewContainer) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (card && card.thumbnail) { previewContainer.innerHTML = '<img src="' + card.thumbnail + '" style="width:100%; height:100%; object-fit:contain; border-radius:4px; cursor:pointer;" alt="プレビュー" title="クリックして拡大">'; } 
  else { previewContainer.innerHTML = '<span class="thumb-placeholder">' + (d.dropPlaceholder || "画像・PDFをドラッグ＆ドロップ") + '</span>'; }
}

function setupModalImageDropZone(card) {
  var dropzone = document.getElementById("thumbDropzone"); var fileInput = document.getElementById("thumbFileInput");
  if (!dropzone) return;
  renderModalPreviewImage(card);
  dropzone.onclick = function(e) { 
    if(e.target.id === 'removeThumbBtn') return; 
    if(card && card.thumbnail && e.target.tagName === 'IMG') { showLargeImageModal(card.thumbnail); return; }
    if (fileInput) fileInput.click(); 
  };
  if (fileInput) { fileInput.onchange = function(e) { if (e.target.files && e.target.files.length > 0) handleModalFileUpload(e.target.files[0], card); }; }
  dropzone.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "#ebf8ff"; };
  dropzone.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; };
  dropzone.ondrop = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; if (e.dataTransfer.files && e.dataTransfer.files.length > 0) handleModalFileUpload(e.dataTransfer.files[0], card); };
}

function handleModalFileUpload(file, card) {
  uploadCompressedImageToSupabase(file, card.id).then(function(base64Url) { card.thumbnail = base64Url; setupModalImageDropZone(card); triggerAutoSaveCard(); });
}

function getPageSortValue(pageStr) {
  if (!pageStr) return 9999;
  var p = String(pageStr).toUpperCase();
  if (p === "H1" || p === "表紙") return -2; if (p === "H2" || p === "表紙裏") return -1;
  if (p === "H3" || p === "裏表紙裏") return 9997; if (p === "H4" || p === "裏表紙") return 9998;
  if (p === "枠外") return 10000; if (p === "中止") return 10001;
  var num = parseInt(p, 10); return isNaN(num) ? 9999 : num;
}

function setupModalPageNavigation(currentCard) {
  var prevBtn = document.getElementById("prevPageBtn") || document.querySelector(".left-arrow"); 
  var nextBtn = document.getElementById("nextPageBtn") || document.querySelector(".right-arrow");
  var allCards = projectState.cards || [];
  var sortedCards = allCards.slice().sort(function(a, b) { return getPageSortValue(a.page) - getPageSortValue(b.page); });
  var currentIndex = sortedCards.findIndex(function(c) { return c.id === currentCard.id; });
  if (currentIndex === -1) return;
  var len = sortedCards.length; var isRightBinding = projectState.binding === "right";

  if (prevBtn) {
    var newPrev = prevBtn.cloneNode(true); prevBtn.parentNode.replaceChild(newPrev, prevBtn);
    newPrev.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var nextIndex = isRightBinding ? (currentIndex + 1) % len : (currentIndex - 1 + len) % len;
      saveModalCardDataToMemory(); openModal(sortedCards[nextIndex]);
    };
  }
  if (nextBtn) {
    var newNext = nextBtn.cloneNode(true); nextBtn.parentNode.replaceChild(newNext, nextBtn);
    newNext.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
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
  } else {
    var d = i18nDict[currentLang] || i18nDict.ja;
    b.innerHTML = '<span style="font-size:11px;color:#a0aec0;text-align:center;">' + (d.statusUnset==="Unset" ? "No comments" : "コメントなし") + '</span>'; 
  }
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
  targetCard.chats = tempChatsList; targetCard.links = tempLinksList; targetCard.files = tempFilesList;
}

function closeModal() { var editM = document.getElementById("editModal"); if (editM) editM.classList.remove("active"); currentEditingCard = null; }
function deleteModalCard() {
  if (!currentEditingCard) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (confirm(d.confirmDeleteCard || "このカードを削除しますか？")) { deleteCardFromCloud(currentEditingCard.id); projectState.cards = projectState.cards.filter(function(c) { return c.id !== currentEditingCard.id; }); closeModal(); saveAndRender(); }
}

// 🌟 Supabase Edge Functions (send-email) 呼び出し用共通関数
function invokeSendEmailFunction(payload) {
  var client = getSupabaseClient();
  if (!client) {
    console.warn("Supabase client is not initialized.");
    return Promise.resolve({ success: false, error: "Supabase Client 未初期化" });
  }
  return client.functions.invoke('send-email', {
    body: payload
  }).then(function(res) {
    if (res.error) {
      console.error("Edge Function Invoke Error:", res.error);
      return { success: false, error: res.error.message || res.error };
    }
    return res.data || { success: true };
  }).catch(function(err) {
    console.error("Edge Function Call Exception:", err);
    return { success: false, error: err.message || err };
  });
}  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:",
    leftBinding: "Left-to-Right (Catalogs, Pamphlets)", 
    rightBinding: "Right-to-Left (Vertical, Books, Reports)",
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
    save: "Saving...", cancel: "Cancel", sendInvite: "Send Invite",
    frontCover: "Front Cover", backCover: "Back Cover", spreadLabel: "", youOwner: "You (Owner)",
    statusUnset: "Unset", statusRough: "Rough", status1st: "1st Check",
    status2nd: "Revising", statusCheck: "Done", statusDone: "Approved",
    sortModalTitle: "Sort Pages", sortModalDesc: "Drag and drop to reorder pages (including empty pages).",
    sortSaveBtn: "Save Order", emptyPageTitle: "(Empty Page)",
    menuExport: "Export ▾", menuTools: "Tools ▾",
    addNewProj: "+ New Project...", planStandard: "(Standard)",
    planPremium: "(Premium)", addCustomPage: "+ Custom Pages...",
    addCardPrompt: "Enter Card Name:", addCardDefault: "New Card",
    newProjectPrompt: "Enter New Project Name:", newProjectDefault: "New Project",
    renameProjectPrompt: "Change Project Title:", confirmDeleteCard: "Delete this card?",
    conflictTitle: "Conflict Resolution",
    conflictMsg: "There is already a card on this page.",
    shiftOpt: "Shift remaining pages", swapOpt: "Swap card locations",
    stackOpt: "Stack together"
  }
};

var currentLang = "ja";

var defaultCustomStatuses = [
  { name: "未設定", color: "#a0aec0" }, { name: "ラフ", color: "#f1c40f" },
  { name: "初校", color: "#3498db" }, { name: "再校", color: "#e74c3c" },
  { name: "責了", color: "#2ecc71" }, { name: "校了", color: "#9b59b6" }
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
var tempSortItemsList = []; var draggedSortIndex = null;

document.addEventListener("DOMContentLoaded", function() {
  loadFromLocalStorage();
  
  document.querySelectorAll(".dropdown-menu").forEach(function(m) { m.remove(); });
  document.querySelectorAll("span, i, a, div").forEach(function(e) {
    if (e.innerText && e.innerText.trim() === "✏️") e.remove();
  });

  initEvents(); 
  initModalBackdropEvents();
  updateUndoRedoButtons(); 

  var client = getSupabaseClient();
  if (client) {
    client.auth.onAuthStateChange(function(event, session) {
      if (session && session.user) {
        currentUser = session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
      } else if (event === 'SIGNED_OUT' || (!session && !window.location.hash.includes('access_token'))) {
        showLoginModal(); saveAndRender();
      }
    });
    client.auth.getSession().then(function(res) {
      if (res.data && res.data.session) {
        currentUser = res.data.session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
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
  document.addEventListener("click", function(e) {
    if (e.target.classList.contains("modal-backdrop") || e.target.classList.contains("modal-overlay") || e.target.id === "inviteModal" || e.target.id === "sortModal" || e.target.id === "editModal" || e.target.id === "imageViewerModal" || e.target.id === "conflictModal") {
      e.target.classList.remove("active"); e.target.style.display = "none";
      if(e.target.id === "editModal") currentEditingCard = null;
    }
    if (e.target.closest(".close-btn") || e.target.closest(".modal-close") || e.target.innerText === "×" || e.target.innerText === "✖") {
      var modal = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (modal) { modal.classList.remove("active"); modal.style.display = "none"; if(modal.id === "editModal") currentEditingCard = null; }
    }
    if (e.target.innerText && e.target.innerText.includes("キャンセル")) {
      var m = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (m) { m.classList.remove("active"); m.style.display = "none"; }
    }
  });
}

function showLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.add("active"); lm.style.display = "flex"; } }
function hideLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.remove("active"); lm.style.display = "none"; } }

function initAuthEvents() { /* 認証初期化 */ }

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
      if (p.collaborators) {
        try { projectState.collaborators = typeof p.collaborators === 'string' ? JSON.parse(p.collaborators) : p.collaborators; } catch(e){}
      }
      if (p.custom_statuses) {
        try { projectState.customStatuses = typeof p.custom_statuses === 'string' ? JSON.parse(p.custom_statuses) : p.custom_statuses; } catch(e){}
      }
    }
    return client.from('cards').select('*').eq('project_id', projectState.id).then(function(cRes) {
      if (cRes.data && cRes.data.length > 0) {
        var localCards = projectState.cards || [];
        projectState.cards = cRes.data.map(function(c) {
          var existing = localCards.find(function(lc) { return lc.id === c.id; }) || {};
          
          var parsedFiles = c.files || [];
          var parsedLinks = c.links || [];
          var parsedChats = c.chats || [];
          if (typeof c.files === 'string') try { parsedFiles = JSON.parse(c.files); } catch(e){}
          if (typeof c.links === 'string') try { parsedLinks = JSON.parse(c.links); } catch(e){}
          if (typeof c.chats === 'string') try { parsedChats = JSON.parse(c.chats); } catch(e){}

          return {
            id: c.id, title: c.title || existing.title || "無題", page: c.page || existing.page || "枠外", 
            category: c.category || existing.category || "未設定", status: c.status || existing.status || "未設定",
            layoutType: c.layout_type || existing.layoutType || "normal", assignee: c.assignee || existing.assignee || "", 
            memo: c.memo || existing.memo || "", thumbnail: c.thumbnail_url || existing.thumbnail || "",
            files: parsedFiles, links: parsedLinks, chats: parsedChats
          };
        });
      }
    });
  }).catch(function(err){ console.warn("Cloud Fetch Warn:", err); });
}

function subscribeToCloudChanges() {
  var client = getSupabaseClient(); if (!client) return;
  client.removeAllChannels();
  client.channel('realtime_all_' + projectState.id).on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() { 
    fetchProjectAndCardsFromCloud().then(function() { 
      saveAndRender(); 
      if(currentEditingCard) {
        var updatedCard = projectState.cards.find(function(c) { return c.id === currentEditingCard.id; });
        if(updatedCard) {
          tempFilesList = updatedCard.files || [];
          tempLinksList = updatedCard.links || [];
          renderMemoImagePreviews();
        }
      }
    }); 
  }).subscribe();
}

function syncAllCardsToCloudWithDetails() {
  var client = getSupabaseClient(); if (!client) return Promise.resolve({ success: false });
  var uId = currentUser ? currentUser.id : "43845eac-f74e-a47b-a56c-e2c6547a8b37";

  return client.from('projects').upsert({ 
    id: projectState.id, user_id: uId, title: projectState.title, total_pages: projectState.totalPages, 
    binding: projectState.binding, bg_image: projectState.bgImage,
    collaborators: projectState.collaborators || [],
    custom_statuses: projectState.customStatuses || defaultCustomStatuses
  }).then(function(pRes) {
    if (pRes.error) console.warn("Project Sync Error:", pRes.error.message);
    if (!projectState.cards || projectState.cards.length === 0) return { success: true };
    var cardRecords = projectState.cards.map(function(c) { 
      return { 
        id: c.id, project_id: projectState.id, title: c.title || "無題", 
        page: String(c.page || "枠外"), status: c.status || "未設定",
        memo: c.memo || "", thumbnail_url: c.thumbnail || "",
        files: c.files || [],
        links: c.links || [],
        chats: c.chats || []
      }; 
    });
    return client.from('cards').upsert(cardRecords).then(function(cRes) {
      if (cRes.error) console.warn("Cards Sync Error:", cRes.error.message);
      return { success: true }; 
    }).catch(function(err){ console.warn("Cards Sync Exception:", err); });
  }).catch(function(err){ console.warn("Projects Sync Exception:", err); });
}

function syncProjectToCloud() { syncAllCardsToCloudWithDetails(); }
function syncCardToCloud(c) { syncAllCardsToCloudWithDetails(); }
function deleteCardFromCloud(id) { var client = getSupabaseClient(); if (client) client.from('cards').delete().eq('id', id).catch(function(){}); }

function processFileToFastThumbnail(file, maxPx, quality, cb) {
  if (!file) return cb("");
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var cv = document.createElement("canvas"); 
      var w = img.width, h = img.height;
      if (w > maxPx || h > maxPx) {
        if (w > h) { h = Math.round(h * maxPx / w); w = maxPx; }
        else { w = Math.round(w * maxPx / h); h = maxPx; }
      }
      cv.width = w; cv.height = h;
      var ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      cb(cv.toDataURL("image/jpeg", quality));
    };
    img.onerror = function() { cb(""); };
    img.src = e.target.result;
  };
  reader.onerror = function() { cb(""); };
  reader.readAsDataURL(file);
}

function uploadCompressedImageToSupabase(file, cardId) {
  return new Promise(function(resolve) { processFileToFastThumbnail(file, 800, 0.65, function(base64) { resolve(base64); }); });
}

function getStatusList() { return projectState.customStatuses || defaultCustomStatuses; }

function getStatusColor(statusName) {
  var list = getStatusList();
  var found = list.find(function(s) { return (typeof s === 'object') ? (s.name === statusName) : (s === statusName); });
  if (found && typeof found === 'object' && found.color) return found.color;
  return "#718096";
}

function populateStatusOptions(selVal) {
  var s = document.getElementById("editStatus"); if (!s) return;
  s.innerHTML = "";
  var list = getStatusList();
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  list.forEach(function(stObj) {
    var name = typeof stObj === 'object' ? stObj.name : stObj;
    var o = document.createElement("option"); o.value = name; o.innerText = d[name] || name;
    if (name === selVal) o.selected = true; s.appendChild(o);
  });

  var addOpt = document.createElement("option");
  addOpt.value = "__add_new_status__";
  addOpt.innerText = "+ 新規ステータス追加...";
  s.appendChild(addOpt);

  var currentColor = getStatusColor(selVal);
  s.style.backgroundColor = (selVal === "未設定") ? "#fff" : currentColor;
  s.style.color = (selVal === "未設定") ? "#2d3748" : "#fff";
  s.style.fontWeight = "bold";

  var existingPalette = document.getElementById("miniColorPalette");
  if(existingPalette) existingPalette.remove();

  var palette = document.createElement("div");
  palette.id = "miniColorPalette";
  palette.style.cssText = "display:flex; flex-wrap:wrap; width:220px; gap:6px; margin-top:8px;";
  
  var colors = ["#2ecc71", "#f1c40f", "#f39c12", "#ff6b81", "#a29bfe", "#54a0ff", "#48dbfb", "#8dc63f", "#e056fd", "#7f8c8d"];

  colors.forEach(function(c) {
    var dot = document.createElement("div");
    dot.style.cssText = "width:32px; height:24px; border-radius:4px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:bold; background-color:" + c + "; transition:transform 0.1s;";
    
    if (c === currentColor && selVal !== "未設定") {
      dot.innerHTML = "✓";
      dot.style.boxShadow = "0 0 0 2px #fff, 0 0 0 2px " + c;
    }
    
    dot.onclick = function(e) {
      e.stopPropagation();
      if(selVal === "未設定") return;
      
      var stList = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
      var st = stList.find(function(x) { return x.name === selVal; });
      if(st) { st.color = c; } 
      else { stList.push({ name: selVal, color: c }); }
      
      projectState.customStatuses = stList;
      syncProjectToCloud();
      populateStatusOptions(selVal); 
      saveAndRender(); 
      triggerAutoSaveCard();
    };
    dot.onmouseover = function() { dot.style.transform = "scale(1.1)"; };
    dot.onmouseout = function() { dot.style.transform = "scale(1)"; };
    palette.appendChild(dot);
  });
  
  s.parentNode.appendChild(palette);
}

function pushUndo() { undoStack.push(JSON.stringify(projectState)); redoStack = []; updateUndoRedoButtons(); }
function performUndo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(undoStack.pop());
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}
function performRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(redoStack.pop()));
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}

function updateUndoRedoButtons() {
  var allBtns = Array.from(document.querySelectorAll("button, .btn, span, a, div"));
  var uBtn = document.getElementById("undoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("戻る"); });
  var rBtn = document.getElementById("redoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("進む"); });
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (uBtn) {
    uBtn.id = "undoBtn"; uBtn.innerText = d.undo + " (" + undoStack.length + ")"; uBtn.onclick = performUndo;
    if (undoStack.length > 0) { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold; margin-right:8px;"; } 
    else { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default; margin-right:8px;"; }
  }
  if (rBtn) {
    rBtn.id = "redoBtn"; rBtn.innerText = d.redo + " (" + redoStack.length + ")"; rBtn.onclick = performRedo;
    if (redoStack.length > 0) { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold;"; } 
    else { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default;"; }
  }
}

function exportToPdf() { window.print(); }
function exportToJpg() {
  var grid = document.getElementById("daiwariGrid") || document.body;
  if (window.html2canvas) {
    html2canvas(grid).then(function(canvas) {
      var link = document.createElement('a');
      link.download = (projectState.title || 'PageLayout') + '.jpg';
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
    });
  } else { window.print(); }
}

function toggleDropdownPopover(targetBtn, menuType) {
  var existing = document.getElementById("activeDropdownPopover");
  if (existing) {
    var same = existing.dataset.type === menuType;
    existing.remove();
    if (same) return;
  }

  var rect = targetBtn.getBoundingClientRect();
  var menu = document.createElement("div");
  menu.id = "activeDropdownPopover";
  menu.dataset.type = menuType;
  menu.style.cssText = "position:fixed; top:" + (rect.bottom + 4) + "px; left:" + rect.left + "px; background:#fff; border:1px solid #cbd5e0; border-radius:8px; box-shadow:0 10px 25px rgba(0,0,0,0.15); z-index:10000; display:flex; flex-direction:column; min-width:160px; overflow:hidden; padding:4px 0;";

  var d = i18nDict[currentLang] || i18nDict.ja;
  var items = [
    { label: "📄 " + d.exportPdf, action: exportToPdf },
    { label: "🖼️ " + d.exportJpg, action: exportToJpg },
    { label: "💾 " + d.exportJson, action: exportProjectJson },
    { label: "📂 " + d.importJson, action: importProjectJson }
  ];

  items.forEach(function(it) {
    var row = document.createElement("div");
    row.style.cssText = "padding:10px 16px; font-size:13px; color:#2d3748; cursor:pointer; transition:background 0.1s;";
    row.innerText = it.label;
    row.onmouseover = function() { row.style.background = "#ebf8ff"; };
    row.onmouseout = function() { row.style.background = "#fff"; };
    row.onclick = function(e) {
      e.stopPropagation();
      menu.remove();
      it.action();
    };
    menu.appendChild(row);
  });

  document.body.appendChild(menu);
}

function exportProjectJson() {
  var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectState, null, 2));
  var downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", (projectState.title || "pagelayout") + ".json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function importProjectJson() {
  var fileInput = document.createElement("input");
  fileInput.type = "file"; fileInput.accept = ".json";
  fileInput.onchange = function(e) {
    if (e.target.files && e.target.files[0]) {
      var reader = new FileReader();
      reader.onload = function(evt) {
        try {
          var imported = JSON.parse(evt.target.result);
          if (imported && imported.id) {
            pushUndo();
            projectState = imported;
            syncProjectToCloud();
            saveAndRender();
            alert("JSONファイルからプロジェクトを復元しました！");
          }
        } catch(err) { alert("JSONファイルの読み込みに失敗しました。"); }
      };
      reader.readAsText(e.target.files[0]);
    }
  };
  fileInput.click();
}

function renameCurrentProject() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var newTitle = prompt(d.renameProjectPrompt || "プロジェクト名を変更:", projectState.title || "新冊子企画");
  if (newTitle && newTitle.trim()) {
    pushUndo();
    projectState.title = newTitle.trim();
    syncProjectToCloud();
    saveAndRender();
  }
}

// 🌟 メンバー招待送信 & 共同編集メンバー自動追加
function sendInviteEmail(email, message) {
  if (!email || !email.includes("@")) return alert("有効なメールアドレスを入力してください。");

  var projSelectEl = document.querySelector('#projectSelect option:checked');
  var currentProjectName = (projSelectEl ? projSelectEl.text : null) || projectState.title || 'new test';

  var im = document.getElementById("inviteModal");
  if (im) { im.style.display = "none"; im.classList.remove("active"); }

  invokeSendEmailFunction({
    to_email: email,
    type: 'invite',
    project_name: currentProjectName,
    html: message ? ("<p>" + message + "</p>") : undefined
  }).then(function(res) {
    if (res && res.error) {
      console.error('招待メール送信エラー:', res.error);
      alert('招待メール送信エラー: ' + (res.error.message || res.error));
    } else {
      alert('招待メールを送信しました！');

      pushUndo();
      if (!projectState.collaborators) {
        projectState.collaborators = [];
      }
      var existingIndex = projectState.collaborators.findIndex(function(c) { return c.email === email; });
      if (existingIndex === -1) {
        var defaultName = email.split('@')[0];
        projectState.collaborators.push({
          email: email,
          name: defaultName
        });
        syncProjectToCloud();
        saveAndRender();
      }
    }
  });
}

// 🌟 共同編集メンバー一覧の表示・名前変更・削除機能
function renderCollaborators() {
  var memberListContainer = document.getElementById("memberList");
  if (!memberListContainer) return;
  memberListContainer.innerHTML = "";

  var collabs = projectState.collaborators || [];
  if (collabs.length === 0) {
    collabs = [{ email: "owner@co.com", name: "あなた (作成者)" }];
    projectState.collaborators = collabs;
  }

  collabs.forEach(function(member, index) {
    var tag = document.createElement("div");
    tag.className = "member-tag";
    tag.style.cssText = "background:#e6f7ff; color:#0079bf; font-weight:bold; font-size:12px; padding:4px 10px; border-radius:12px; border:1px solid #bae7ff; display:inline-flex; align-items:center; gap:6px; cursor:pointer; margin-right:6px; margin-bottom:6px;";
    
    var nameSpan = document.createElement("span");
    nameSpan.innerText = "👤 " + (member.name || member.email);
    nameSpan.title = "クリックして名前を変更";
    nameSpan.onclick = function() {
      var newName = prompt("メンバーの名前を変更:", member.name || member.email);
      if (newName && newName.trim() !== "") {
        pushUndo();
        member.name = newName.trim();
        syncProjectToCloud();
        saveAndRender();
      }
    };

    var removeBtn = document.createElement("button");
    removeBtn.className = "remove-member-btn";
    removeBtn.innerText = "×";
    removeBtn.title = "メンバーを削除";
    removeBtn.style.cssText = "color:#ff4757; border:none; background:none; font-weight:bold; cursor:pointer; font-size:12px; margin-left:4px;";
    removeBtn.onclick = function(e) {
      e.stopPropagation();
      if (confirm("「" + (member.name || member.email) + "」を共同編集メンバーから削除しますか？")) {
        pushUndo();
        projectState.collaborators.splice(index, 1);
        syncProjectToCloud();
        saveAndRender();
      }
    };

    tag.appendChild(nameSpan);
    tag.appendChild(removeBtn);
    memberListContainer.appendChild(tag);
  });
}

function initEvents() {
  var langSel = document.getElementById("langSelect");
  if (langSel) langSel.addEventListener("change", function(e) { applyLanguage(e.target.value); });

  var ps = document.getElementById("projectSelect");
  if (ps) {
    ps.addEventListener("change", function(e) {
      if (e.target.value === "__add_new_project__") {
        var d = i18nDict[currentLang] || i18nDict.ja;
        var pTitle = prompt(d.newProjectPrompt || "新プロジェクト名を入力してください:", d.newProjectDefault || "新冊子企画");
        if (pTitle && pTitle.trim() !== "") {
          var newProj = { id: "proj_" + Date.now(), title: pTitle.trim(), totalPages: 20, binding: "right", bgImage: "", collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: defaultCustomStatuses.slice(), cards: [] };
          allProjectsStore.projects.push(newProj); allProjectsStore.currentProjectId = newProj.id; projectState = newProj; syncProjectToCloud(); saveAndRender();
        } else { ps.value = allProjectsStore.currentProjectId; }
      } else {
        allProjectsStore.currentProjectId = e.target.value; projectState = allProjectsStore.projects.find(function(p) { return p.id === e.target.value; }) || allProjectsStore.projects[0];
        fetchProjectAndCardsFromCloud(); saveAndRender();
      }
    });
  }

  var bindSel = document.getElementById("bindingSelect");
  if (bindSel) {
    var d = i18nDict[currentLang] || i18nDict.ja;
    if(bindSel.options && bindSel.options.length >= 2) {
      bindSel.options[0].text = d.rightBinding;
      bindSel.options[1].text = d.leftBinding;
    }
    bindSel.addEventListener("change", function(e) { pushUndo(); projectState.binding = e.target.value; syncProjectToCloud(); saveAndRender(); });
  }

  var pageSel = document.getElementById("pageSelect");
  if (pageSel) pageSel.addEventListener("change", function(e) {
    if (e.target.value === "__custom__") {
      var val = parseInt(prompt("総ページ数を入力してください (例: 120)", projectState.totalPages), 10);
      if (!isNaN(val) && val > 0) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); } else { e.target.value = projectState.totalPages; }
    } else {
      var val = parseInt(e.target.value, 10);
      if (!isNaN(val)) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); }
    }
  });

  document.addEventListener("click", function(e) {
    var target = e.target;
    var elem = target.closest("button, .btn, div, span, a");
    var txt = elem ? (elem.innerText || "").trim() : "";
    var elemId = elem ? elem.id : "";

    if (target.id === "projectTitle" || target.classList.contains("edit-project-title")) {
      renameCurrentProject();
      return;
    }

    if (txt.includes("順序変更") || elemId === "openSortModalBtn" || elemId === "sortModalBtn") {
      e.preventDefault(); e.stopPropagation();
      createAndShowSortModal();
      return;
    }

    if (txt.includes("書き出し") || txt.includes("保存 ▾") || txt.includes("Export")) {
      e.preventDefault(); e.stopPropagation();
      toggleDropdownPopover(elem, "export");
      return;
    }

    if (elemId === "sendInviteSubmitBtn" || txt.includes("招待メール送信") || txt.includes("Send Invite")) {
      e.preventDefault(); e.stopPropagation();
      var im = document.getElementById("inviteModal");
      if (im) {
        var emailInput = im.querySelector("input[type='email']") || im.querySelector("#inviteEmailInput");
        var msgInput = im.querySelector("textarea") || im.querySelector("#inviteMsgInput");
        sendInviteEmail(emailInput ? emailInput.value : "", msgInput ? msgInput.value : "");
      }
      return;
    }

    if (!target.closest("#activeDropdownPopover")) {
      var pop = document.getElementById("activeDropdownPopover");
      if(pop) pop.remove();
    }
  });

  document.addEventListener("click", function(e) {
    if(e.target.innerText && (e.target.innerText.includes("メンバー招待") || e.target.innerText.includes("Invite"))) {
      var im = document.getElementById("inviteModal");
      if (!im) {
        im = document.createElement("div"); im.id = "inviteModal"; im.className = "modal-overlay";
        im.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
        im.innerHTML = '<div style="background:#fff;padding:24px;border-radius:8px;width:350px;">' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:16px;"><b>✉️ 共同編集メンバー招待</b><span class="close-btn" style="cursor:pointer;font-size:20px;">✖</span></div>' +
          '<input type="email" id="inviteEmailInput" placeholder="メールアドレス" style="width:100%;padding:8px;margin-bottom:12px;box-sizing:border-box;">' +
          '<textarea id="inviteMsgInput" placeholder="台割の共同編集をお願いします！" style="width:100%;height:60px;padding:8px;margin-bottom:12px;box-sizing:border-box;border:1px solid #ccc;border-radius:4px;"></textarea>' +
          '<button id="sendInviteSubmitBtn" style="width:100%;padding:10px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;">招待メール送信</button>' +
        '</div>';
        document.body.appendChild(im);
      }
      im.classList.add("active"); im.style.display = "flex";
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
    }
    if(e.target.innerText && (e.target.innerText.includes("背景変更") || e.target.innerText.includes("Change BG"))) {
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
      var fileInput = document.createElement("input");
      fileInput.type = "file"; fileInput.accept = "image/*";
      fileInput.onchange = function(evt) {
        if(evt.target.files && evt.target.files.length > 0) {
          uploadCompressedImageToSupabase(evt.target.files[0], "bg_" + Date.now()).then(function(url) { projectState.bgImage = url; syncProjectToCloud(); saveAndRender(); });
        }
      };
      fileInput.click();
    }
  });

  var addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", function() {
      var d = i18nDict[currentLang] || i18nDict.ja;
      var t = prompt(d.addCardPrompt || "カード名を入力してください:", d.addCardDefault || "新規カード");
      if (t) { pushUndo(); var nc = { id: "c_" + Date.now(), title: t, page: "枠外", category: "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] }; projectState.cards.push(nc); syncCardToCloud(nc); saveAndRender(); }
    });
  }

  var editSt = document.getElementById("editStatus");
  if (editSt) {
    editSt.addEventListener("change", function(e) { 
      if (e.target.value === "__add_new_status__") {
        var newName = prompt("新しいステータス名を入力してください:");
        if (newName && newName.trim()) {
           var list = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
           list.push({ name: newName.trim(), color: "#3498db" });
           projectState.customStatuses = list; 
           syncProjectToCloud(); 
           populateStatusOptions(newName.trim());
           if(currentEditingCard) { currentEditingCard.status = newName.trim(); triggerAutoSaveCard(); }
        } else { populateStatusOptions(currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定"); }
      } else {
        triggerAutoSaveCard(); 
        populateStatusOptions(e.target.value); 
      }
    });
  }

  ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener("input", triggerAutoSaveCard); el.addEventListener("change", triggerAutoSaveCard); }
  });

  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) {
    sendBtn.addEventListener("click", function() {
      if (!currentEditingCard) return;
      var u = document.getElementById("chatUserInput").value.trim() || "担当者";
      var m = document.getElementById("chatMsgInput").value.trim();
      if (!m) return;
      var d = new Date(); var timeStr = (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + String(d.getMinutes()).padStart(2, '0');
      
      tempChatsList.push({ user: u, msg: m, time: timeStr });
      document.getElementById("chatMsgInput").value = ""; 
      renderChatThread(); triggerAutoSaveCard();

      invokeSendEmailFunction({
        type: 'update',
        project_name: projectState.title || "新冊子企画",
        title: currentEditingCard.title || "無題",
        recipient: currentUser ? currentUser.email : undefined,
        html: "<p><strong>" + u + "</strong> さんよりコメントが追加されました:</p><blockquote style=\"background:#f4f5f7;padding:8px 12px;border-left:4px solid #0066cc;\">" + m + "</blockquote>"
      });
    });
  }

  var mClose = document.getElementById("modalCloseBtn");
  if (mClose) mClose.addEventListener("click", closeModal);
  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.addEventListener("click", deleteModalCard);
}

function getAllProjectPageSlots() {
  var pages = [];
  pages.push("H1");
  var honbun = projectState.totalPages - 2;
  for (var i = 1; i <= honbun; i++) {
    pages.push(String(i));
  }
  pages.push("H4");
  return pages;
}

function createAndShowSortModal() {
  var sm = document.getElementById("sortModal");
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (!sm) {
    sm = document.createElement("div"); sm.id = "sortModal"; sm.className = "modal-overlay";
    document.body.appendChild(sm);
  }

  sm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
  
  sm.innerHTML = 
    '<div style="background:#fff;padding:24px;border-radius:8px;width:420px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
        '<h3 id="sortTitle" style="margin:0;font-size:16px;">' + d.sortModalTitle + '</h3>' +
        '<button class="close-btn" style="border:none;background:none;font-size:24px;cursor:pointer;color:#a0aec0;">&times;</button>' +
      '</div>' +
      '<p id="sortDesc" style="font-size:12px;color:#718096;margin-top:0;">' + d.sortModalDesc + '</p>' +
      '<div id="sortItemsContainer" style="flex:1;overflow-y:auto;border:1px solid #e2e8f0;border-radius:6px;padding:8px;background:#f7fafc;display:flex;flex-direction:column;"></div>' +
      '<div style="margin-top:16px;text-align:right;">' +
        '<button id="saveSortBtn" style="padding:10px 20px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;">' + d.sortSaveBtn + '</button>' +
      '</div>' +
    '</div>';

  sm.querySelector(".close-btn").onclick = function() { sm.style.display = "none"; sm.classList.remove("active"); };
  sm.querySelector("#saveSortBtn").onclick = function() { saveSortedOrder(); sm.style.display = "none"; sm.classList.remove("active"); };

  sm.style.display = "flex";
  sm.classList.add("active");
  renderSortItems();
}

function renderSortItems() {
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  
  var slots = getAllProjectPageSlots();
  var itemsList = [];

  slots.forEach(function(pageVal) {
    var cardsOnPage = (projectState.cards || []).filter(function(c) { return String(c.page) === pageVal; });
    if (cardsOnPage.length > 0) {
      cardsOnPage.forEach(function(c) { itemsList.push({ pageVal: pageVal, card: c, isBlank: false }); });
    } else {
      itemsList.push({ pageVal: pageVal, card: null, isBlank: true });
    }
  });

  tempSortItemsList = itemsList;
  renderSortItemsWithArray(tempSortItemsList);
}

function renderSortItemsWithArray(arr) {
  tempSortItemsList = arr;
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;

  arr.forEach(function(itemData, index) {
    var item = document.createElement("div");
    item.draggable = true;
    item.style.cssText = "padding:10px;margin-bottom:6px;background:#fff;border:1px solid #cbd5e0;border-radius:6px;cursor:grab;display:flex;align-items:center;gap:12px;box-shadow:0 1px 2px rgba(0,0,0,0.05);";
    
    var pageLabel = itemData.pageVal === "H1" ? (d.frontCover + "(H1)") : (itemData.pageVal === "H4" ? (d.backCover + "(H4)") : (itemData.pageVal + "P"));

    if (!itemData.isBlank && itemData.card) {
      var thumb = itemData.card.thumbnail ? ('<img src="' + itemData.card.thumbnail + '" style="width:36px;height:36px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;">') : '<div style="width:36px;height:36px;background:#edf2f7;border-radius:4px;border:1px solid #e2e8f0;"></div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + thumb + '<div style="flex:1;font-size:13px;font-weight:500;">' + (itemData.card.title || "無題") + ' <span style="color:#3182ce;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    } else {
      var emptyThumb = '<div style="width:36px;height:36px;background:#f7fafc;border:1px dashed #cbd5e0;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#a0aec0;font-size:10px;">白紙</div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + emptyThumb + '<div style="flex:1;font-size:13px;color:#a0aec0;">' + (d.emptyPageTitle || "(空白ページ)") + ' <span style="color:#718096;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    }

    item.ondragstart = function(e) { draggedSortIndex = index; item.style.opacity = "0.4"; };
    item.ondragover = function(e) { e.preventDefault(); item.style.borderTop = "3px solid #3182ce"; };
    item.ondragleave = function(e) { item.style.borderTop = "1px solid #cbd5e0"; };
    item.ondrop = function(e) {
      e.preventDefault(); item.style.borderTop = "1px solid #cbd5e0";
      if (draggedSortIndex !== null && draggedSortIndex !== index) {
        var draggedItem = tempSortItemsList.splice(draggedSortIndex, 1)[0];
        tempSortItemsList.splice(index, 0, draggedItem);
        renderSortItemsWithArray(tempSortItemsList);
      }
    };
    item.ondragend = function() { item.style.opacity = "1"; };
    container.appendChild(item);
  });
}

function saveSortedOrder() {
  pushUndo();
  var slots = getAllProjectPageSlots();
  tempSortItemsList.forEach(function(itemData, idx) {
    var assignedPage = slots[idx] || slots[slots.length - 1];
    if (!itemData.isBlank && itemData.card) {
      var targetCard = projectState.cards.find(function(pc) { return pc.id === itemData.card.id; });
      if (targetCard) targetCard.page = assignedPage;
    }
  });
  syncProjectToCloud(); saveAndRender();
}

function showConflictModal(draggedCardIds, targetPageNum, isNewFile) {
  var cm = document.getElementById("conflictModal");
  var d = i18nDict[currentLang] || i18nDict.ja;

  if (!cm) {
    cm = document.createElement("div"); cm.id = "conflictModal"; cm.className = "modal-overlay";
    cm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;";
    cm.innerHTML = 
      '<div style="background:#fff;padding:24px;border-radius:8px;width:380px;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
        '<h3 style="margin-top:0;font-size:16px;">' + d.conflictTitle + '</h3>' +
        '<p style="font-size:13px;color:#4a5568;">' + d.conflictMsg + '</p>' +
        '<div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;">' +
          '<button id="conflictShiftBtn" style="padding:10px;background:#3182ce;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.shiftOpt + '</button>' +
          '<button id="conflictSwapBtn" style="padding:10px;background:#2b6cb0;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.swapOpt + '</button>' +
          '<button id="conflictStackBtn" style="padding:10px;background:#4a5568;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.stackOpt + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(cm);
  }

  cm.style.display = "flex"; cm.classList.add("active");

  cm.querySelector("#conflictShiftBtn").onclick = function() { executeConflictResolution("shift", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictSwapBtn").onclick = function() { executeConflictResolution("swap", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictStackBtn").onclick = function() { executeConflictResolution("stack", draggedCardIds, targetPageNum); cm.style.display = "none"; };
}

function executeConflictResolution(mode, draggedCardIds, targetPageNum) {
  pushUndo();
  var targetP = parseInt(targetPageNum, 10);
  var cards = projectState.cards || [];

  if (mode === "stack") {
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "swap") {
    var existingCard = cards.find(function(x) { return String(x.page) === String(targetPageNum) && !draggedCardIds.includes(x.id); });
    var firstDragged = cards.find(function(x) { return x.id === draggedCardIds[0]; });
    var sourcePage = firstDragged ? firstDragged.page : "枠外";
    if (existingCard) existingCard.page = sourcePage;
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "shift") {
    if (!isNaN(targetP)) {
      cards.forEach(function(c) {
        var pNum = parseInt(c.page, 10);
        if (!isNaN(pNum) && pNum >= targetP && !draggedCardIds.includes(c.id)) { c.page = String(pNum + 1); }
      });
    }
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  }

  syncProjectToCloud(); saveAndRender();
}

function triggerAutoSaveCard() {
  if (!currentEditingCard) return;
  saveModalCardDataToMemory(); syncCardToCloud(currentEditingCard); saveToLocalStorage(); renderGrid();

  var saveBtn = document.getElementById("saveCardBtn") || document.querySelector("button.save-btn");
  if (saveBtn) {
    saveBtn.className = ""; 
    saveBtn.style.cssText = "background:transparent !important; border:none !important; color:#718096 !important; font-size:13px !important; box-shadow:none !important; cursor:default; pointer-events:none; padding:0; display:block; width:100%; text-align:right;";
    saveBtn.innerText = (currentLang === "en") ? "Saving..." : "自動保存中...";
    setTimeout(function() { saveBtn.innerText = (currentLang === "en") ? "✓ Saved" : "✓ 保存完了"; }, 800);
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
  
  translateModal(); renderProjectDropdown(); renderPageSelectOptions(); renderGrid(); updateUndoRedoButtons();
}

function translateModal() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var editM = document.getElementById("editModal");
  if (!editM) return;

  var labels = editM.querySelectorAll("label, div, span, b, h3");
  labels.forEach(function(l) {
     var t = l.innerText.trim();
     if (t === "タイトル・ファイル名" || t === "Title / Filename") l.innerText = d.cardTitle;
     if (t === "カテゴリ / エリア" || t === "Category") l.innerText = d.category;
     if (t === "ステータス (進行状況)" || t === "Status") l.innerText = d.status;
     if (t === "配置スタイル (重ね/見開き)" || t === "Layout Style") l.innerText = d.layoutStyle;
     if (t === "担当者" || t === "Assignee") l.innerText = d.assignee;
     if (t === "詳細メモ・指示事項" || t === "Memo / Instructions") l.innerText = d.memo;
     if (t === "チャット・コメントスレッド" || t === "Chat / Comments") l.innerText = d.chat;
     if (t === "カードの詳細編集" || t === "Card Details") l.innerText = d.editModalTitle;
  });

  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.innerText = d.deleteCard;
  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) sendBtn.innerText = d.send;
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

function renderPageSelectOptions() {
  var ps = document.getElementById("pageSelect"); if (!ps) return;
  var currentVal = projectState.totalPages || 20;
  ps.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  [16, 20].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P"; if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [24, 28, 32, 36, 40, 48].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planStandard || "(スタンダード)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [52, 60, 64, 100].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planPremium || "(プレミアム)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  
  if (![16,20,24,28,32,36,40,48,52,60,64,100].includes(currentVal)) { var opt = document.createElement("option"); opt.value = currentVal; opt.innerText = currentVal + " P"; opt.selected = true; ps.appendChild(opt); }
  var customOpt = document.createElement("option"); customOpt.value = "__custom__"; customOpt.innerText = d.addCustomPage || "+ カスタムページ数を指定..."; ps.appendChild(customOpt);
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); updateUndoRedoButtons(); }

function renderGrid() {
  renderProjectDropdown(); renderPageSelectOptions(); renderCollaborators();
  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  if (!grid) return;
  grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";
  
  var titleEl = document.getElementById("projectTitle");
  if (titleEl) {
    titleEl.innerText = projectState.title || "新冊子企画";
    titleEl.style.cursor = "pointer";
  }

  var logoEl = document.querySelector(".app-logo, .logo");
  if (logoEl) { logoEl.innerHTML = "<b style='font-size:18px;'>PageLayout</b>"; }

  if (projectState.bgImage) {
    document.body.style.backgroundImage = "url('" + projectState.bgImage + "')";
    document.body.style.backgroundSize = "cover"; document.body.style.backgroundPosition = "center";
  } else { document.body.style.backgroundImage = "none"; }

  var isRight = projectState.binding === "right";
  var honbun = projectState.totalPages - 2;
  var d = i18nDict[currentLang] || i18nDict.ja;
  var pairsData = [];
  
  if (isRight) {
    grid.style.direction = "rtl";
    pairsData.push({ labelL: d.backCover+"(H4)", labelR: d.frontCover+"(H1)", pageL: "H4", pageR: "H1", title: d.coverLabel || "表紙・裏表紙" });
    for (var i = 1; i <= honbun; i += 2) { 
      pairsData.push({ labelL: (i + 1) + " P", labelR: i + " P", pageL: String(i + 1), pageR: String(i), title: i + " - " + (i + 1) + " P" }); 
    }
  } else {
    grid.style.direction = "ltr";
    pairsData.push({ labelL: d.frontCover+"(H1)", labelR: d.backCover+"(H4)", pageL: "H1", pageR: "H4", title: d.coverLabel || "表紙・裏表紙" });
    for (var j = 1; j <= honbun; j += 2) { 
      pairsData.push({ labelL: j + " P", labelR: (j + 1) + " P", pageL: String(j), pageR: String(j + 1), title: j + " - " + (j + 1) + " P" }); 
    }
  }

  pairsData.forEach(function(p) { createPairContainer(grid, p.labelL, p.labelR, p.pageL, p.pageR, p.title); });
  if (wg) { setupDropZone(wg, "枠外"); projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); }); }
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  var container = document.createElement("div"); container.className = "pair-container";
  container.style.direction = "ltr"; 
  var header = document.createElement("div"); header.className = "pair-header"; header.innerText = pairTitle;
  var body = document.createElement("div"); body.className = "pair-body";
  body.appendChild(createPageBox(pageValL, labelL, false)); body.appendChild(createPageBox(pageValR, labelR, false));
  container.appendChild(header); container.appendChild(body); targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText, hasSpread) {
  var box = document.createElement("div"); box.className = "page-box"; box.innerHTML = '<div class="page-label">' + labelText + '</div>';
  setupDropZone(box, pageNum); projectState.cards.filter(function(c) { return c.page === pageNum; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
  return box;
}

function createCardElement(card) {
  var el = document.createElement("div"); el.className = "layout-card"; el.draggable = true; el.id = card.id;
  var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img" alt="サムネイル">') : "";
  var statusColor = getStatusColor(card.status);
  var d = i18nDict[currentLang] || i18nDict.ja;
  var dispStatus = d[card.status] || card.status;
  
  var statusHtml = card.status ? ('<span class="card-badge card-badge-status" style="background-color:' + statusColor + '; color:#fff;">' + dispStatus + '</span>') : "";
  el.innerHTML = imgHtml + '<div class="card-badges-row">' + statusHtml + '</div><div class="card-title">' + card.title + '</div>';
  
  el.addEventListener("dragstart", function(e) { selectedCardIds.clear(); selectedCardIds.add(card.id); e.dataTransfer.setData("text/plain", JSON.stringify(Array.from(selectedCardIds))); });
  el.addEventListener("click", function() { openModal(card); });
  return el;
}

function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);
  element.addEventListener("dragover", function(e) { e.preventDefault(); e.stopPropagation(); });
  element.addEventListener("drop", function(e) {
    e.preventDefault(); e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      var file = e.dataTransfer.files[0]; pushUndo();
      var isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
      var newCardId = "c_" + Date.now();
      var nc = { id: newCardId, title: file.name.replace(/\.[^/.]+$/, ""), page: pageNum, category: isPdf ? "PDF" : "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] };
      
      var existingCards = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum); });
      projectState.cards.push(nc); saveAndRender();

      uploadCompressedImageToSupabase(file, newCardId).then(function(url) {
        nc.thumbnail = url;
        if (existingCards.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
          showConflictModal([newCardId], pageNum, true);
        } else { syncCardToCloud(nc); saveAndRender(); }
      });
      return;
    }

    var rawData = e.dataTransfer.getData("text/plain"); var draggedIds = [];
    try { draggedIds = JSON.parse(rawData); } catch (err) { if (rawData) draggedIds = [rawData]; }
    if (!draggedIds.length) return;
    
    var existingCardsOnTarget = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum) && !draggedIds.includes(c.id); });

    if (existingCardsOnTarget.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
      showConflictModal(draggedIds, pageNum, false);
    } else {
      pushUndo(); var targetP = parseInt(pageNum, 10);
      draggedIds.forEach(function(id, idx) {
        var card = projectState.cards.find(function(c) { return c.id === id; });
        if (card) { if (!isNaN(targetP)) card.page = String(targetP + idx); else card.page = pageNum; syncCardToCloud(card); }
      });
      selectedCardIds.clear(); saveAndRender();
    }
  });
}

function openModal(card) {
  currentEditingCard = card; tempThumbnailBase64 = card.thumbnail || ""; tempChatsList = card.chats ? card.chats.slice() : [];
  tempLinksList = card.links ? card.links.slice() : []; tempFilesList = card.files ? card.files.slice() : [];

  var tEl = document.getElementById("editTitle"); if (tEl) tEl.value = card.title || ""; 
  var cEl = document.getElementById("editCategory"); if (cEl) cEl.value = card.category || "";
  var aEl = document.getElementById("editAssignee"); if (aEl) aEl.value = card.assignee || ""; 
  var mEl = document.getElementById("editMemo"); if (mEl) mEl.value = card.memo || ""; 
  
  if (cEl && cEl.closest(".form-group, div")) cEl.closest(".form-group, div").style.display = "none";
  if (aEl && aEl.closest(".form-group, div")) aEl.closest(".form-group, div").style.display = "none";
  
  if (mEl) {
    var memoBox = mEl.parentElement;
    var previewContainer = document.getElementById("memoImagePreviews");
    if (!previewContainer) {
      previewContainer = document.createElement("div"); previewContainer.id = "memoImagePreviews";
      previewContainer.style.cssText = "display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;";
      memoBox.insertBefore(previewContainer, mEl);
    }
    renderMemoImagePreviews();

    mEl.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "#ebf8ff"; };
    mEl.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = ""; };
    mEl.ondrop = function(e) {
      e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "";
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        Array.from(e.dataTransfer.files).forEach(function(file) {
          if (file.type.startsWith("image/")) {
            uploadCompressedImageToSupabase(file, "file_" + Date.now()).then(function(url) {
              tempFilesList.push(url); card.files = tempFilesList;
              renderMemoImagePreviews(); triggerAutoSaveCard();
            });
          }
        });
      }
    };
  }

  setupLinkAddLogic(card); setupModalImageDropZone(card); setupModalPageNavigation(card);
  var chatUser = document.getElementById("chatUserInput");
  if (chatUser && currentUser) { chatUser.value = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0]; }
  
  populateStatusOptions(card.status || "未設定"); renderChatThread();
  var editM = document.getElementById("editModal"); if (editM) editM.classList.add("active");
  
  document.querySelectorAll("#editModal button").forEach(function(b) {
    if (b.innerText && (b.innerText.includes("保存する") || b.innerText.includes("Save"))) { b.style.display = "none"; }
  });
}

function showLargeImageModal(imageUrl) {
  var viewer = document.getElementById("imageViewerModal");
  if (!viewer) {
    viewer = document.createElement("div"); viewer.id = "imageViewerModal"; viewer.className = "modal-overlay";
    viewer.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:10000; display:flex; align-items:center; justify-content:center; cursor:zoom-out;";
    viewer.innerHTML = '<div style="position:relative; max-width:90%; max-height:90%;"><img id="largeImageElement" style="max-width:100%; max-height:85vh; object-fit:contain; border-radius:6px; box-shadow:0 4px 20px rgba(0,0,0,0.5);"><span class="close-btn" style="position:absolute; top:-30px; right:-10px; color:#fff; font-size:30px; cursor:pointer;">&times;</span></div>';
    document.body.appendChild(viewer);
  }
  document.getElementById("largeImageElement").src = imageUrl;
  viewer.style.display = "flex"; viewer.classList.add("active");
}

function renderMemoImagePreviews() {
  var container = document.getElementById("memoImagePreviews"); if (!container) return;
  container.innerHTML = "";
  tempFilesList.forEach(function(url, idx) {
    if(!url) return;
    var wrapper = document.createElement("div");
    wrapper.style.cssText = "position:relative; display:inline-block; cursor:pointer;";
    var img = document.createElement("img");
    img.src = url; img.style.cssText = "width:60px; height:60px; object-fit:cover; border-radius:4px; border:1px solid #cbd5e0; transition:transform 0.1s;";
    img.title = "クリックして拡大"; img.onclick = function(e) { e.stopPropagation(); showLargeImageModal(url); };
    
    var delBtn = document.createElement("span"); delBtn.innerText = "×";
    delBtn.style.cssText = "position:absolute; top:-6px; right:-6px; background:#e74c3c; color:#fff; border-radius:50%; width:16px; height:16px; font-size:10px; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:2;";
    delBtn.onclick = function(e) {
      e.stopPropagation(); tempFilesList.splice(idx, 1);
      if(currentEditingCard) currentEditingCard.files = tempFilesList;
      renderMemoImagePreviews(); triggerAutoSaveCard();
    };
    wrapper.appendChild(img); wrapper.appendChild(delBtn); container.appendChild(wrapper);
  });
}

function setupLinkAddLogic(card) {
  var inputs = Array.from(document.querySelectorAll("#editModal input"));
  var linkNameInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("リンク名"); });
  var linkUrlInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("URL"); });
  var addBtn = Array.from(document.querySelectorAll("#editModal button, #editModal .btn")).find(function(b) { return b.innerText && (b.innerText.includes("追加") || b.innerText.includes("Add")); });

  var listContainer = document.getElementById("linksListContainer");
  if (!listContainer && linkUrlInput) {
    listContainer = document.createElement("div"); listContainer.id = "linksListContainer";
    listContainer.style.cssText = "margin-top:8px; display:flex; flex-direction:column; gap:4px;";
    linkUrlInput.closest(".form-group, div").appendChild(listContainer);
  }

  var renderLinks = function() {
    if (!listContainer) return;
    listContainer.innerHTML = "";
    tempLinksList.forEach(function(l, idx) {
      var item = document.createElement("div");
      item.style.cssText = "display:flex; align-items:center; justify-content:space-between; background:#edf2f7; padding:4px 8px; border-radius:4px; font-size:12px;";
      item.innerHTML = '<a href="' + l.url + '" target="_blank" style="color:#3182ce; text-decoration:underline;">🔗 ' + (l.title || l.url) + '</a><span style="color:#e74c3c; cursor:pointer; font-weight:bold; margin-left:8px;">×</span>';
      item.querySelector("span").onclick = function() { tempLinksList.splice(idx, 1); card.links = tempLinksList; renderLinks(); triggerAutoSaveCard(); };
      listContainer.appendChild(item);
    });
  };

  if (addBtn) {
    addBtn.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var title = linkNameInput ? linkNameInput.value.trim() : ""; var url = linkUrlInput ? linkUrlInput.value.trim() : "";
      if (!url) return; if (!url.startsWith("http")) url = "https://" + url;
      tempLinksList.push({ title: title || url, url: url }); card.links = tempLinksList;
      if (linkNameInput) linkNameInput.value = ""; if (linkUrlInput) linkUrlInput.value = "";
      renderLinks(); triggerAutoSaveCard();
    };
  }
  renderLinks();
}

function renderModalPreviewImage(card) {
  var previewContainer = document.getElementById("thumbPreviewContainer"); if (!previewContainer) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (card && card.thumbnail) { previewContainer.innerHTML = '<img src="' + card.thumbnail + '" style="width:100%; height:100%; object-fit:contain; border-radius:4px; cursor:pointer;" alt="プレビュー" title="クリックして拡大">'; } 
  else { previewContainer.innerHTML = '<span class="thumb-placeholder">' + (d.dropPlaceholder || "画像・PDFをドラッグ＆ドロップ") + '</span>'; }
}

function setupModalImageDropZone(card) {
  var dropzone = document.getElementById("thumbDropzone"); var fileInput = document.getElementById("thumbFileInput");
  if (!dropzone) return;
  renderModalPreviewImage(card);
  dropzone.onclick = function(e) { 
    if(e.target.id === 'removeThumbBtn') return; 
    if(card && card.thumbnail && e.target.tagName === 'IMG') { showLargeImageModal(card.thumbnail); return; }
    if (fileInput) fileInput.click(); 
  };
  if (fileInput) { fileInput.onchange = function(e) { if (e.target.files && e.target.files.length > 0) handleModalFileUpload(e.target.files[0], card); }; }
  dropzone.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "#ebf8ff"; };
  dropzone.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; };
  dropzone.ondrop = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; if (e.dataTransfer.files && e.dataTransfer.files.length > 0) handleModalFileUpload(e.dataTransfer.files[0], card); };
}

function handleModalFileUpload(file, card) {
  uploadCompressedImageToSupabase(file, card.id).then(function(base64Url) { card.thumbnail = base64Url; setupModalImageDropZone(card); triggerAutoSaveCard(); });
}

function getPageSortValue(pageStr) {
  if (!pageStr) return 9999;
  var p = String(pageStr).toUpperCase();
  if (p === "H1" || p === "表紙") return -2; if (p === "H2" || p === "表紙裏") return -1;
  if (p === "H3" || p === "裏表紙裏") return 9997; if (p === "H4" || p === "裏表紙") return 9998;
  if (p === "枠外") return 10000; if (p === "中止") return 10001;
  var num = parseInt(p, 10); return isNaN(num) ? 9999 : num;
}

function setupModalPageNavigation(currentCard) {
  var prevBtn = document.getElementById("prevPageBtn") || document.querySelector(".left-arrow"); 
  var nextBtn = document.getElementById("nextPageBtn") || document.querySelector(".right-arrow");
  var allCards = projectState.cards || [];
  var sortedCards = allCards.slice().sort(function(a, b) { return getPageSortValue(a.page) - getPageSortValue(b.page); });
  var currentIndex = sortedCards.findIndex(function(c) { return c.id === currentCard.id; });
  if (currentIndex === -1) return;
  var len = sortedCards.length; var isRightBinding = projectState.binding === "right";

  if (prevBtn) {
    var newPrev = prevBtn.cloneNode(true); prevBtn.parentNode.replaceChild(newPrev, prevBtn);
    newPrev.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var nextIndex = isRightBinding ? (currentIndex + 1) % len : (currentIndex - 1 + len) % len;
      saveModalCardDataToMemory(); openModal(sortedCards[nextIndex]);
    };
  }
  if (nextBtn) {
    var newNext = nextBtn.cloneNode(true); nextBtn.parentNode.replaceChild(newNext, nextBtn);
    newNext.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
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
  } else {
    var d = i18nDict[currentLang] || i18nDict.ja;
    b.innerHTML = '<span style="font-size:11px;color:#a0aec0;text-align:center;">' + (d.statusUnset==="Unset" ? "No comments" : "コメントなし") + '</span>'; 
  }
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
  targetCard.chats = tempChatsList; targetCard.links = tempLinksList; targetCard.files = tempFilesList;
}

function closeModal() { var editM = document.getElementById("editModal"); if (editM) editM.classList.remove("active"); currentEditingCard = null; }
function deleteModalCard() {
  if (!currentEditingCard) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (confirm(d.confirmDeleteCard || "このカードを削除しますか？")) { deleteCardFromCloud(currentEditingCard.id); projectState.cards = projectState.cards.filter(function(c) { return c.id !== currentEditingCard.id; }); closeModal(); saveAndRender(); }
}

// 🌟 Supabase Edge Functions (send-email) 呼び出し用共通関数
function invokeSendEmailFunction(payload) {
  var client = getSupabaseClient();
  if (!client) {
    console.warn("Supabase client is not initialized.");
    return Promise.resolve({ success: false, error: "Supabase Client 未初期化" });
  }
  return client.functions.invoke('send-email', {
    body: payload
  }).then(function(res) {
    if (res.error) {
      console.error("Edge Function Invoke Error:", res.error);
      return { success: false, error: res.error.message || res.error };
    }
    return res.data || { success: true };
  }).catch(function(err) {
    console.error("Edge Function Call Exception:", err);
    return { success: false, error: err.message || err };
  });
}  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:",
    leftBinding: "Left-to-Right (Catalogs, Pamphlets)", 
    rightBinding: "Right-to-Left (Vertical, Books, Reports)",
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
    save: "Saving...", cancel: "Cancel", sendInvite: "Send Invite",
    frontCover: "Front Cover", backCover: "Back Cover", spreadLabel: "", youOwner: "You (Owner)",
    statusUnset: "Unset", statusRough: "Rough", status1st: "1st Check",
    status2nd: "Revising", statusCheck: "Done", statusDone: "Approved",
    sortModalTitle: "Sort Pages", sortModalDesc: "Drag and drop to reorder pages (including empty pages).",
    sortSaveBtn: "Save Order", emptyPageTitle: "(Empty Page)",
    menuExport: "Export ▾", menuTools: "Tools ▾",
    addNewProj: "+ New Project...", planStandard: "(Standard)",
    planPremium: "(Premium)", addCustomPage: "+ Custom Pages...",
    addCardPrompt: "Enter Card Name:", addCardDefault: "New Card",
    newProjectPrompt: "Enter New Project Name:", newProjectDefault: "New Project",
    renameProjectPrompt: "Change Project Title:", confirmDeleteCard: "Delete this card?",
    conflictTitle: "Conflict Resolution",
    conflictMsg: "There is already a card on this page.",
    shiftOpt: "Shift remaining pages", swapOpt: "Swap card locations",
    stackOpt: "Stack together"
  }
};

var currentLang = "ja";

var defaultCustomStatuses = [
  { name: "未設定", color: "#a0aec0" }, { name: "ラフ", color: "#f1c40f" },
  { name: "初校", color: "#3498db" }, { name: "再校", color: "#e74c3c" },
  { name: "責了", color: "#2ecc71" }, { name: "校了", color: "#9b59b6" }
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
var tempSortItemsList = []; var draggedSortIndex = null;

document.addEventListener("DOMContentLoaded", function() {
  loadFromLocalStorage();
  
  document.querySelectorAll(".dropdown-menu").forEach(function(m) { m.remove(); });
  document.querySelectorAll("span, i, a, div").forEach(function(e) {
    if (e.innerText && e.innerText.trim() === "✏️") e.remove();
  });

  initEvents(); 
  initModalBackdropEvents();
  updateUndoRedoButtons(); 

  var client = getSupabaseClient();
  if (client) {
    client.auth.onAuthStateChange(function(event, session) {
      if (session && session.user) {
        currentUser = session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
      } else if (event === 'SIGNED_OUT' || (!session && !window.location.hash.includes('access_token'))) {
        showLoginModal(); saveAndRender();
      }
    });
    client.auth.getSession().then(function(res) {
      if (res.data && res.data.session) {
        currentUser = res.data.session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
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
  document.addEventListener("click", function(e) {
    if (e.target.classList.contains("modal-backdrop") || e.target.classList.contains("modal-overlay") || e.target.id === "inviteModal" || e.target.id === "sortModal" || e.target.id === "editModal" || e.target.id === "imageViewerModal" || e.target.id === "conflictModal") {
      e.target.classList.remove("active"); e.target.style.display = "none";
      if(e.target.id === "editModal") currentEditingCard = null;
    }
    if (e.target.closest(".close-btn") || e.target.closest(".modal-close") || e.target.innerText === "×" || e.target.innerText === "✖") {
      var modal = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (modal) { modal.classList.remove("active"); modal.style.display = "none"; if(modal.id === "editModal") currentEditingCard = null; }
    }
    if (e.target.innerText && e.target.innerText.includes("キャンセル")) {
      var m = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (m) { m.classList.remove("active"); m.style.display = "none"; }
    }
  });
}

function showLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.add("active"); lm.style.display = "flex"; } }
function hideLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.remove("active"); lm.style.display = "none"; } }

function initAuthEvents() { /* 認証初期化 */ }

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
      if (p.collaborators) {
        try { projectState.collaborators = typeof p.collaborators === 'string' ? JSON.parse(p.collaborators) : p.collaborators; } catch(e){}
      }
      if (p.custom_statuses) {
        try { projectState.customStatuses = typeof p.custom_statuses === 'string' ? JSON.parse(p.custom_statuses) : p.custom_statuses; } catch(e){}
      }
    }
    return client.from('cards').select('*').eq('project_id', projectState.id).then(function(cRes) {
      if (cRes.data && cRes.data.length > 0) {
        var localCards = projectState.cards || [];
        projectState.cards = cRes.data.map(function(c) {
          var existing = localCards.find(function(lc) { return lc.id === c.id; }) || {};
          
          var parsedFiles = c.files || [];
          var parsedLinks = c.links || [];
          var parsedChats = c.chats || [];
          if (typeof c.files === 'string') try { parsedFiles = JSON.parse(c.files); } catch(e){}
          if (typeof c.links === 'string') try { parsedLinks = JSON.parse(c.links); } catch(e){}
          if (typeof c.chats === 'string') try { parsedChats = JSON.parse(c.chats); } catch(e){}

          return {
            id: c.id, title: c.title || existing.title || "無題", page: c.page || existing.page || "枠外", 
            category: c.category || existing.category || "未設定", status: c.status || existing.status || "未設定",
            layoutType: c.layout_type || existing.layoutType || "normal", assignee: c.assignee || existing.assignee || "", 
            memo: c.memo || existing.memo || "", thumbnail: c.thumbnail_url || existing.thumbnail || "",
            files: parsedFiles, links: parsedLinks, chats: parsedChats
          };
        });
      }
    });
  }).catch(function(err){ console.warn("Cloud Fetch Warn:", err); });
}

function subscribeToCloudChanges() {
  var client = getSupabaseClient(); if (!client) return;
  client.removeAllChannels();
  client.channel('realtime_all_' + projectState.id).on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() { 
    fetchProjectAndCardsFromCloud().then(function() { 
      saveAndRender(); 
      if(currentEditingCard) {
        var updatedCard = projectState.cards.find(function(c) { return c.id === currentEditingCard.id; });
        if(updatedCard) {
          tempFilesList = updatedCard.files || [];
          tempLinksList = updatedCard.links || [];
          renderMemoImagePreviews();
        }
      }
    }); 
  }).subscribe();
}

function syncAllCardsToCloudWithDetails() {
  var client = getSupabaseClient(); if (!client) return Promise.resolve({ success: false });
  var uId = currentUser ? currentUser.id : "43845eac-f74e-a47b-a56c-e2c6547a8b37";

  return client.from('projects').upsert({ 
    id: projectState.id, user_id: uId, title: projectState.title, total_pages: projectState.totalPages, 
    binding: projectState.binding, bg_image: projectState.bgImage,
    collaborators: projectState.collaborators || [],
    custom_statuses: projectState.customStatuses || defaultCustomStatuses
  }).then(function(pRes) {
    if (pRes.error) console.warn("Project Sync Error:", pRes.error.message);
    if (!projectState.cards || projectState.cards.length === 0) return { success: true };
    var cardRecords = projectState.cards.map(function(c) { 
      return { 
        id: c.id, project_id: projectState.id, title: c.title || "無題", 
        page: String(c.page || "枠外"), status: c.status || "未設定",
        memo: c.memo || "", thumbnail_url: c.thumbnail || "",
        files: c.files || [],
        links: c.links || [],
        chats: c.chats || []
      }; 
    });
    return client.from('cards').upsert(cardRecords).then(function(cRes) {
      if (cRes.error) console.warn("Cards Sync Error:", cRes.error.message);
      return { success: true }; 
    }).catch(function(err){ console.warn("Cards Sync Exception:", err); });
  }).catch(function(err){ console.warn("Projects Sync Exception:", err); });
}

function syncProjectToCloud() { syncAllCardsToCloudWithDetails(); }
function syncCardToCloud(c) { syncAllCardsToCloudWithDetails(); }
function deleteCardFromCloud(id) { var client = getSupabaseClient(); if (client) client.from('cards').delete().eq('id', id).catch(function(){}); }

function processFileToFastThumbnail(file, maxPx, quality, cb) {
  if (!file) return cb("");
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var cv = document.createElement("canvas"); 
      var w = img.width, h = img.height;
      if (w > maxPx || h > maxPx) {
        if (w > h) { h = Math.round(h * maxPx / w); w = maxPx; }
        else { w = Math.round(w * maxPx / h); h = maxPx; }
      }
      cv.width = w; cv.height = h;
      var ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      cb(cv.toDataURL("image/jpeg", quality));
    };
    img.onerror = function() { cb(""); };
    img.src = e.target.result;
  };
  reader.onerror = function() { cb(""); };
  reader.readAsDataURL(file);
}

function uploadCompressedImageToSupabase(file, cardId) {
  return new Promise(function(resolve) { processFileToFastThumbnail(file, 800, 0.65, function(base64) { resolve(base64); }); });
}

function getStatusList() { return projectState.customStatuses || defaultCustomStatuses; }

function getStatusColor(statusName) {
  var list = getStatusList();
  var found = list.find(function(s) { return (typeof s === 'object') ? (s.name === statusName) : (s === statusName); });
  if (found && typeof found === 'object' && found.color) return found.color;
  return "#718096";
}

function populateStatusOptions(selVal) {
  var s = document.getElementById("editStatus"); if (!s) return;
  s.innerHTML = "";
  var list = getStatusList();
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  list.forEach(function(stObj) {
    var name = typeof stObj === 'object' ? stObj.name : stObj;
    var o = document.createElement("option"); o.value = name; o.innerText = d[name] || name;
    if (name === selVal) o.selected = true; s.appendChild(o);
  });

  var addOpt = document.createElement("option");
  addOpt.value = "__add_new_status__";
  addOpt.innerText = "+ 新規ステータス追加...";
  s.appendChild(addOpt);

  var currentColor = getStatusColor(selVal);
  s.style.backgroundColor = (selVal === "未設定") ? "#fff" : currentColor;
  s.style.color = (selVal === "未設定") ? "#2d3748" : "#fff";
  s.style.fontWeight = "bold";

  var existingPalette = document.getElementById("miniColorPalette");
  if(existingPalette) existingPalette.remove();

  var palette = document.createElement("div");
  palette.id = "miniColorPalette";
  palette.style.cssText = "display:flex; flex-wrap:wrap; width:220px; gap:6px; margin-top:8px;";
  
  var colors = ["#2ecc71", "#f1c40f", "#f39c12", "#ff6b81", "#a29bfe", "#54a0ff", "#48dbfb", "#8dc63f", "#e056fd", "#7f8c8d"];

  colors.forEach(function(c) {
    var dot = document.createElement("div");
    dot.style.cssText = "width:32px; height:24px; border-radius:4px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:bold; background-color:" + c + "; transition:transform 0.1s;";
    
    if (c === currentColor && selVal !== "未設定") {
      dot.innerHTML = "✓";
      dot.style.boxShadow = "0 0 0 2px #fff, 0 0 0 2px " + c;
    }
    
    dot.onclick = function(e) {
      e.stopPropagation();
      if(selVal === "未設定") return;
      
      var stList = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
      var st = stList.find(function(x) { return x.name === selVal; });
      if(st) { st.color = c; } 
      else { stList.push({ name: selVal, color: c }); }
      
      projectState.customStatuses = stList;
      syncProjectToCloud();
      populateStatusOptions(selVal); 
      saveAndRender(); 
      triggerAutoSaveCard();
    };
    dot.onmouseover = function() { dot.style.transform = "scale(1.1)"; };
    dot.onmouseout = function() { dot.style.transform = "scale(1)"; };
    palette.appendChild(dot);
  });
  
  s.parentNode.appendChild(palette);
}

function pushUndo() { undoStack.push(JSON.stringify(projectState)); redoStack = []; updateUndoRedoButtons(); }
function performUndo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(undoStack.pop());
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}
function performRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(redoStack.pop()));
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}

function updateUndoRedoButtons() {
  var allBtns = Array.from(document.querySelectorAll("button, .btn, span, a, div"));
  var uBtn = document.getElementById("undoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("戻る"); });
  var rBtn = document.getElementById("redoBtn") || allBtns.find(function(b) { return b.innerText && b.innerText.includes("進む"); });
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (uBtn) {
    uBtn.id = "undoBtn"; uBtn.innerText = d.undo + " (" + undoStack.length + ")"; uBtn.onclick = performUndo;
    if (undoStack.length > 0) { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold; margin-right:8px;"; } 
    else { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default; margin-right:8px;"; }
  }
  if (rBtn) {
    rBtn.id = "redoBtn"; rBtn.innerText = d.redo + " (" + redoStack.length + ")"; rBtn.onclick = performRedo;
    if (redoStack.length > 0) { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold;"; } 
    else { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default;"; }
  }
}

function exportToPdf() { window.print(); }
function exportToJpg() {
  var grid = document.getElementById("daiwariGrid") || document.body;
  if (window.html2canvas) {
    html2canvas(grid).then(function(canvas) {
      var link = document.createElement('a');
      link.download = (projectState.title || 'PageLayout') + '.jpg';
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
    });
  } else { window.print(); }
}

function toggleDropdownPopover(targetBtn, menuType) {
  var existing = document.getElementById("activeDropdownPopover");
  if (existing) {
    var same = existing.dataset.type === menuType;
    existing.remove();
    if (same) return;
  }

  var rect = targetBtn.getBoundingClientRect();
  var menu = document.createElement("div");
  menu.id = "activeDropdownPopover";
  menu.dataset.type = menuType;
  menu.style.cssText = "position:fixed; top:" + (rect.bottom + 4) + "px; left:" + rect.left + "px; background:#fff; border:1px solid #cbd5e0; border-radius:8px; box-shadow:0 10px 25px rgba(0,0,0,0.15); z-index:10000; display:flex; flex-direction:column; min-width:160px; overflow:hidden; padding:4px 0;";

  var d = i18nDict[currentLang] || i18nDict.ja;
  var items = [
    { label: "📄 " + d.exportPdf, action: exportToPdf },
    { label: "🖼️ " + d.exportJpg, action: exportToJpg },
    { label: "💾 " + d.exportJson, action: exportProjectJson },
    { label: "📂 " + d.importJson, action: importProjectJson }
  ];

  items.forEach(function(it) {
    var row = document.createElement("div");
    row.style.cssText = "padding:10px 16px; font-size:13px; color:#2d3748; cursor:pointer; transition:background 0.1s;";
    row.innerText = it.label;
    row.onmouseover = function() { row.style.background = "#ebf8ff"; };
    row.onmouseout = function() { row.style.background = "#fff"; };
    row.onclick = function(e) {
      e.stopPropagation();
      menu.remove();
      it.action();
    };
    menu.appendChild(row);
  });

  document.body.appendChild(menu);
}

function exportProjectJson() {
  var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectState, null, 2));
  var downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", (projectState.title || "pagelayout") + ".json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function importProjectJson() {
  var fileInput = document.createElement("input");
  fileInput.type = "file"; fileInput.accept = ".json";
  fileInput.onchange = function(e) {
    if (e.target.files && e.target.files[0]) {
      var reader = new FileReader();
      reader.onload = function(evt) {
        try {
          var imported = JSON.parse(evt.target.result);
          if (imported && imported.id) {
            pushUndo();
            projectState = imported;
            syncProjectToCloud();
            saveAndRender();
            alert("JSONファイルからプロジェクトを復元しました！");
          }
        } catch(err) { alert("JSONファイルの読み込みに失敗しました。"); }
      };
      reader.readAsText(e.target.files[0]);
    }
  };
  fileInput.click();
}

function renameCurrentProject() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var newTitle = prompt(d.renameProjectPrompt || "プロジェクト名を変更:", projectState.title || "新冊子企画");
  if (newTitle && newTitle.trim()) {
    pushUndo();
    projectState.title = newTitle.trim();
    syncProjectToCloud();
    saveAndRender();
  }
}

// 🌟 メンバー招待送信 & 共同編集メンバー自動追加
function sendInviteEmail(email, message) {
  if (!email || !email.includes("@")) return alert("有効なメールアドレスを入力してください。");

  var projSelectEl = document.querySelector('#projectSelect option:checked');
  var currentProjectName = (projSelectEl ? projSelectEl.text : null) || projectState.title || 'new test';

  var im = document.getElementById("inviteModal");
  if (im) { im.style.display = "none"; im.classList.remove("active"); }

  invokeSendEmailFunction({
    to_email: email,
    type: 'invite',
    project_name: currentProjectName,
    html: message ? ("<p>" + message + "</p>") : undefined
  }).then(function(res) {
    if (res && res.error) {
      console.error('招待メール送信エラー:', res.error);
      alert('招待メール送信エラー: ' + (res.error.message || res.error));
    } else {
      alert('招待メールを送信しました！');

      pushUndo();
      if (!projectState.collaborators) {
        projectState.collaborators = [];
      }
      var existingIndex = projectState.collaborators.findIndex(function(c) { return c.email === email; });
      if (existingIndex === -1) {
        var defaultName = email.split('@')[0];
        projectState.collaborators.push({
          email: email,
          name: defaultName
        });
        syncProjectToCloud();
        saveAndRender();
      }
    }
  });
}

// 🌟 共同編集メンバー一覧の表示・名前変更・削除機能
function renderCollaborators() {
  var memberListContainer = document.getElementById("memberList");
  if (!memberListContainer) return;
  memberListContainer.innerHTML = "";

  var collabs = projectState.collaborators || [];
  if (collabs.length === 0) {
    collabs = [{ email: "owner@co.com", name: "あなた (作成者)" }];
    projectState.collaborators = collabs;
  }

  collabs.forEach(function(member, index) {
    var tag = document.createElement("div");
    tag.className = "member-tag";
    tag.style.cssText = "background:#e6f7ff; color:#0079bf; font-weight:bold; font-size:12px; padding:4px 10px; border-radius:12px; border:1px solid #bae7ff; display:inline-flex; align-items:center; gap:6px; cursor:pointer; margin-right:6px; margin-bottom:6px;";
    
    var nameSpan = document.createElement("span");
    nameSpan.innerText = "👤 " + (member.name || member.email);
    nameSpan.title = "クリックして名前を変更";
    nameSpan.onclick = function() {
      var newName = prompt("メンバーの名前を変更:", member.name || member.email);
      if (newName && newName.trim() !== "") {
        pushUndo();
        member.name = newName.trim();
        syncProjectToCloud();
        saveAndRender();
      }
    };

    var removeBtn = document.createElement("button");
    removeBtn.className = "remove-member-btn";
    removeBtn.innerText = "×";
    removeBtn.title = "メンバーを削除";
    removeBtn.style.cssText = "color:#ff4757; border:none; background:none; font-weight:bold; cursor:pointer; font-size:12px; margin-left:4px;";
    removeBtn.onclick = function(e) {
      e.stopPropagation();
      if (confirm("「" + (member.name || member.email) + "」を共同編集メンバーから削除しますか？")) {
        pushUndo();
        projectState.collaborators.splice(index, 1);
        syncProjectToCloud();
        saveAndRender();
      }
    };

    tag.appendChild(nameSpan);
    tag.appendChild(removeBtn);
    memberListContainer.appendChild(tag);
  });
}

function initEvents() {
  var langSel = document.getElementById("langSelect");
  if (langSel) langSel.addEventListener("change", function(e) { applyLanguage(e.target.value); });

  var ps = document.getElementById("projectSelect");
  if (ps) {
    ps.addEventListener("change", function(e) {
      if (e.target.value === "__add_new_project__") {
        var d = i18nDict[currentLang] || i18nDict.ja;
        var pTitle = prompt(d.newProjectPrompt || "新プロジェクト名を入力してください:", d.newProjectDefault || "新冊子企画");
        if (pTitle && pTitle.trim() !== "") {
          var newProj = { id: "proj_" + Date.now(), title: pTitle.trim(), totalPages: 20, binding: "right", bgImage: "", collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: defaultCustomStatuses.slice(), cards: [] };
          allProjectsStore.projects.push(newProj); allProjectsStore.currentProjectId = newProj.id; projectState = newProj; syncProjectToCloud(); saveAndRender();
        } else { ps.value = allProjectsStore.currentProjectId; }
      } else {
        allProjectsStore.currentProjectId = e.target.value; projectState = allProjectsStore.projects.find(function(p) { return p.id === e.target.value; }) || allProjectsStore.projects[0];
        fetchProjectAndCardsFromCloud(); saveAndRender();
      }
    });
  }

  var bindSel = document.getElementById("bindingSelect");
  if (bindSel) {
    var d = i18nDict[currentLang] || i18nDict.ja;
    if(bindSel.options && bindSel.options.length >= 2) {
      bindSel.options[0].text = d.rightBinding;
      bindSel.options[1].text = d.leftBinding;
    }
    bindSel.addEventListener("change", function(e) { pushUndo(); projectState.binding = e.target.value; syncProjectToCloud(); saveAndRender(); });
  }

  var pageSel = document.getElementById("pageSelect");
  if (pageSel) pageSel.addEventListener("change", function(e) {
    if (e.target.value === "__custom__") {
      var val = parseInt(prompt("総ページ数を入力してください (例: 120)", projectState.totalPages), 10);
      if (!isNaN(val) && val > 0) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); } else { e.target.value = projectState.totalPages; }
    } else {
      var val = parseInt(e.target.value, 10);
      if (!isNaN(val)) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); }
    }
  });

  document.addEventListener("click", function(e) {
    var target = e.target;
    var elem = target.closest("button, .btn, div, span, a");
    var txt = elem ? (elem.innerText || "").trim() : "";
    var elemId = elem ? elem.id : "";

    if (target.id === "projectTitle" || target.classList.contains("edit-project-title")) {
      renameCurrentProject();
      return;
    }

    if (txt.includes("順序変更") || elemId === "openSortModalBtn" || elemId === "sortModalBtn") {
      e.preventDefault(); e.stopPropagation();
      createAndShowSortModal();
      return;
    }

    if (txt.includes("書き出し") || txt.includes("保存 ▾") || txt.includes("Export")) {
      e.preventDefault(); e.stopPropagation();
      toggleDropdownPopover(elem, "export");
      return;
    }

    if (elemId === "sendInviteSubmitBtn" || txt.includes("招待メール送信") || txt.includes("Send Invite")) {
      e.preventDefault(); e.stopPropagation();
      var im = document.getElementById("inviteModal");
      if (im) {
        var emailInput = im.querySelector("input[type='email']") || im.querySelector("#inviteEmailInput");
        var msgInput = im.querySelector("textarea") || im.querySelector("#inviteMsgInput");
        sendInviteEmail(emailInput ? emailInput.value : "", msgInput ? msgInput.value : "");
      }
      return;
    }

    if (!target.closest("#activeDropdownPopover")) {
      var pop = document.getElementById("activeDropdownPopover");
      if(pop) pop.remove();
    }
  });

  document.addEventListener("click", function(e) {
    if(e.target.innerText && (e.target.innerText.includes("メンバー招待") || e.target.innerText.includes("Invite"))) {
      var im = document.getElementById("inviteModal");
      if (!im) {
        im = document.createElement("div"); im.id = "inviteModal"; im.className = "modal-overlay";
        im.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
        im.innerHTML = '<div style="background:#fff;padding:24px;border-radius:8px;width:350px;">' +
          '<div style="display:flex;justify-content:space-between;margin-bottom:16px;"><b>✉️ 共同編集メンバー招待</b><span class="close-btn" style="cursor:pointer;font-size:20px;">✖</span></div>' +
          '<input type="email" id="inviteEmailInput" placeholder="メールアドレス" style="width:100%;padding:8px;margin-bottom:12px;box-sizing:border-box;">' +
          '<textarea id="inviteMsgInput" placeholder="台割の共同編集をお願いします！" style="width:100%;height:60px;padding:8px;margin-bottom:12px;box-sizing:border-box;border:1px solid #ccc;border-radius:4px;"></textarea>' +
          '<button id="sendInviteSubmitBtn" style="width:100%;padding:10px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;">招待メール送信</button>' +
        '</div>';
        document.body.appendChild(im);
      }
      im.classList.add("active"); im.style.display = "flex";
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
    }
    if(e.target.innerText && (e.target.innerText.includes("背景変更") || e.target.innerText.includes("Change BG"))) {
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
      var fileInput = document.createElement("input");
      fileInput.type = "file"; fileInput.accept = "image/*";
      fileInput.onchange = function(evt) {
        if(evt.target.files && evt.target.files.length > 0) {
          uploadCompressedImageToSupabase(evt.target.files[0], "bg_" + Date.now()).then(function(url) { projectState.bgImage = url; syncProjectToCloud(); saveAndRender(); });
        }
      };
      fileInput.click();
    }
  });

  var addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", function() {
      var d = i18nDict[currentLang] || i18nDict.ja;
      var t = prompt(d.addCardPrompt || "カード名を入力してください:", d.addCardDefault || "新規カード");
      if (t) { pushUndo(); var nc = { id: "c_" + Date.now(), title: t, page: "枠外", category: "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] }; projectState.cards.push(nc); syncCardToCloud(nc); saveAndRender(); }
    });
  }

  var editSt = document.getElementById("editStatus");
  if (editSt) {
    editSt.addEventListener("change", function(e) { 
      if (e.target.value === "__add_new_status__") {
        var newName = prompt("新しいステータス名を入力してください:");
        if (newName && newName.trim()) {
           var list = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
           list.push({ name: newName.trim(), color: "#3498db" });
           projectState.customStatuses = list; 
           syncProjectToCloud(); 
           populateStatusOptions(newName.trim());
           if(currentEditingCard) { currentEditingCard.status = newName.trim(); triggerAutoSaveCard(); }
        } else { populateStatusOptions(currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定"); }
      } else {
        triggerAutoSaveCard(); 
        populateStatusOptions(e.target.value); 
      }
    });
  }

  ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener("input", triggerAutoSaveCard); el.addEventListener("change", triggerAutoSaveCard); }
  });

  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) {
    sendBtn.addEventListener("click", function() {
      if (!currentEditingCard) return;
      var u = document.getElementById("chatUserInput").value.trim() || "担当者";
      var m = document.getElementById("chatMsgInput").value.trim();
      if (!m) return;
      var d = new Date(); var timeStr = (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + String(d.getMinutes()).padStart(2, '0');
      
      tempChatsList.push({ user: u, msg: m, time: timeStr });
      document.getElementById("chatMsgInput").value = ""; 
      renderChatThread(); triggerAutoSaveCard();

      invokeSendEmailFunction({
        type: 'update',
        project_name: projectState.title || "新冊子企画",
        title: currentEditingCard.title || "無題",
        recipient: currentUser ? currentUser.email : undefined,
        html: "<p><strong>" + u + "</strong> さんよりコメントが追加されました:</p><blockquote style=\"background:#f4f5f7;padding:8px 12px;border-left:4px solid #0066cc;\">" + m + "</blockquote>"
      });
    });
  }

  var mClose = document.getElementById("modalCloseBtn");
  if (mClose) mClose.addEventListener("click", closeModal);
  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.addEventListener("click", deleteModalCard);
}

function getAllProjectPageSlots() {
  var pages = [];
  pages.push("H1");
  var honbun = projectState.totalPages - 2;
  for (var i = 1; i <= honbun; i++) {
    pages.push(String(i));
  }
  pages.push("H4");
  return pages;
}

function createAndShowSortModal() {
  var sm = document.getElementById("sortModal");
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (!sm) {
    sm = document.createElement("div"); sm.id = "sortModal"; sm.className = "modal-overlay";
    document.body.appendChild(sm);
  }

  sm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
  
  sm.innerHTML = 
    '<div style="background:#fff;padding:24px;border-radius:8px;width:420px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
        '<h3 id="sortTitle" style="margin:0;font-size:16px;">' + d.sortModalTitle + '</h3>' +
        '<button class="close-btn" style="border:none;background:none;font-size:24px;cursor:pointer;color:#a0aec0;">&times;</button>' +
      '</div>' +
      '<p id="sortDesc" style="font-size:12px;color:#718096;margin-top:0;">' + d.sortModalDesc + '</p>' +
      '<div id="sortItemsContainer" style="flex:1;overflow-y:auto;border:1px solid #e2e8f0;border-radius:6px;padding:8px;background:#f7fafc;display:flex;flex-direction:column;"></div>' +
      '<div style="margin-top:16px;text-align:right;">' +
        '<button id="saveSortBtn" style="padding:10px 20px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;">' + d.sortSaveBtn + '</button>' +
      '</div>' +
    '</div>';

  sm.querySelector(".close-btn").onclick = function() { sm.style.display = "none"; sm.classList.remove("active"); };
  sm.querySelector("#saveSortBtn").onclick = function() { saveSortedOrder(); sm.style.display = "none"; sm.classList.remove("active"); };

  sm.style.display = "flex";
  sm.classList.add("active");
  renderSortItems();
}

function renderSortItems() {
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  
  var slots = getAllProjectPageSlots();
  var itemsList = [];

  slots.forEach(function(pageVal) {
    var cardsOnPage = (projectState.cards || []).filter(function(c) { return String(c.page) === pageVal; });
    if (cardsOnPage.length > 0) {
      cardsOnPage.forEach(function(c) { itemsList.push({ pageVal: pageVal, card: c, isBlank: false }); });
    } else {
      itemsList.push({ pageVal: pageVal, card: null, isBlank: true });
    }
  });

  tempSortItemsList = itemsList;
  renderSortItemsWithArray(tempSortItemsList);
}

function renderSortItemsWithArray(arr) {
  tempSortItemsList = arr;
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;

  arr.forEach(function(itemData, index) {
    var item = document.createElement("div");
    item.draggable = true;
    item.style.cssText = "padding:10px;margin-bottom:6px;background:#fff;border:1px solid #cbd5e0;border-radius:6px;cursor:grab;display:flex;align-items:center;gap:12px;box-shadow:0 1px 2px rgba(0,0,0,0.05);";
    
    var pageLabel = itemData.pageVal === "H1" ? (d.frontCover + "(H1)") : (itemData.pageVal === "H4" ? (d.backCover + "(H4)") : (itemData.pageVal + "P"));

    if (!itemData.isBlank && itemData.card) {
      var thumb = itemData.card.thumbnail ? ('<img src="' + itemData.card.thumbnail + '" style="width:36px;height:36px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;">') : '<div style="width:36px;height:36px;background:#edf2f7;border-radius:4px;border:1px solid #e2e8f0;"></div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + thumb + '<div style="flex:1;font-size:13px;font-weight:500;">' + (itemData.card.title || "無題") + ' <span style="color:#3182ce;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    } else {
      var emptyThumb = '<div style="width:36px;height:36px;background:#f7fafc;border:1px dashed #cbd5e0;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#a0aec0;font-size:10px;">白紙</div>';
      item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + emptyThumb + '<div style="flex:1;font-size:13px;color:#a0aec0;">' + (d.emptyPageTitle || "(空白ページ)") + ' <span style="color:#718096;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    }

    item.ondragstart = function(e) { draggedSortIndex = index; item.style.opacity = "0.4"; };
    item.ondragover = function(e) { e.preventDefault(); item.style.borderTop = "3px solid #3182ce"; };
    item.ondragleave = function(e) { item.style.borderTop = "1px solid #cbd5e0"; };
    item.ondrop = function(e) {
      e.preventDefault(); item.style.borderTop = "1px solid #cbd5e0";
      if (draggedSortIndex !== null && draggedSortIndex !== index) {
        var draggedItem = tempSortItemsList.splice(draggedSortIndex, 1)[0];
        tempSortItemsList.splice(index, 0, draggedItem);
        renderSortItemsWithArray(tempSortItemsList);
      }
    };
    item.ondragend = function() { item.style.opacity = "1"; };
    container.appendChild(item);
  });
}

function saveSortedOrder() {
  pushUndo();
  var slots = getAllProjectPageSlots();
  tempSortItemsList.forEach(function(itemData, idx) {
    var assignedPage = slots[idx] || slots[slots.length - 1];
    if (!itemData.isBlank && itemData.card) {
      var targetCard = projectState.cards.find(function(pc) { return pc.id === itemData.card.id; });
      if (targetCard) targetCard.page = assignedPage;
    }
  });
  syncProjectToCloud(); saveAndRender();
}

function showConflictModal(draggedCardIds, targetPageNum, isNewFile) {
  var cm = document.getElementById("conflictModal");
  var d = i18nDict[currentLang] || i18nDict.ja;

  if (!cm) {
    cm = document.createElement("div"); cm.id = "conflictModal"; cm.className = "modal-overlay";
    cm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;";
    cm.innerHTML = 
      '<div style="background:#fff;padding:24px;border-radius:8px;width:380px;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
        '<h3 style="margin-top:0;font-size:16px;">' + d.conflictTitle + '</h3>' +
        '<p style="font-size:13px;color:#4a5568;">' + d.conflictMsg + '</p>' +
        '<div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;">' +
          '<button id="conflictShiftBtn" style="padding:10px;background:#3182ce;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.shiftOpt + '</button>' +
          '<button id="conflictSwapBtn" style="padding:10px;background:#2b6cb0;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.swapOpt + '</button>' +
          '<button id="conflictStackBtn" style="padding:10px;background:#4a5568;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.stackOpt + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(cm);
  }

  cm.style.display = "flex"; cm.classList.add("active");

  cm.querySelector("#conflictShiftBtn").onclick = function() { executeConflictResolution("shift", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictSwapBtn").onclick = function() { executeConflictResolution("swap", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictStackBtn").onclick = function() { executeConflictResolution("stack", draggedCardIds, targetPageNum); cm.style.display = "none"; };
}

function executeConflictResolution(mode, draggedCardIds, targetPageNum) {
  pushUndo();
  var targetP = parseInt(targetPageNum, 10);
  var cards = projectState.cards || [];

  if (mode === "stack") {
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "swap") {
    var existingCard = cards.find(function(x) { return String(x.page) === String(targetPageNum) && !draggedCardIds.includes(x.id); });
    var firstDragged = cards.find(function(x) { return x.id === draggedCardIds[0]; });
    var sourcePage = firstDragged ? firstDragged.page : "枠外";
    if (existingCard) existingCard.page = sourcePage;
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  } else if (mode === "shift") {
    if (!isNaN(targetP)) {
      cards.forEach(function(c) {
        var pNum = parseInt(c.page, 10);
        if (!isNaN(pNum) && pNum >= targetP && !draggedCardIds.includes(c.id)) { c.page = String(pNum + 1); }
      });
    }
    draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
  }

  syncProjectToCloud(); saveAndRender();
}

function triggerAutoSaveCard() {
  if (!currentEditingCard) return;
  saveModalCardDataToMemory(); syncCardToCloud(currentEditingCard); saveToLocalStorage(); renderGrid();

  var saveBtn = document.getElementById("saveCardBtn") || document.querySelector("button.save-btn");
  if (saveBtn) {
    saveBtn.className = ""; 
    saveBtn.style.cssText = "background:transparent !important; border:none !important; color:#718096 !important; font-size:13px !important; box-shadow:none !important; cursor:default; pointer-events:none; padding:0; display:block; width:100%; text-align:right;";
    saveBtn.innerText = (currentLang === "en") ? "Saving..." : "自動保存中...";
    setTimeout(function() { saveBtn.innerText = (currentLang === "en") ? "✓ Saved" : "✓ 保存完了"; }, 800);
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
  
  translateModal(); renderProjectDropdown(); renderPageSelectOptions(); renderGrid(); updateUndoRedoButtons();
}

function translateModal() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var editM = document.getElementById("editModal");
  if (!editM) return;

  var labels = editM.querySelectorAll("label, div, span, b, h3");
  labels.forEach(function(l) {
     var t = l.innerText.trim();
     if (t === "タイトル・ファイル名" || t === "Title / Filename") l.innerText = d.cardTitle;
     if (t === "カテゴリ / エリア" || t === "Category") l.innerText = d.category;
     if (t === "ステータス (進行状況)" || t === "Status") l.innerText = d.status;
     if (t === "配置スタイル (重ね/見開き)" || t === "Layout Style") l.innerText = d.layoutStyle;
     if (t === "担当者" || t === "Assignee") l.innerText = d.assignee;
     if (t === "詳細メモ・指示事項" || t === "Memo / Instructions") l.innerText = d.memo;
     if (t === "チャット・コメントスレッド" || t === "Chat / Comments") l.innerText = d.chat;
     if (t === "カードの詳細編集" || t === "Card Details") l.innerText = d.editModalTitle;
  });

  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.innerText = d.deleteCard;
  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) sendBtn.innerText = d.send;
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

function renderPageSelectOptions() {
  var ps = document.getElementById("pageSelect"); if (!ps) return;
  var currentVal = projectState.totalPages || 20;
  ps.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  [16, 20].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P"; if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [24, 28, 32, 36, 40, 48].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planStandard || "(スタンダード)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [52, 60, 64, 100].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planPremium || "(プレミアム)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  
  if (![16,20,24,28,32,36,40,48,52,60,64,100].includes(currentVal)) { var opt = document.createElement("option"); opt.value = currentVal; opt.innerText = currentVal + " P"; opt.selected = true; ps.appendChild(opt); }
  var customOpt = document.createElement("option"); customOpt.value = "__custom__"; customOpt.innerText = d.addCustomPage || "+ カスタムページ数を指定..."; ps.appendChild(customOpt);
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); updateUndoRedoButtons(); }

function renderGrid() {
  renderProjectDropdown(); renderPageSelectOptions(); renderCollaborators();
  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  if (!grid) return;
  grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";
  
  var titleEl = document.getElementById("projectTitle");
  if (titleEl) {
    titleEl.innerText = projectState.title || "新冊子企画";
    titleEl.style.cursor = "pointer";
  }

  var logoEl = document.querySelector(".app-logo, .logo");
  if (logoEl) { logoEl.innerHTML = "<b style='font-size:18px;'>PageLayout</b>"; }

  if (projectState.bgImage) {
    document.body.style.backgroundImage = "url('" + projectState.bgImage + "')";
    document.body.style.backgroundSize = "cover"; document.body.style.backgroundPosition = "center";
  } else { document.body.style.backgroundImage = "none"; }

  var isRight = projectState.binding === "right";
  var honbun = projectState.totalPages - 2;
  var d = i18nDict[currentLang] || i18nDict.ja;
  var pairsData = [];
  
  if (isRight) {
    grid.style.direction = "rtl";
    pairsData.push({ labelL: d.backCover+"(H4)", labelR: d.frontCover+"(H1)", pageL: "H4", pageR: "H1", title: d.coverLabel || "表紙・裏表紙" });
    for (var i = 1; i <= honbun; i += 2) { 
      pairsData.push({ labelL: (i + 1) + " P", labelR: i + " P", pageL: String(i + 1), pageR: String(i), title: i + " - " + (i + 1) + " P" }); 
    }
  } else {
    grid.style.direction = "ltr";
    pairsData.push({ labelL: d.frontCover+"(H1)", labelR: d.backCover+"(H4)", pageL: "H1", pageR: "H4", title: d.coverLabel || "表紙・裏表紙" });
    for (var j = 1; j <= honbun; j += 2) { 
      pairsData.push({ labelL: j + " P", labelR: (j + 1) + " P", pageL: String(j), pageR: String(j + 1), title: j + " - " + (j + 1) + " P" }); 
    }
  }

  pairsData.forEach(function(p) { createPairContainer(grid, p.labelL, p.labelR, p.pageL, p.pageR, p.title); });
  if (wg) { setupDropZone(wg, "枠外"); projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); }); }
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  var container = document.createElement("div"); container.className = "pair-container";
  container.style.direction = "ltr"; 
  var header = document.createElement("div"); header.className = "pair-header"; header.innerText = pairTitle;
  var body = document.createElement("div"); body.className = "pair-body";
  body.appendChild(createPageBox(pageValL, labelL, false)); body.appendChild(createPageBox(pageValR, labelR, false));
  container.appendChild(header); container.appendChild(body); targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText, hasSpread) {
  var box = document.createElement("div"); box.className = "page-box"; box.innerHTML = '<div class="page-label">' + labelText + '</div>';
  setupDropZone(box, pageNum); projectState.cards.filter(function(c) { return c.page === pageNum; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
  return box;
}

function createCardElement(card) {
  var el = document.createElement("div"); el.className = "layout-card"; el.draggable = true; el.id = card.id;
  var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img" alt="サムネイル">') : "";
  var statusColor = getStatusColor(card.status);
  var d = i18nDict[currentLang] || i18nDict.ja;
  var dispStatus = d[card.status] || card.status;
  
  var statusHtml = card.status ? ('<span class="card-badge card-badge-status" style="background-color:' + statusColor + '; color:#fff;">' + dispStatus + '</span>') : "";
  el.innerHTML = imgHtml + '<div class="card-badges-row">' + statusHtml + '</div><div class="card-title">' + card.title + '</div>';
  
  el.addEventListener("dragstart", function(e) { selectedCardIds.clear(); selectedCardIds.add(card.id); e.dataTransfer.setData("text/plain", JSON.stringify(Array.from(selectedCardIds))); });
  el.addEventListener("click", function() { openModal(card); });
  return el;
}

function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);
  element.addEventListener("dragover", function(e) { e.preventDefault(); e.stopPropagation(); });
  element.addEventListener("drop", function(e) {
    e.preventDefault(); e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      var file = e.dataTransfer.files[0]; pushUndo();
      var isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
      var newCardId = "c_" + Date.now();
      var nc = { id: newCardId, title: file.name.replace(/\.[^/.]+$/, ""), page: pageNum, category: isPdf ? "PDF" : "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] };
      
      var existingCards = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum); });
      projectState.cards.push(nc); saveAndRender();

      uploadCompressedImageToSupabase(file, newCardId).then(function(url) {
        nc.thumbnail = url;
        if (existingCards.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
          showConflictModal([newCardId], pageNum, true);
        } else { syncCardToCloud(nc); saveAndRender(); }
      });
      return;
    }

    var rawData = e.dataTransfer.getData("text/plain"); var draggedIds = [];
    try { draggedIds = JSON.parse(rawData); } catch (err) { if (rawData) draggedIds = [rawData]; }
    if (!draggedIds.length) return;
    
    var existingCardsOnTarget = (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageNum) && !draggedIds.includes(c.id); });

    if (existingCardsOnTarget.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
      showConflictModal(draggedIds, pageNum, false);
    } else {
      pushUndo(); var targetP = parseInt(pageNum, 10);
      draggedIds.forEach(function(id, idx) {
        var card = projectState.cards.find(function(c) { return c.id === id; });
        if (card) { if (!isNaN(targetP)) card.page = String(targetP + idx); else card.page = pageNum; syncCardToCloud(card); }
      });
      selectedCardIds.clear(); saveAndRender();
    }
  });
}

function openModal(card) {
  currentEditingCard = card; tempThumbnailBase64 = card.thumbnail || ""; tempChatsList = card.chats ? card.chats.slice() : [];
  tempLinksList = card.links ? card.links.slice() : []; tempFilesList = card.files ? card.files.slice() : [];

  var tEl = document.getElementById("editTitle"); if (tEl) tEl.value = card.title || ""; 
  var cEl = document.getElementById("editCategory"); if (cEl) cEl.value = card.category || "";
  var aEl = document.getElementById("editAssignee"); if (aEl) aEl.value = card.assignee || ""; 
  var mEl = document.getElementById("editMemo"); if (mEl) mEl.value = card.memo || ""; 
  
  if (cEl && cEl.closest(".form-group, div")) cEl.closest(".form-group, div").style.display = "none";
  if (aEl && aEl.closest(".form-group, div")) aEl.closest(".form-group, div").style.display = "none";
  
  if (mEl) {
    var memoBox = mEl.parentElement;
    var previewContainer = document.getElementById("memoImagePreviews");
    if (!previewContainer) {
      previewContainer = document.createElement("div"); previewContainer.id = "memoImagePreviews";
      previewContainer.style.cssText = "display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;";
      memoBox.insertBefore(previewContainer, mEl);
    }
    renderMemoImagePreviews();

    mEl.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "#ebf8ff"; };
    mEl.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = ""; };
    mEl.ondrop = function(e) {
      e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "";
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        Array.from(e.dataTransfer.files).forEach(function(file) {
          if (file.type.startsWith("image/")) {
            uploadCompressedImageToSupabase(file, "file_" + Date.now()).then(function(url) {
              tempFilesList.push(url); card.files = tempFilesList;
              renderMemoImagePreviews(); triggerAutoSaveCard();
            });
          }
        });
      }
    };
  }

  setupLinkAddLogic(card); setupModalImageDropZone(card); setupModalPageNavigation(card);
  var chatUser = document.getElementById("chatUserInput");
  if (chatUser && currentUser) { chatUser.value = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0]; }
  
  populateStatusOptions(card.status || "未設定"); renderChatThread();
  var editM = document.getElementById("editModal"); if (editM) editM.classList.add("active");
  
  document.querySelectorAll("#editModal button").forEach(function(b) {
    if (b.innerText && (b.innerText.includes("保存する") || b.innerText.includes("Save"))) { b.style.display = "none"; }
  });
}

function showLargeImageModal(imageUrl) {
  var viewer = document.getElementById("imageViewerModal");
  if (!viewer) {
    viewer = document.createElement("div"); viewer.id = "imageViewerModal"; viewer.className = "modal-overlay";
    viewer.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:10000; display:flex; align-items:center; justify-content:center; cursor:zoom-out;";
    viewer.innerHTML = '<div style="position:relative; max-width:90%; max-height:90%;"><img id="largeImageElement" style="max-width:100%; max-height:85vh; object-fit:contain; border-radius:6px; box-shadow:0 4px 20px rgba(0,0,0,0.5);"><span class="close-btn" style="position:absolute; top:-30px; right:-10px; color:#fff; font-size:30px; cursor:pointer;">&times;</span></div>';
    document.body.appendChild(viewer);
  }
  document.getElementById("largeImageElement").src = imageUrl;
  viewer.style.display = "flex"; viewer.classList.add("active");
}

function renderMemoImagePreviews() {
  var container = document.getElementById("memoImagePreviews"); if (!container) return;
  container.innerHTML = "";
  tempFilesList.forEach(function(url, idx) {
    if(!url) return;
    var wrapper = document.createElement("div");
    wrapper.style.cssText = "position:relative; display:inline-block; cursor:pointer;";
    var img = document.createElement("img");
    img.src = url; img.style.cssText = "width:60px; height:60px; object-fit:cover; border-radius:4px; border:1px solid #cbd5e0; transition:transform 0.1s;";
    img.title = "クリックして拡大"; img.onclick = function(e) { e.stopPropagation(); showLargeImageModal(url); };
    
    var delBtn = document.createElement("span"); delBtn.innerText = "×";
    delBtn.style.cssText = "position:absolute; top:-6px; right:-6px; background:#e74c3c; color:#fff; border-radius:50%; width:16px; height:16px; font-size:10px; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:2;";
    delBtn.onclick = function(e) {
      e.stopPropagation(); tempFilesList.splice(idx, 1);
      if(currentEditingCard) currentEditingCard.files = tempFilesList;
      renderMemoImagePreviews(); triggerAutoSaveCard();
    };
    wrapper.appendChild(img); wrapper.appendChild(delBtn); container.appendChild(wrapper);
  });
}

function setupLinkAddLogic(card) {
  var inputs = Array.from(document.querySelectorAll("#editModal input"));
  var linkNameInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("リンク名"); });
  var linkUrlInput = inputs.find(function(i) { return i.placeholder && i.placeholder.includes("URL"); });
  var addBtn = Array.from(document.querySelectorAll("#editModal button, #editModal .btn")).find(function(b) { return b.innerText && (b.innerText.includes("追加") || b.innerText.includes("Add")); });

  var listContainer = document.getElementById("linksListContainer");
  if (!listContainer && linkUrlInput) {
    listContainer = document.createElement("div"); listContainer.id = "linksListContainer";
    listContainer.style.cssText = "margin-top:8px; display:flex; flex-direction:column; gap:4px;";
    linkUrlInput.closest(".form-group, div").appendChild(listContainer);
  }

  var renderLinks = function() {
    if (!listContainer) return;
    listContainer.innerHTML = "";
    tempLinksList.forEach(function(l, idx) {
      var item = document.createElement("div");
      item.style.cssText = "display:flex; align-items:center; justify-content:space-between; background:#edf2f7; padding:4px 8px; border-radius:4px; font-size:12px;";
      item.innerHTML = '<a href="' + l.url + '" target="_blank" style="color:#3182ce; text-decoration:underline;">🔗 ' + (l.title || l.url) + '</a><span style="color:#e74c3c; cursor:pointer; font-weight:bold; margin-left:8px;">×</span>';
      item.querySelector("span").onclick = function() { tempLinksList.splice(idx, 1); card.links = tempLinksList; renderLinks(); triggerAutoSaveCard(); };
      listContainer.appendChild(item);
    });
  };

  if (addBtn) {
    addBtn.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var title = linkNameInput ? linkNameInput.value.trim() : ""; var url = linkUrlInput ? linkUrlInput.value.trim() : "";
      if (!url) return; if (!url.startsWith("http")) url = "https://" + url;
      tempLinksList.push({ title: title || url, url: url }); card.links = tempLinksList;
      if (linkNameInput) linkNameInput.value = ""; if (linkUrlInput) linkUrlInput.value = "";
      renderLinks(); triggerAutoSaveCard();
    };
  }
  renderLinks();
}

function renderModalPreviewImage(card) {
  var previewContainer = document.getElementById("thumbPreviewContainer"); if (!previewContainer) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (card && card.thumbnail) { previewContainer.innerHTML = '<img src="' + card.thumbnail + '" style="width:100%; height:100%; object-fit:contain; border-radius:4px; cursor:pointer;" alt="プレビュー" title="クリックして拡大">'; } 
  else { previewContainer.innerHTML = '<span class="thumb-placeholder">' + (d.dropPlaceholder || "画像・PDFをドラッグ＆ドロップ") + '</span>'; }
}

function setupModalImageDropZone(card) {
  var dropzone = document.getElementById("thumbDropzone"); var fileInput = document.getElementById("thumbFileInput");
  if (!dropzone) return;
  renderModalPreviewImage(card);
  dropzone.onclick = function(e) { 
    if(e.target.id === 'removeThumbBtn') return; 
    if(card && card.thumbnail && e.target.tagName === 'IMG') { showLargeImageModal(card.thumbnail); return; }
    if (fileInput) fileInput.click(); 
  };
  if (fileInput) { fileInput.onchange = function(e) { if (e.target.files && e.target.files.length > 0) handleModalFileUpload(e.target.files[0], card); }; }
  dropzone.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "#ebf8ff"; };
  dropzone.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; };
  dropzone.ondrop = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; if (e.dataTransfer.files && e.dataTransfer.files.length > 0) handleModalFileUpload(e.dataTransfer.files[0], card); };
}

function handleModalFileUpload(file, card) {
  uploadCompressedImageToSupabase(file, card.id).then(function(base64Url) { card.thumbnail = base64Url; setupModalImageDropZone(card); triggerAutoSaveCard(); });
}

function getPageSortValue(pageStr) {
  if (!pageStr) return 9999;
  var p = String(pageStr).toUpperCase();
  if (p === "H1" || p === "表紙") return -2; if (p === "H2" || p === "表紙裏") return -1;
  if (p === "H3" || p === "裏表紙裏") return 9997; if (p === "H4" || p === "裏表紙") return 9998;
  if (p === "枠外") return 10000; if (p === "中止") return 10001;
  var num = parseInt(p, 10); return isNaN(num) ? 9999 : num;
}

function setupModalPageNavigation(currentCard) {
  var prevBtn = document.getElementById("prevPageBtn") || document.querySelector(".left-arrow"); 
  var nextBtn = document.getElementById("nextPageBtn") || document.querySelector(".right-arrow");
  var allCards = projectState.cards || [];
  var sortedCards = allCards.slice().sort(function(a, b) { return getPageSortValue(a.page) - getPageSortValue(b.page); });
  var currentIndex = sortedCards.findIndex(function(c) { return c.id === currentCard.id; });
  if (currentIndex === -1) return;
  var len = sortedCards.length; var isRightBinding = projectState.binding === "right";

  if (prevBtn) {
    var newPrev = prevBtn.cloneNode(true); prevBtn.parentNode.replaceChild(newPrev, prevBtn);
    newPrev.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var nextIndex = isRightBinding ? (currentIndex + 1) % len : (currentIndex - 1 + len) % len;
      saveModalCardDataToMemory(); openModal(sortedCards[nextIndex]);
    };
  }
  if (nextBtn) {
    var newNext = nextBtn.cloneNode(true); nextBtn.parentNode.replaceChild(newNext, nextBtn);
    newNext.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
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
  } else {
    var d = i18nDict[currentLang] || i18nDict.ja;
    b.innerHTML = '<span style="font-size:11px;color:#a0aec0;text-align:center;">' + (d.statusUnset==="Unset" ? "No comments" : "コメントなし") + '</span>'; 
  }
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
  targetCard.chats = tempChatsList; targetCard.links = tempLinksList; targetCard.files = tempFilesList;
}

function closeModal() { var editM = document.getElementById("editModal"); if (editM) editM.classList.remove("active"); currentEditingCard = null; }
function deleteModalCard() {
  if (!currentEditingCard) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (confirm(d.confirmDeleteCard || "このカードを削除しますか？")) { deleteCardFromCloud(currentEditingCard.id); projectState.cards = projectState.cards.filter(function(c) { return c.id !== currentEditingCard.id; }); closeModal(); saveAndRender(); }
}

// 🌟 Supabase Edge Functions (send-email) 呼び出し用共通関数
function invokeSendEmailFunction(payload) {
  var client = getSupabaseClient();
  if (!client) {
    console.warn("Supabase client is not initialized.");
    return Promise.resolve({ success: false, error: "Supabase Client 未初期化" });
  }
  return client.functions.invoke('send-email', {
    body: payload
  }).then(function(res) {
    if (res.error) {
      console.error("Edge Function Invoke Error:", res.error);
      return { success: false, error: res.error.message || res.error };
    }
    return res.data || { success: true };
  }).catch(function(err) {
    console.error("Edge Function Call Exception:", err);
    return { success: false, error: err.message || err };
  });
}  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:",
    leftBinding: "Left-to-Right (Catalogs, Pamphlets)", 
    rightBinding: "Right-to-Left (Vertical, Books, Reports)",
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
    save: "Saving...", cancel: "Cancel", sendInvite: "Send Invite",
    frontCover: "Front Cover", backCover: "Back Cover", spreadLabel: "", youOwner: "You (Owner)",
    statusUnset: "Unset", statusRough: "Rough", status1st: "1st Check",
    status2nd: "Revising", statusCheck: "Done", statusDone: "Approved",
    sortModalTitle: "Sort Pages", sortModalDesc: "Drag and drop to reorder pages (including empty pages).",
    sortSaveBtn: "Save Order", emptyPageTitle: "(Empty Page)",
    menuExport: "Export ▾", menuTools: "Tools ▾",
    addNewProj: "+ New Project...", planStandard: "(Standard)",
    planPremium: "(Premium)", addCustomPage: "+ Custom Pages...",
    addCardPrompt: "Enter Card Name:", addCardDefault: "New Card",
    newProjectPrompt: "Enter New Project Name:", newProjectDefault: "New Project",
    renameProjectPrompt: "Change Project Title:", confirmDeleteCard: "Delete this card?",
    conflictTitle: "Conflict Resolution",
    conflictMsg: "There is already a card on this page.",
    shiftOpt: "Shift remaining pages", swapOpt: "Swap card locations",
    stackOpt: "Stack together"
  }
};

var currentLang = "ja";

var defaultCustomStatuses = [
  { name: "未設定", color: "#a0aec0" }, { name: "ラフ", color: "#f1c40f" },
  { name: "初校", color: "#3498db" }, { name: "再校", color: "#e74c3c" },
  { name: "責了", color: "#2ecc71" }, { name: "校了", color: "#9b59b6" }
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
var tempSortItemsList = []; var draggedSortIndex = null;

document.addEventListener("DOMContentLoaded", function() {
  loadFromLocalStorage();
  
  document.querySelectorAll(".dropdown-menu").forEach(m => m.remove());
  document.querySelectorAll("span, i, a, div").forEach(e => {
    if (e.innerText && e.innerText.trim() === "✏️") e.remove();
  });

  initEvents(); 
  initModalBackdropEvents();
  updateUndoRedoButtons(); 

  var client = getSupabaseClient();
  if (client) {
    client.auth.onAuthStateChange(function(event, session) {
      if (session && session.user) {
        currentUser = session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
      } else if (event === 'SIGNED_OUT' || (!session && !window.location.hash.includes('access_token'))) {
        showLoginModal(); saveAndRender();
      }
    });
    client.auth.getSession().then(function(res) {
      if (res.data && res.data.session) {
        currentUser = res.data.session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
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
  document.addEventListener("click", function(e) {
    if (e.target.classList.contains("modal-backdrop") || e.target.classList.contains("modal-overlay") || e.target.id === "inviteModal" || e.target.id === "sortModal" || e.target.id === "editModal" || e.target.id === "imageViewerModal" || e.target.id === "conflictModal") {
      e.target.classList.remove("active"); e.target.style.display = "none";
      if(e.target.id === "editModal") currentEditingCard = null;
    }
    if (e.target.closest(".close-btn") || e.target.closest(".modal-close") || e.target.innerText === "×" || e.target.innerText === "✖") {
      var modal = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (modal) { modal.classList.remove("active"); modal.style.display = "none"; if(modal.id === "editModal") currentEditingCard = null; }
    }
    if (e.target.innerText && e.target.innerText.includes("キャンセル")) {
      var m = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (m) { m.classList.remove("active"); m.style.display = "none"; }
    }
  });
}

function showLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.add("active"); lm.style.display = "flex"; } }
function hideLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.remove("active"); lm.style.display = "none"; } }

function initAuthEvents() { /* 認証初期化 */ }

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
      if (p.collaborators) {
        try { projectState.collaborators = typeof p.collaborators === 'string' ? JSON.parse(p.collaborators) : p.collaborators; } catch(e){}
      }
      if (p.custom_statuses) {
        try { projectState.customStatuses = typeof p.custom_statuses === 'string' ? JSON.parse(p.custom_statuses) : p.custom_statuses; } catch(e){}
      }
    }
    return client.from('cards').select('*').eq('project_id', projectState.id).then(function(cRes) {
      if (cRes.data && cRes.data.length > 0) {
        var localCards = projectState.cards || [];
        projectState.cards = cRes.data.map(function(c) {
          var existing = localCards.find(function(lc) { return lc.id === c.id; }) || {};
          
          var parsedFiles = c.files || [];
          var parsedLinks = c.links || [];
          var parsedChats = c.chats || [];
          if (typeof c.files === 'string') try { parsedFiles = JSON.parse(c.files); } catch(e){}
          if (typeof c.links === 'string') try { parsedLinks = JSON.parse(c.links); } catch(e){}
          if (typeof c.chats === 'string') try { parsedChats = JSON.parse(c.chats); } catch(e){}

          return {
            id: c.id, title: c.title || existing.title || "無題", page: c.page || existing.page || "枠外", 
            category: c.category || existing.category || "未設定", status: c.status || existing.status || "未設定",
            layoutType: c.layout_type || existing.layoutType || "normal", assignee: c.assignee || existing.assignee || "", 
            memo: c.memo || existing.memo || "", thumbnail: c.thumbnail_url || existing.thumbnail || "",
            files: parsedFiles, links: parsedLinks, chats: parsedChats
          };
        });
      }
    });
  }).catch(function(err){ console.warn("Cloud Fetch Warn:", err); });
}

function subscribeToCloudChanges() {
  var client = getSupabaseClient(); if (!client) return;
  client.removeAllChannels();
  client.channel('realtime_all_' + projectState.id).on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() { 
    fetchProjectAndCardsFromCloud().then(function() { 
      saveAndRender(); 
      if(currentEditingCard) {
        var updatedCard = projectState.cards.find(c => c.id === currentEditingCard.id);
        if(updatedCard) {
          tempFilesList = updatedCard.files || [];
          tempLinksList = updatedCard.links || [];
          renderMemoImagePreviews();
        }
      }
    }); 
  }).subscribe();
}

function syncAllCardsToCloudWithDetails() {
  var client = getSupabaseClient(); if (!client) return Promise.resolve({ success: false });
  var uId = currentUser ? currentUser.id : "43845eac-f74e-a47b-a56c-e2c6547a8b37";

  return client.from('projects').upsert({ 
    id: projectState.id, user_id: uId, title: projectState.title, total_pages: projectState.totalPages, 
    binding: projectState.binding, bg_image: projectState.bgImage,
    collaborators: projectState.collaborators || [],
    custom_statuses: projectState.customStatuses || defaultCustomStatuses
  }).then(function(pRes) {
    if (pRes.error) console.warn("Project Sync Error:", pRes.error.message);
    if (!projectState.cards || projectState.cards.length === 0) return { success: true };
    var cardRecords = projectState.cards.map(function(c) { 
      return { 
        id: c.id, project_id: projectState.id, title: c.title || "無題", 
        page: String(c.page || "枠外"), status: c.status || "未設定",
        memo: c.memo || "", thumbnail_url: c.thumbnail || "",
        files: c.files || [],
        links: c.links || [],
        chats: c.chats || []
      }; 
    });
    return client.from('cards').upsert(cardRecords).then(function(cRes) {
      if (cRes.error) console.warn("Cards Sync Error:", cRes.error.message);
      return { success: true }; 
    }).catch(function(err){ console.warn("Cards Sync Exception:", err); });
  }).catch(function(err){ console.warn("Projects Sync Exception:", err); });
}

function syncProjectToCloud() { syncAllCardsToCloudWithDetails(); }
function syncCardToCloud(c) { syncAllCardsToCloudWithDetails(); }
function deleteCardFromCloud(id) { var client = getSupabaseClient(); if (client) client.from('cards').delete().eq('id', id).catch(function(){}); }

function processFileToFastThumbnail(file, maxPx, quality, cb) {
  if (!file) return cb("");
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var cv = document.createElement("canvas"); 
      var w = img.width, h = img.height;
      if (w > maxPx || h > maxPx) {
        if (w > h) { h = Math.round(h * maxPx / w); w = maxPx; }
        else { w = Math.round(w * maxPx / h); h = maxPx; }
      }
      cv.width = w; cv.height = h;
      var ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      cb(cv.toDataURL("image/jpeg", quality));
    };
    img.onerror = function() { cb(""); };
    img.src = e.target.result;
  };
  reader.onerror = function() { cb(""); };
  reader.readAsDataURL(file);
}

function uploadCompressedImageToSupabase(file, cardId) {
  return new Promise(function(resolve) { processFileToFastThumbnail(file, 800, 0.65, function(base64) { resolve(base64); }); });
}

function getStatusList() { return projectState.customStatuses || defaultCustomStatuses; }

function getStatusColor(statusName) {
  var list = getStatusList();
  var found = list.find(function(s) { return (typeof s === 'object') ? (s.name === statusName) : (s === statusName); });
  if (found && typeof found === 'object' && found.color) return found.color;
  return "#718096";
}

function populateStatusOptions(selVal) {
  var s = document.getElementById("editStatus"); if (!s) return;
  s.innerHTML = "";
  var list = getStatusList();
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  list.forEach(function(stObj) {
    var name = typeof stObj === 'object' ? stObj.name : stObj;
    var o = document.createElement("option"); o.value = name; o.innerText = d[name] || name;
    if (name === selVal) o.selected = true; s.appendChild(o);
  });

  var addOpt = document.createElement("option");
  addOpt.value = "__add_new_status__";
  addOpt.innerText = "+ 新規ステータス追加...";
  s.appendChild(addOpt);

  var currentColor = getStatusColor(selVal);
  s.style.backgroundColor = (selVal === "未設定") ? "#fff" : currentColor;
  s.style.color = (selVal === "未設定") ? "#2d3748" : "#fff";
  s.style.fontWeight = "bold";

  var existingPalette = document.getElementById("miniColorPalette");
  if(existingPalette) existingPalette.remove();

  var palette = document.createElement("div");
  palette.id = "miniColorPalette";
  palette.style.cssText = "display:flex; flex-wrap:wrap; width:220px; gap:6px; margin-top:8px;";
  
  var colors = ["#2ecc71", "#f1c40f", "#f39c12", "#ff6b81", "#a29bfe", "#54a0ff", "#48dbfb", "#8dc63f", "#e056fd", "#7f8c8d"];

  colors.forEach(function(c) {
    var dot = document.createElement("div");
    dot.style.cssText = "width:32px; height:24px; border-radius:4px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:bold; background-color:" + c + "; transition:transform 0.1s;";
    
    if (c === currentColor && selVal !== "未設定") {
      dot.innerHTML = "✓";
      dot.style.boxShadow = "0 0 0 2px #fff, 0 0 0 2px " + c;
    }
    
    dot.onclick = function(e) {
      e.stopPropagation();
      if(selVal === "未設定") return;
      
      var stList = getStatusList().map(x => typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x));
      var st = stList.find(x => x.name === selVal);
      if(st) { st.color = c; } 
      else { stList.push({ name: selVal, color: c }); }
      
      projectState.customStatuses = stList;
      syncProjectToCloud();
      populateStatusOptions(selVal); 
      saveAndRender(); 
      triggerAutoSaveCard();
    };
    dot.onmouseover = function() { dot.style.transform = "scale(1.1)"; };
    dot.onmouseout = function() { dot.style.transform = "scale(1)"; };
    palette.appendChild(dot);
  });
  
  s.parentNode.appendChild(palette);
}

function pushUndo() { undoStack.push(JSON.stringify(projectState)); redoStack = []; updateUndoRedoButtons(); }
function performUndo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(undoStack.pop());
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}
function performRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(redoStack.pop());
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}

function updateUndoRedoButtons() {
  var allBtns = Array.from(document.querySelectorAll("button, .btn, span, a, div"));
  var uBtn = document.getElementById("undoBtn") || allBtns.find(b => b.innerText && b.innerText.includes("戻る"));
  var rBtn = document.getElementById("redoBtn") || allBtns.find(b => b.innerText && b.innerText.includes("進む"));
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (uBtn) {
    uBtn.id = "undoBtn"; uBtn.innerText = d.undo + " (" + undoStack.length + ")"; uBtn.onclick = performUndo;
    if (undoStack.length > 0) { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold; margin-right:8px;"; } 
    else { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default; margin-right:8px;"; }
  }
  if (rBtn) {
    rBtn.id = "redoBtn"; rBtn.innerText = d.redo + " (" + redoStack.length + ")"; rBtn.onclick = performRedo;
    if (redoStack.length > 0) { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold;"; } 
    else { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default;"; }
  }
}

function exportToPdf() { window.print(); }
function exportToJpg() {
  var grid = document.getElementById("daiwariGrid") || document.body;
  if (window.html2canvas) {
    html2canvas(grid).then(function(canvas) {
      var link = document.createElement('a');
      link.download = (projectState.title || 'PageLayout') + '.jpg';
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
    });
  } else { window.print(); }
}

function toggleDropdownPopover(targetBtn, menuType) {
  var existing = document.getElementById("activeDropdownPopover");
  if (existing) {
    var same = existing.dataset.type === menuType;
    existing.remove();
    if (same) return;
  }

  var rect = targetBtn.getBoundingClientRect();
  var menu = document.createElement("div");
  menu.id = "activeDropdownPopover";
  menu.dataset.type = menuType;
  menu.style.cssText = `position:fixed; top:${rect.bottom + 4}px; left:${rect.left}px; background:#fff; border:1px solid #cbd5e0; border-radius:8px; box-shadow:0 10px 25px rgba(0,0,0,0.15); z-index:10000; display:flex; flex-direction:column; min-width:160px; overflow:hidden; padding:4px 0;`;

  var d = i18nDict[currentLang] || i18nDict.ja;
  var items = [
    { label: "📄 " + d.exportPdf, action: exportToPdf },
    { label: "🖼️ " + d.exportJpg, action: exportToJpg },
    { label: "💾 " + d.exportJson, action: exportProjectJson },
    { label: "📂 " + d.importJson, action: importProjectJson }
  ];

  items.forEach(it => {
    var row = document.createElement("div");
    row.style.cssText = "padding:10px 16px; font-size:13px; color:#2d3748; cursor:pointer; transition:background 0.1s;";
    row.innerText = it.label;
    row.onmouseover = function() { row.style.background = "#ebf8ff"; };
    row.onmouseout = function() { row.style.background = "#fff"; };
    row.onclick = function(e) {
      e.stopPropagation();
      menu.remove();
      it.action();
    };
    menu.appendChild(row);
  });

  document.body.appendChild(menu);
}

function exportProjectJson() {
  var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectState, null, 2));
  var downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", (projectState.title || "pagelayout") + ".json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function importProjectJson() {
  var fileInput = document.createElement("input");
  fileInput.type = "file"; fileInput.accept = ".json";
  fileInput.onchange = function(e) {
    if (e.target.files && e.target.files[0]) {
      var reader = new FileReader();
      reader.onload = function(evt) {
        try {
          var imported = JSON.parse(evt.target.result);
          if (imported && imported.id) {
            pushUndo();
            projectState = imported;
            syncProjectToCloud();
            saveAndRender();
            alert("JSONファイルからプロジェクトを復元しました！");
          }
        } catch(err) { alert("JSONファイルの読み込みに失敗しました。"); }
      };
      reader.readAsText(e.target.files[0]);
    }
  };
  fileInput.click();
}

function renameCurrentProject() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var newTitle = prompt(d.renameProjectPrompt || "プロジェクト名を変更:", projectState.title || "新冊子企画");
  if (newTitle && newTitle.trim()) {
    pushUndo();
    projectState.title = newTitle.trim();
    syncProjectToCloud();
    saveAndRender();
  }
}

// 🌟 メンバー招待送信 & 共同編集メンバー自動追加
async function sendInviteEmail(email, message) {
  if (!email || !email.includes("@")) return alert("有効なメールアドレスを入力してください。");

  // 現在選択されているプロジェクト名を取得
  var currentProjectName = document.querySelector('#projectSelect option:checked')?.text 
    || projectState?.title 
    || 'new test';

  var im = document.getElementById("inviteModal");
  if (im) { im.style.display = "none"; im.classList.remove("active"); }

  // 1. Supabase Edge Function で招待メールを送信
  var res = await invokeSendEmailFunction({
    to_email: email,
    type: 'invite',
    project_name: currentProjectName,
    html: message ? `<p>${message}</p>` : undefined
  });

  if (res && res.error) {
    console.error('招待メール送信エラー:', res.error);
    alert('招待メール送信エラー: ' + (res.error.message || res.error));
  } else {
    alert('招待メールを送信しました！');

    // 2. 共同編集メンバー枠に自動で追加する処理
    pushUndo();
    if (!projectState.collaborators) {
      projectState.collaborators = [];
    }
    var existingIndex = projectState.collaborators.findIndex(c => c.email === email);
    if (existingIndex === -1) {
      var defaultName = email.split('@')[0];
      projectState.collaborators.push({
        email: email,
        name: defaultName
      });
      syncProjectToCloud();
      saveAndRender();
    }
  }
}

// 🌟 共同編集メンバー一覧の表示・名前変更・削除機能
function renderCollaborators() {
  var memberListContainer = document.getElementById("memberList");
  if (!memberListContainer) return;
  memberListContainer.innerHTML = "";

  var collabs = projectState.collaborators || [];
  if (collabs.length === 0) {
    collabs = [{ email: "owner@co.com", name: "あなた (作成者)" }];
    projectState.collaborators = collabs;
  }

  collabs.forEach(function(member, index) {
    var tag = document.createElement("div");
    tag.className = "member-tag";
    tag.style.cssText = "background:#e6f7ff; color:#0079bf; font-weight:bold; font-size:12px; padding:4px 10px; border-radius:12px; border:1px solid #bae7ff; display:inline-flex; align-items:center; gap:6px; cursor:pointer; margin-right:6px; margin-bottom:6px;";
    
    var nameSpan = document.createElement("span");
    nameSpan.innerText = "👤 " + (member.name || member.email);
    nameSpan.title = "クリックして名前を変更";
    nameSpan.onclick = function() {
      var newName = prompt("メンバーの名前を変更:", member.name || member.email);
      if (newName && newName.trim() !== "") {
        pushUndo();
        member.name = newName.trim();
        syncProjectToCloud();
        saveAndRender();
      }
    };

    var removeBtn = document.createElement("button");
    removeBtn.className = "remove-member-btn";
    removeBtn.innerText = "×";
    removeBtn.title = "メンバーを削除";
    removeBtn.style.cssText = "color:#ff4757; border:none; background:none; font-weight:bold; cursor:pointer; font-size:12px; margin-left:4px;";
    removeBtn.onclick = function(e) {
      e.stopPropagation();
      if (confirm("「" + (member.name || member.email) + "」を共同編集メンバーから削除しますか？")) {
        pushUndo();
        projectState.collaborators.splice(index, 1);
        syncProjectToCloud();
        saveAndRender();
      }
    };

    tag.appendChild(nameSpan);
    tag.appendChild(removeBtn);
    memberListContainer.appendChild(tag);
  });
}

function initEvents() {
  var langSel = document.getElementById("langSelect");
  if (langSel) langSel.addEventListener("change", function(e) { applyLanguage(e.target.value); });

  var ps = document.getElementById("projectSelect");
  if (ps) {
    ps.addEventListener("change", function(e) {
      if (e.target.value === "__add_new_project__") {
        var d = i18nDict[currentLang] || i18nDict.ja;
        var pTitle = prompt(d.newProjectPrompt || "新プロジェクト名を入力してください:", d.newProjectDefault || "新冊子企画");
        if (pTitle && pTitle.trim() !== "") {
          var newProj = { id: "proj_" + Date.now(), title: pTitle.trim(), totalPages: 20, binding: "right", bgImage: "", collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: defaultCustomStatuses.slice(), cards: [] };
          allProjectsStore.projects.push(newProj); allProjectsStore.currentProjectId = newProj.id; projectState = newProj; syncProjectToCloud(); saveAndRender();
        } else { ps.value = allProjectsStore.currentProjectId; }
      } else {
        allProjectsStore.currentProjectId = e.target.value; projectState = allProjectsStore.projects.find(function(p) { return p.id === e.target.value; }) || allProjectsStore.projects[0];
        fetchProjectAndCardsFromCloud(); saveAndRender();
      }
    });
  }

  var bindSel = document.getElementById("bindingSelect");
  if (bindSel) {
    var d = i18nDict[currentLang] || i18nDict.ja;
    if(bindSel.options && bindSel.options.length >= 2) {
      bindSel.options[0].text = d.rightBinding;
      bindSel.options[1].text = d.leftBinding;
    }
    bindSel.addEventListener("change", function(e) { pushUndo(); projectState.binding = e.target.value; syncProjectToCloud(); saveAndRender(); });
  }

  var pageSel = document.getElementById("pageSelect");
  if (pageSel) pageSel.addEventListener("change", function(e) {
    if (e.target.value === "__custom__") {
      var val = parseInt(prompt("総ページ数を入力してください (例: 120)", projectState.totalPages), 10);
      if (!isNaN(val) && val > 0) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); } else { e.target.value = projectState.totalPages; }
    } else {
      var val = parseInt(e.target.value, 10);
      if (!isNaN(val)) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); }
    }
  });

  document.addEventListener("click", function(e) {
    var target = e.target;
    var elem = target.closest("button, .btn, div, span, a");
    var txt = elem ? (elem.innerText || "").trim() : "";
    var elemId = elem ? elem.id : "";

    if (target.id === "projectTitle" || target.classList.contains("edit-project-title")) {
      renameCurrentProject();
      return;
    }

    if (txt.includes("順序変更") || elemId === "openSortModalBtn" || elemId === "sortModalBtn") {
      e.preventDefault(); e.stopPropagation();
      createAndShowSortModal();
      return;
    }

    if (txt.includes("書き出し") || txt.includes("保存 ▾") || txt.includes("Export")) {
      e.preventDefault(); e.stopPropagation();
      toggleDropdownPopover(elem, "export");
      return;
    }

    if (elemId === "sendInviteSubmitBtn" || txt.includes("招待メール送信") || txt.includes("Send Invite")) {
      e.preventDefault(); e.stopPropagation();
      var im = document.getElementById("inviteModal");
      if (im) {
        var emailInput = im.querySelector("input[type='email']") || im.querySelector("#inviteEmailInput");
        var msgInput = im.querySelector("textarea") || im.querySelector("#inviteMsgInput");
        sendInviteEmail(emailInput ? emailInput.value : "", msgInput ? msgInput.value : "");
      }
      return;
    }

    if (!target.closest("#activeDropdownPopover")) {
      var pop = document.getElementById("activeDropdownPopover");
      if(pop) pop.remove();
    }
  });

  document.addEventListener("click", function(e) {
    if(e.target.innerText && (e.target.innerText.includes("メンバー招待") || e.target.innerText.includes("Invite"))) {
      var im = document.getElementById("inviteModal");
      if (!im) {
        im = document.createElement("div"); im.id = "inviteModal"; im.className = "modal-overlay";
        im.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
        im.innerHTML = `<div style="background:#fff;padding:24px;border-radius:8px;width:350px;">
          <div style="display:flex;justify-content:space-between;margin-bottom:16px;"><b>✉️ 共同編集メンバー招待</b><span class="close-btn" style="cursor:pointer;font-size:20px;">✖</span></div>
          <input type="email" id="inviteEmailInput" placeholder="メールアドレス" style="width:100%;padding:8px;margin-bottom:12px;box-sizing:border-box;">
          <textarea id="inviteMsgInput" placeholder="台割の共同編集をお願いします！" style="width:100%;height:60px;padding:8px;margin-bottom:12px;box-sizing:border-box;border:1px solid #ccc;border-radius:4px;"></textarea>
          <button id="sendInviteSubmitBtn" style="width:100%;padding:10px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;">招待メール送信</button>
        </div>`;
        document.body.appendChild(im);
      }
      im.classList.add("active"); im.style.display = "flex";
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
    }
    if(e.target.innerText && (e.target.innerText.includes("背景変更") || e.target.innerText.includes("Change BG"))) {
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
      var fileInput = document.createElement("input");
      fileInput.type = "file"; fileInput.accept = "image/*";
      fileInput.onchange = function(evt) {
        if(evt.target.files && evt.target.files.length > 0) {
          uploadCompressedImageToSupabase(evt.target.files[0], "bg_" + Date.now()).then(function(url) { projectState.bgImage = url; syncProjectToCloud(); saveAndRender(); });
        }
      };
      fileInput.click();
    }
  });

  var addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", function() {
      var d = i18nDict[currentLang] || i18nDict.ja;
      var t = prompt(d.addCardPrompt || "カード名を入力してください:", d.addCardDefault || "新規カード");
      if (t) { pushUndo(); var nc = { id: "c_" + Date.now(), title: t, page: "枠外", category: "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] }; projectState.cards.push(nc); syncCardToCloud(nc); saveAndRender(); }
    });
  }

  var editSt = document.getElementById("editStatus");
  if (editSt) {
    editSt.addEventListener("change", function(e) { 
      if (e.target.value === "__add_new_status__") {
        var newName = prompt("新しいステータス名を入力してください:");
        if (newName && newName.trim()) {
           var list = getStatusList().map(x => typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x));
           list.push({ name: newName.trim(), color: "#3498db" });
           projectState.customStatuses = list; 
           syncProjectToCloud(); 
           populateStatusOptions(newName.trim());
           if(currentEditingCard) { currentEditingCard.status = newName.trim(); triggerAutoSaveCard(); }
        } else { populateStatusOptions(currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定"); }
      } else {
        triggerAutoSaveCard(); 
        populateStatusOptions(e.target.value); 
      }
    });
  }

  ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener("input", triggerAutoSaveCard); el.addEventListener("change", triggerAutoSaveCard); }
  });

  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) {
    sendBtn.addEventListener("click", function() {
      if (!currentEditingCard) return;
      var u = document.getElementById("chatUserInput").value.trim() || "担当者";
      var m = document.getElementById("chatMsgInput").value.trim();
      if (!m) return;
      var d = new Date(); var timeStr = (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + String(d.getMinutes()).padStart(2, '0');
      
      tempChatsList.push({ user: u, msg: m, time: timeStr });
      document.getElementById("chatMsgInput").value = ""; 
      renderChatThread(); triggerAutoSaveCard();

      // カード更新・コメント投稿時の通知メール送信
      invokeSendEmailFunction({
        type: 'update',
        project_name: projectState.title || "新冊子企画",
        title: currentEditingCard.title || "無題",
        recipient: currentUser ? currentUser.email : undefined,
        html: `<p><strong>${u}</strong> さんよりコメントが追加されました:</p><blockquote style="background:#f4f5f7;padding:8px 12px;border-left:4px solid #0066cc;">${m}</blockquote>`
      });
    });
  }

  var mClose = document.getElementById("modalCloseBtn");
  if (mClose) mClose.addEventListener("click", closeModal);
  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.addEventListener("click", deleteModalCard);
}

function getAllProjectPageSlots() {
  var pages = [];
  pages.push("H1");
  var honbun = projectState.totalPages - 2;
  for (var i = 1; i <= honbun; i++) {
    pages.push(String(i));
  }
  pages.push("H4");
  return pages;
}

function createAndShowSortModal() {
  var sm = document.getElementById("sortModal");
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (!sm) {
    sm = document.createElement("div"); sm.id = "sortModal"; sm.className = "modal-overlay";
    document.body.appendChild(sm);
  }

  sm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
  
  sm.innerHTML = `
    <div style="background:#fff;padding:24px;border-radius:8px;width:420px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 10px 25px rgba(0,0,0,0.2);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3 id="sortTitle" style="margin:0;font-size:16px;">${d.sortModalTitle}</h3>
        <button class="close-btn" style="border:none;background:none;font-size:24px;cursor:pointer;color:#a0aec0;">&times;</button>
      </div>
      <p id="sortDesc" style="font-size:12px;color:#718096;margin-top:0;">${d.sortModalDesc}</p>
      <div id="sortItemsContainer" style="flex:1;overflow-y:auto;border:1px solid #e2e8f0;border-radius:6px;padding:8px;background:#f7fafc;display:flex;flex-direction:column;"></div>
      <div style="margin-top:16px;text-align:right;">
        <button id="saveSortBtn" style="padding:10px 20px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;">${d.sortSaveBtn}</button>
      </div>
    </div>
  `;

  sm.querySelector(".close-btn").onclick = function() { sm.style.display = "none"; sm.classList.remove("active"); };
  sm.querySelector("#saveSortBtn").onclick = function() { saveSortedOrder(); sm.style.display = "none"; sm.classList.remove("active"); };

  sm.style.display = "flex";
  sm.classList.add("active");
  renderSortItems();
}

function renderSortItems() {
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  
  var slots = getAllProjectPageSlots();
  var itemsList = [];

  slots.forEach(function(pageVal) {
    var cardsOnPage = (projectState.cards || []).filter(c => String(c.page) === pageVal);
    if (cardsOnPage.length > 0) {
      cardsOnPage.forEach(c => { itemsList.push({ pageVal: pageVal, card: c, isBlank: false }); });
    } else {
      itemsList.push({ pageVal: pageVal, card: null, isBlank: true });
    }
  });

  tempSortItemsList = itemsList;
  renderSortItemsWithArray(tempSortItemsList);
}

function renderSortItemsWithArray(arr) {
  tempSortItemsList = arr;
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;

  arr.forEach(function(itemData, index) {
    var item = document.createElement("div");
    item.draggable = true;
    item.style.cssText = "padding:10px;margin-bottom:6px;background:#fff;border:1px solid #cbd5e0;border-radius:6px;cursor:grab;display:flex;align-items:center;gap:12px;box-shadow:0 1px 2px rgba(0,0,0,0.05);";
    
    var pageLabel = itemData.pageVal === "H1" ? d.frontCover+"(H1)" : (itemData.pageVal === "H4" ? d.backCover+"(H4)" : itemData.pageVal + "P");

    if (!itemData.isBlank && itemData.card) {
      var thumb = itemData.card.thumbnail ? `<img src="${itemData.card.thumbnail}" style="width:36px;height:36px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;">` : `<div style="width:36px;height:36px;background:#edf2f7;border-radius:4px;border:1px solid #e2e8f0;"></div>`;
      item.innerHTML = `<div style="color:#a0aec0;font-size:18px;">☰</div>${thumb}<div style="flex:1;font-size:13px;font-weight:500;">${itemData.card.title || "無題"} <span style="color:#3182ce;font-weight:bold;margin-left:8px;">(${pageLabel})</span></div>`;
    } else {
      var emptyThumb = `<div style="width:36px;height:36px;background:#f7fafc;border:1px dashed #cbd5e0;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#a0aec0;font-size:10px;">白紙</div>`;
      item.innerHTML = `<div style="color:#a0aec0;font-size:18px;">☰</div>${emptyThumb}<div style="flex:1;font-size:13px;color:#a0aec0;">${d.emptyPageTitle || "(空白ページ)"} <span style="color:#718096;font-weight:bold;margin-left:8px;">(${pageLabel})</span></div>`;
    }

    item.ondragstart = function(e) { draggedSortIndex = index; item.style.opacity = "0.4"; };
    item.ondragover = function(e) { e.preventDefault(); item.style.borderTop = "3px solid #3182ce"; };
    item.ondragleave = function(e) { item.style.borderTop = "1px solid #cbd5e0"; };
    item.ondrop = function(e) {
      e.preventDefault(); item.style.borderTop = "1px solid #cbd5e0";
      if (draggedSortIndex !== null && draggedSortIndex !== index) {
        var draggedItem = tempSortItemsList.splice(draggedSortIndex, 1)[0];
        tempSortItemsList.splice(index, 0, draggedItem);
        renderSortItemsWithArray(tempSortItemsList);
      }
    };
    item.ondragend = function() { item.style.opacity = "1"; };
    container.appendChild(item);
  });
}

function saveSortedOrder() {
  pushUndo();
  var slots = getAllProjectPageSlots();
  tempSortItemsList.forEach((itemData, idx) => {
    var assignedPage = slots[idx] || slots[slots.length - 1];
    if (!itemData.isBlank && itemData.card) {
      var targetCard = projectState.cards.find(pc => pc.id === itemData.card.id);
      if (targetCard) targetCard.page = assignedPage;
    }
  });
  syncProjectToCloud(); saveAndRender();
}

function showConflictModal(draggedCardIds, targetPageNum, isNewFile) {
  var cm = document.getElementById("conflictModal");
  var d = i18nDict[currentLang] || i18nDict.ja;

  if (!cm) {
    cm = document.createElement("div"); cm.id = "conflictModal"; cm.className = "modal-overlay";
    cm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;";
    cm.innerHTML = `
      <div style="background:#fff;padding:24px;border-radius:8px;width:380px;box-shadow:0 10px 25px rgba(0,0,0,0.2);">
        <h3 style="margin-top:0;font-size:16px;">${d.conflictTitle}</h3>
        <p style="font-size:13px;color:#4a5568;">${d.conflictMsg}</p>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;">
          <button id="conflictShiftBtn" style="padding:10px;background:#3182ce;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">${d.shiftOpt}</button>
          <button id="conflictSwapBtn" style="padding:10px;background:#2b6cb0;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">${d.swapOpt}</button>
          <button id="conflictStackBtn" style="padding:10px;background:#4a5568;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">${d.stackOpt}</button>
        </div>
      </div>
    `;
    document.body.appendChild(cm);
  }

  cm.style.display = "flex"; cm.classList.add("active");

  cm.querySelector("#conflictShiftBtn").onclick = function() { executeConflictResolution("shift", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictSwapBtn").onclick = function() { executeConflictResolution("swap", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictStackBtn").onclick = function() { executeConflictResolution("stack", draggedCardIds, targetPageNum); cm.style.display = "none"; };
}

function executeConflictResolution(mode, draggedCardIds, targetPageNum) {
  pushUndo();
  var targetP = parseInt(targetPageNum, 10);
  var cards = projectState.cards || [];

  if (mode === "stack") {
    draggedCardIds.forEach(id => { var c = cards.find(x => x.id === id); if (c) c.page = targetPageNum; });
  } else if (mode === "swap") {
    var existingCard = cards.find(x => String(x.page) === String(targetPageNum) && !draggedCardIds.includes(x.id));
    var firstDragged = cards.find(x => x.id === draggedCardIds[0]);
    var sourcePage = firstDragged ? firstDragged.page : "枠外";
    if (existingCard) existingCard.page = sourcePage;
    draggedCardIds.forEach(id => { var c = cards.find(x => x.id === id); if (c) c.page = targetPageNum; });
  } else if (mode === "shift") {
    if (!isNaN(targetP)) {
      cards.forEach(c => {
        var pNum = parseInt(c.page, 10);
        if (!isNaN(pNum) && pNum >= targetP && !draggedCardIds.includes(c.id)) { c.page = String(pNum + 1); }
      });
    }
    draggedCardIds.forEach(id => { var c = cards.find(x => x.id === id); if (c) c.page = targetPageNum; });
  }

  syncProjectToCloud(); saveAndRender();
}

function triggerAutoSaveCard() {
  if (!currentEditingCard) return;
  saveModalCardDataToMemory(); syncCardToCloud(currentEditingCard); saveToLocalStorage(); renderGrid();

  var saveBtn = document.getElementById("saveCardBtn") || document.querySelector("button.save-btn");
  if (saveBtn) {
    saveBtn.className = ""; 
    saveBtn.style.cssText = "background:transparent !important; border:none !important; color:#718096 !important; font-size:13px !important; box-shadow:none !important; cursor:default; pointer-events:none; padding:0; display:block; width:100%; text-align:right;";
    saveBtn.innerText = (currentLang === "en") ? "Saving..." : "自動保存中...";
    setTimeout(function() { saveBtn.innerText = (currentLang === "en") ? "✓ Saved" : "✓ 保存完了"; }, 800);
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
  
  translateModal(); renderProjectDropdown(); renderPageSelectOptions(); renderGrid(); updateUndoRedoButtons();
}

function translateModal() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var editM = document.getElementById("editModal");
  if (!editM) return;

  var labels = editM.querySelectorAll("label, div, span, b, h3");
  labels.forEach(l => {
     var t = l.innerText.trim();
     if (t === "タイトル・ファイル名" || t === "Title / Filename") l.innerText = d.cardTitle;
     if (t === "カテゴリ / エリア" || t === "Category") l.innerText = d.category;
     if (t === "ステータス (進行状況)" || t === "Status") l.innerText = d.status;
     if (t === "配置スタイル (重ね/見開き)" || t === "Layout Style") l.innerText = d.layoutStyle;
     if (t === "担当者" || t === "Assignee") l.innerText = d.assignee;
     if (t === "詳細メモ・指示事項" || t === "Memo / Instructions") l.innerText = d.memo;
     if (t === "チャット・コメントスレッド" || t === "Chat / Comments") l.innerText = d.chat;
     if (t === "カードの詳細編集" || t === "Card Details") l.innerText = d.editModalTitle;
  });

  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.innerText = d.deleteCard;
  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) sendBtn.innerText = d.send;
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

function renderPageSelectOptions() {
  var ps = document.getElementById("pageSelect"); if (!ps) return;
  var currentVal = projectState.totalPages || 20;
  ps.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  [16, 20].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P"; if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [24, 28, 32, 36, 40, 48].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planStandard || "(スタンダード)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [52, 60, 64, 100].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planPremium || "(プレミアム)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  
  if (![16,20,24,28,32,36,40,48,52,60,64,100].includes(currentVal)) { var opt = document.createElement("option"); opt.value = currentVal; opt.innerText = currentVal + " P"; opt.selected = true; ps.appendChild(opt); }
  var customOpt = document.createElement("option"); customOpt.value = "__custom__"; customOpt.innerText = d.addCustomPage || "+ カスタムページ数を指定..."; ps.appendChild(customOpt);
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); updateUndoRedoButtons(); }

function renderGrid() {
  renderProjectDropdown(); renderPageSelectOptions(); renderCollaborators();
  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  if (!grid) return;
  grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";
  
  var titleEl = document.getElementById("projectTitle");
  if (titleEl) {
    titleEl.innerText = projectState.title || "新冊子企画";
    titleEl.style.cursor = "pointer";
  }

  var logoEl = document.querySelector(".app-logo, .logo");
  if (logoEl) { logoEl.innerHTML = "<b style='font-size:18px;'>PageLayout</b>"; }

  if (projectState.bgImage) {
    document.body.style.backgroundImage = "url('" + projectState.bgImage + "')";
    document.body.style.backgroundSize = "cover"; document.body.style.backgroundPosition = "center";
  } else { document.body.style.backgroundImage = "none"; }

  var isRight = projectState.binding === "right";
  var honbun = projectState.totalPages - 2;
  var d = i18nDict[currentLang] || i18nDict.ja;
  var pairsData = [];
  
  if (isRight) {
    grid.style.direction = "rtl";
    pairsData.push({ labelL: d.backCover+"(H4)", labelR: d.frontCover+"(H1)", pageL: "H4", pageR: "H1", title: d.coverLabel || "表紙・裏表紙" });
    for (var i = 1; i <= honbun; i += 2) { 
      pairsData.push({ labelL: (i + 1) + " P", labelR: i + " P", pageL: String(i + 1), pageR: String(i), title: i + " - " + (i + 1) + " P" }); 
    }
  } else {
    grid.style.direction = "ltr";
    pairsData.push({ labelL: d.frontCover+"(H1)", labelR: d.backCover+"(H4)", pageL: "H1", pageR: "H4", title: d.coverLabel || "表紙・裏表紙" });
    for (var j = 1; j <= honbun; j += 2) { 
      pairsData.push({ labelL: j + " P", labelR: (j + 1) + " P", pageL: String(j), pageR: String(j + 1), title: j + " - " + (j + 1) + " P" }); 
    }
  }

  pairsData.forEach(function(p) { createPairContainer(grid, p.labelL, p.labelR, p.pageL, p.pageR, p.title); });
  if (wg) { setupDropZone(wg, "枠外"); projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); }); }
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  var container = document.createElement("div"); container.className = "pair-container";
  container.style.direction = "ltr"; 
  var header = document.createElement("div"); header.className = "pair-header"; header.innerText = pairTitle;
  var body = document.createElement("div"); body.className = "pair-body";
  body.appendChild(createPageBox(pageValL, labelL, false)); body.appendChild(createPageBox(pageValR, labelR, false));
  container.appendChild(header); container.appendChild(body); targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText, hasSpread) {
  var box = document.createElement("div"); box.className = "page-box"; box.innerHTML = '<div class="page-label">' + labelText + '</div>';
  setupDropZone(box, pageNum); projectState.cards.filter(function(c) { return c.page === pageNum; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
  return box;
}

function createCardElement(card) {
  var el = document.createElement("div"); el.className = "layout-card"; el.draggable = true; el.id = card.id;
  var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img" alt="サムネイル">') : "";
  var statusColor = getStatusColor(card.status);
  var d = i18nDict[currentLang] || i18nDict.ja;
  var dispStatus = d[card.status] || card.status;
  
  var statusHtml = card.status ? ('<span class="card-badge card-badge-status" style="background-color:' + statusColor + '; color:#fff;">' + dispStatus + '</span>') : "";
  el.innerHTML = imgHtml + '<div class="card-badges-row">' + statusHtml + '</div><div class="card-title">' + card.title + '</div>';
  
  el.addEventListener("dragstart", function(e) { selectedCardIds.clear(); selectedCardIds.add(card.id); e.dataTransfer.setData("text/plain", JSON.stringify(Array.from(selectedCardIds))); });
  el.addEventListener("click", function() { openModal(card); });
  return el;
}

function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);
  element.addEventListener("dragover", function(e) { e.preventDefault(); e.stopPropagation(); });
  element.addEventListener("drop", function(e) {
    e.preventDefault(); e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      var file = e.dataTransfer.files[0]; pushUndo();
      var isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
      var newCardId = "c_" + Date.now();
      var nc = { id: newCardId, title: file.name.replace(/\.[^/.]+$/, ""), page: pageNum, category: isPdf ? "PDF" : "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] };
      
      var existingCards = (projectState.cards || []).filter(c => String(c.page) === String(pageNum));
      projectState.cards.push(nc); saveAndRender();

      uploadCompressedImageToSupabase(file, newCardId).then(function(url) {
        nc.thumbnail = url;
        if (existingCards.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
          showConflictModal([newCardId], pageNum, true);
        } else { syncCardToCloud(nc); saveAndRender(); }
      });
      return;
    }

    var rawData = e.dataTransfer.getData("text/plain"); var draggedIds = [];
    try { draggedIds = JSON.parse(rawData); } catch (err) { if (rawData) draggedIds = [rawData]; }
    if (!draggedIds.length) return;
    
    var existingCardsOnTarget = (projectState.cards || []).filter(c => String(c.page) === String(pageNum) && !draggedIds.includes(c.id));

    if (existingCardsOnTarget.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
      showConflictModal(draggedIds, pageNum, false);
    } else {
      pushUndo(); var targetP = parseInt(pageNum, 10);
      draggedIds.forEach(function(id, idx) {
        var card = projectState.cards.find(function(c) { return c.id === id; });
        if (card) { if (!isNaN(targetP)) card.page = String(targetP + idx); else card.page = pageNum; syncCardToCloud(card); }
      });
      selectedCardIds.clear(); saveAndRender();
    }
  });
}

function openModal(card) {
  currentEditingCard = card; tempThumbnailBase64 = card.thumbnail || ""; tempChatsList = card.chats ? card.chats.slice() : [];
  tempLinksList = card.links ? card.links.slice() : []; tempFilesList = card.files ? card.files.slice() : [];

  var tEl = document.getElementById("editTitle"); if (tEl) tEl.value = card.title || ""; 
  var cEl = document.getElementById("editCategory"); if (cEl) cEl.value = card.category || "";
  var aEl = document.getElementById("editAssignee"); if (aEl) aEl.value = card.assignee || ""; 
  var mEl = document.getElementById("editMemo"); if (mEl) mEl.value = card.memo || ""; 
  
  if (cEl && cEl.closest(".form-group, div")) cEl.closest(".form-group, div").style.display = "none";
  if (aEl && aEl.closest(".form-group, div")) aEl.closest(".form-group, div").style.display = "none";
  
  if (mEl) {
    var memoBox = mEl.parentElement;
    var previewContainer = document.getElementById("memoImagePreviews");
    if (!previewContainer) {
      previewContainer = document.createElement("div"); previewContainer.id = "memoImagePreviews";
      previewContainer.style.cssText = "display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;";
      memoBox.insertBefore(previewContainer, mEl);
    }
    renderMemoImagePreviews();

    mEl.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "#ebf8ff"; };
    mEl.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = ""; };
    mEl.ondrop = function(e) {
      e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "";
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        Array.from(e.dataTransfer.files).forEach(file => {
          if (file.type.startsWith("image/")) {
            uploadCompressedImageToSupabase(file, "file_" + Date.now()).then(function(url) {
              tempFilesList.push(url); card.files = tempFilesList;
              renderMemoImagePreviews(); triggerAutoSaveCard();
            });
          }
        });
      }
    };
  }

  setupLinkAddLogic(card); setupModalImageDropZone(card); setupModalPageNavigation(card);
  var chatUser = document.getElementById("chatUserInput");
  if (chatUser && currentUser) { chatUser.value = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0]; }
  
  populateStatusOptions(card.status || "未設定"); renderChatThread();
  var editM = document.getElementById("editModal"); if (editM) editM.classList.add("active");
  
  document.querySelectorAll("#editModal button").forEach(b => {
    if (b.innerText && (b.innerText.includes("保存する") || b.innerText.includes("Save"))) { b.style.display = "none"; }
  });
}

function showLargeImageModal(imageUrl) {
  var viewer = document.getElementById("imageViewerModal");
  if (!viewer) {
    viewer = document.createElement("div"); viewer.id = "imageViewerModal"; viewer.className = "modal-overlay";
    viewer.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:10000; display:flex; align-items:center; justify-content:center; cursor:zoom-out;";
    viewer.innerHTML = `<div style="position:relative; max-width:90%; max-height:90%;"><img id="largeImageElement" style="max-width:100%; max-height:85vh; object-fit:contain; border-radius:6px; box-shadow:0 4px 20px rgba(0,0,0,0.5);"><span class="close-btn" style="position:absolute; top:-30px; right:-10px; color:#fff; font-size:30px; cursor:pointer;">&times;</span></div>`;
    document.body.appendChild(viewer);
  }
  document.getElementById("largeImageElement").src = imageUrl;
  viewer.style.display = "flex"; viewer.classList.add("active");
}

function renderMemoImagePreviews() {
  var container = document.getElementById("memoImagePreviews"); if (!container) return;
  container.innerHTML = "";
  tempFilesList.forEach((url, idx) => {
    if(!url) return;
    var wrapper = document.createElement("div");
    wrapper.style.cssText = "position:relative; display:inline-block; cursor:pointer;";
    var img = document.createElement("img");
    img.src = url; img.style.cssText = "width:60px; height:60px; object-fit:cover; border-radius:4px; border:1px solid #cbd5e0; transition:transform 0.1s;";
    img.title = "クリックして拡大"; img.onclick = function(e) { e.stopPropagation(); showLargeImageModal(url); };
    
    var delBtn = document.createElement("span"); delBtn.innerText = "×";
    delBtn.style.cssText = "position:absolute; top:-6px; right:-6px; background:#e74c3c; color:#fff; border-radius:50%; width:16px; height:16px; font-size:10px; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:2;";
    delBtn.onclick = function(e) {
      e.stopPropagation(); tempFilesList.splice(idx, 1);
      if(currentEditingCard) currentEditingCard.files = tempFilesList;
      renderMemoImagePreviews(); triggerAutoSaveCard();
    };
    wrapper.appendChild(img); wrapper.appendChild(delBtn); container.appendChild(wrapper);
  });
}

function setupLinkAddLogic(card) {
  var inputs = Array.from(document.querySelectorAll("#editModal input"));
  var linkNameInput = inputs.find(i => i.placeholder && i.placeholder.includes("リンク名"));
  var linkUrlInput = inputs.find(i => i.placeholder && i.placeholder.includes("URL"));
  var addBtn = Array.from(document.querySelectorAll("#editModal button, #editModal .btn")).find(b => b.innerText && (b.innerText.includes("追加") || b.innerText.includes("Add")));

  var listContainer = document.getElementById("linksListContainer");
  if (!listContainer && linkUrlInput) {
    listContainer = document.createElement("div"); listContainer.id = "linksListContainer";
    listContainer.style.cssText = "margin-top:8px; display:flex; flex-direction:column; gap:4px;";
    linkUrlInput.closest(".form-group, div").appendChild(listContainer);
  }

  var renderLinks = function() {
    if (!listContainer) return;
    listContainer.innerHTML = "";
    tempLinksList.forEach((l, idx) => {
      var item = document.createElement("div");
      item.style.cssText = "display:flex; align-items:center; justify-content:space-between; background:#edf2f7; padding:4px 8px; border-radius:4px; font-size:12px;";
      item.innerHTML = `<a href="${l.url}" target="_blank" style="color:#3182ce; text-decoration:underline;">🔗 ${l.title || l.url}</a><span style="color:#e74c3c; cursor:pointer; font-weight:bold; margin-left:8px;">×</span>`;
      item.querySelector("span").onclick = function() { tempLinksList.splice(idx, 1); card.links = tempLinksList; renderLinks(); triggerAutoSaveCard(); };
      listContainer.appendChild(item);
    });
  };

  if (addBtn) {
    addBtn.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var title = linkNameInput ? linkNameInput.value.trim() : ""; var url = linkUrlInput ? linkUrlInput.value.trim() : "";
      if (!url) return; if (!url.startsWith("http")) url = "https://" + url;
      tempLinksList.push({ title: title || url, url: url }); card.links = tempLinksList;
      if (linkNameInput) linkNameInput.value = ""; if (linkUrlInput) linkUrlInput.value = "";
      renderLinks(); triggerAutoSaveCard();
    };
  }
  renderLinks();
}

function renderModalPreviewImage(card) {
  var previewContainer = document.getElementById("thumbPreviewContainer"); if (!previewContainer) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (card && card.thumbnail) { previewContainer.innerHTML = '<img src="' + card.thumbnail + '" style="width:100%; height:100%; object-fit:contain; border-radius:4px; cursor:pointer;" alt="プレビュー" title="クリックして拡大">'; } 
  else { previewContainer.innerHTML = '<span class="thumb-placeholder">' + (d.dropPlaceholder || "画像・PDFをドラッグ＆ドロップ") + '</span>'; }
}

function setupModalImageDropZone(card) {
  var dropzone = document.getElementById("thumbDropzone"); var fileInput = document.getElementById("thumbFileInput");
  if (!dropzone) return;
  renderModalPreviewImage(card);
  dropzone.onclick = function(e) { 
    if(e.target.id === 'removeThumbBtn') return; 
    if(card && card.thumbnail && e.target.tagName === 'IMG') { showLargeImageModal(card.thumbnail); return; }
    if (fileInput) fileInput.click(); 
  };
  if (fileInput) { fileInput.onchange = function(e) { if (e.target.files && e.target.files.length > 0) handleModalFileUpload(e.target.files[0], card); }; }
  dropzone.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "#ebf8ff"; };
  dropzone.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; };
  dropzone.ondrop = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; if (e.dataTransfer.files && e.dataTransfer.files.length > 0) handleModalFileUpload(e.dataTransfer.files[0], card); };
}

function handleModalFileUpload(file, card) {
  uploadCompressedImageToSupabase(file, card.id).then(function(base64Url) { card.thumbnail = base64Url; setupModalImageDropZone(card); triggerAutoSaveCard(); });
}

function getPageSortValue(pageStr) {
  if (!pageStr) return 9999;
  var p = String(pageStr).toUpperCase();
  if (p === "H1" || p === "表紙") return -2; if (p === "H2" || p === "表紙裏") return -1;
  if (p === "H3" || p === "裏表紙裏") return 9997; if (p === "H4" || p === "裏表紙") return 9998;
  if (p === "枠外") return 10000; if (p === "中止") return 10001;
  var num = parseInt(p, 10); return isNaN(num) ? 9999 : num;
}

function setupModalPageNavigation(currentCard) {
  var prevBtn = document.getElementById("prevPageBtn") || document.querySelector(".left-arrow"); 
  var nextBtn = document.getElementById("nextPageBtn") || document.querySelector(".right-arrow");
  var allCards = projectState.cards || [];
  var sortedCards = allCards.slice().sort(function(a, b) { return getPageSortValue(a.page) - getPageSortValue(b.page); });
  var currentIndex = sortedCards.findIndex(function(c) { return c.id === currentCard.id; });
  if (currentIndex === -1) return;
  var len = sortedCards.length; var isRightBinding = projectState.binding === "right";

  if (prevBtn) {
    var newPrev = prevBtn.cloneNode(true); prevBtn.parentNode.replaceChild(newPrev, prevBtn);
    newPrev.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var nextIndex = isRightBinding ? (currentIndex + 1) % len : (currentIndex - 1 + len) % len;
      saveModalCardDataToMemory(); openModal(sortedCards[nextIndex]);
    };
  }
  if (nextBtn) {
    var newNext = nextBtn.cloneNode(true); nextBtn.parentNode.replaceChild(newNext, nextBtn);
    newNext.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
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
  } else {
    var d = i18nDict[currentLang] || i18nDict.ja;
    b.innerHTML = '<span style="font-size:11px;color:#a0aec0;text-align:center;">' + (d.statusUnset==="Unset" ? "No comments" : "コメントなし") + '</span>'; 
  }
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
  targetCard.chats = tempChatsList; targetCard.links = tempLinksList; targetCard.files = tempFilesList;
}

function closeModal() { var editM = document.getElementById("editModal"); if (editM) editM.classList.remove("active"); currentEditingCard = null; }
function deleteModalCard() {
  if (!currentEditingCard) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (confirm(d.confirmDeleteCard || "このカードを削除しますか？")) { deleteCardFromCloud(currentEditingCard.id); projectState.cards = projectState.cards.filter(function(c) { return c.id !== currentEditingCard.id; }); closeModal(); saveAndRender(); }
}

// 🌟 Supabase Edge Functions (send-email) 呼び出し用共通関数
function invokeSendEmailFunction(payload) {
  var client = getSupabaseClient();
  if (!client) {
    console.warn("Supabase client is not initialized.");
    return Promise.resolve({ success: false, error: "Supabase Client 未初期化" });
  }
  return client.functions.invoke('send-email', {
    body: payload
  }).then(function(res) {
    if (res.error) {
      console.error("Edge Function Invoke Error:", res.error);
      return { success: false, error: res.error.message || res.error };
    }
    return res.data || { success: true };
  }).catch(function(err) {
    console.error("Edge Function Call Exception:", err);
    return { success: false, error: err.message || err };
  });
}  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:",
    leftBinding: "Left-to-Right (Catalogs, Pamphlets)", 
    rightBinding: "Right-to-Left (Vertical, Books, Reports)",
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
    save: "Saving...", cancel: "Cancel", sendInvite: "Send Invite",
    frontCover: "Front Cover", backCover: "Back Cover", spreadLabel: "", youOwner: "You (Owner)",
    statusUnset: "Unset", statusRough: "Rough", status1st: "1st Check",
    status2nd: "Revising", statusCheck: "Done", statusDone: "Approved",
    sortModalTitle: "Sort Pages", sortModalDesc: "Drag and drop to reorder pages (including empty pages).",
    sortSaveBtn: "Save Order", emptyPageTitle: "(Empty Page)",
    menuExport: "Export ▾", menuTools: "Tools ▾",
    addNewProj: "+ New Project...", planStandard: "(Standard)",
    planPremium: "(Premium)", addCustomPage: "+ Custom Pages...",
    addCardPrompt: "Enter Card Name:", addCardDefault: "New Card",
    newProjectPrompt: "Enter New Project Name:", newProjectDefault: "New Project",
    renameProjectPrompt: "Change Project Title:", confirmDeleteCard: "Delete this card?",
    conflictTitle: "Conflict Resolution",
    conflictMsg: "There is already a card on this page.",
    shiftOpt: "Shift remaining pages", swapOpt: "Swap card locations",
    stackOpt: "Stack together"
  }
};

var currentLang = "ja";

var defaultCustomStatuses = [
  { name: "未設定", color: "#a0aec0" }, { name: "ラフ", color: "#f1c40f" },
  { name: "初校", color: "#3498db" }, { name: "再校", color: "#e74c3c" },
  { name: "責了", color: "#2ecc71" }, { name: "校了", color: "#9b59b6" }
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
var tempSortItemsList = []; var draggedSortIndex = null;

document.addEventListener("DOMContentLoaded", function() {
  loadFromLocalStorage();
  
  document.querySelectorAll(".dropdown-menu").forEach(m => m.remove());
  document.querySelectorAll("span, i, a, div").forEach(e => {
    if (e.innerText && e.innerText.trim() === "✏️") e.remove();
  });

  initEvents(); 
  initModalBackdropEvents();
  updateUndoRedoButtons(); 

  var client = getSupabaseClient();
  if (client) {
    client.auth.onAuthStateChange(function(event, session) {
      if (session && session.user) {
        currentUser = session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
      } else if (event === 'SIGNED_OUT' || (!session && !window.location.hash.includes('access_token'))) {
        showLoginModal(); saveAndRender();
      }
    });
    client.auth.getSession().then(function(res) {
      if (res.data && res.data.session) {
        currentUser = res.data.session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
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
  document.addEventListener("click", function(e) {
    if (e.target.classList.contains("modal-backdrop") || e.target.classList.contains("modal-overlay") || e.target.id === "inviteModal" || e.target.id === "sortModal" || e.target.id === "editModal" || e.target.id === "imageViewerModal" || e.target.id === "conflictModal") {
      e.target.classList.remove("active"); e.target.style.display = "none";
      if(e.target.id === "editModal") currentEditingCard = null;
    }
    if (e.target.closest(".close-btn") || e.target.closest(".modal-close") || e.target.innerText === "×" || e.target.innerText === "✖") {
      var modal = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (modal) { modal.classList.remove("active"); modal.style.display = "none"; if(modal.id === "editModal") currentEditingCard = null; }
    }
    if (e.target.innerText && e.target.innerText.includes("キャンセル")) {
      var m = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (m) { m.classList.remove("active"); m.style.display = "none"; }
    }
  });
}

function showLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.add("active"); lm.style.display = "flex"; } }
function hideLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.remove("active"); lm.style.display = "none"; } }

function initAuthEvents() { /* 認証初期化 */ }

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
      if (p.collaborators) {
        try { projectState.collaborators = typeof p.collaborators === 'string' ? JSON.parse(p.collaborators) : p.collaborators; } catch(e){}
      }
      if (p.custom_statuses) {
        try { projectState.customStatuses = typeof p.custom_statuses === 'string' ? JSON.parse(p.custom_statuses) : p.custom_statuses; } catch(e){}
      }
    }
    return client.from('cards').select('*').eq('project_id', projectState.id).then(function(cRes) {
      if (cRes.data && cRes.data.length > 0) {
        var localCards = projectState.cards || [];
        projectState.cards = cRes.data.map(function(c) {
          var existing = localCards.find(function(lc) { return lc.id === c.id; }) || {};
          
          var parsedFiles = c.files || [];
          var parsedLinks = c.links || [];
          var parsedChats = c.chats || [];
          if (typeof c.files === 'string') try { parsedFiles = JSON.parse(c.files); } catch(e){}
          if (typeof c.links === 'string') try { parsedLinks = JSON.parse(c.links); } catch(e){}
          if (typeof c.chats === 'string') try { parsedChats = JSON.parse(c.chats); } catch(e){}

          return {
            id: c.id, title: c.title || existing.title || "無題", page: c.page || existing.page || "枠外", 
            category: c.category || existing.category || "未設定", status: c.status || existing.status || "未設定",
            layoutType: c.layout_type || existing.layoutType || "normal", assignee: c.assignee || existing.assignee || "", 
            memo: c.memo || existing.memo || "", thumbnail: c.thumbnail_url || existing.thumbnail || "",
            files: parsedFiles, links: parsedLinks, chats: parsedChats
          };
        });
      }
    });
  }).catch(function(err){ console.warn("Cloud Fetch Warn:", err); });
}

function subscribeToCloudChanges() {
  var client = getSupabaseClient(); if (!client) return;
  client.removeAllChannels();
  client.channel('realtime_all_' + projectState.id).on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() { 
    fetchProjectAndCardsFromCloud().then(function() { 
      saveAndRender(); 
      if(currentEditingCard) {
        var updatedCard = projectState.cards.find(c => c.id === currentEditingCard.id);
        if(updatedCard) {
          tempFilesList = updatedCard.files || [];
          tempLinksList = updatedCard.links || [];
          renderMemoImagePreviews();
        }
      }
    }); 
  }).subscribe();
}

function syncAllCardsToCloudWithDetails() {
  var client = getSupabaseClient(); if (!client) return Promise.resolve({ success: false });
  var uId = currentUser ? currentUser.id : "43845eac-f74e-a47b-a56c-e2c6547a8b37";

  return client.from('projects').upsert({ 
    id: projectState.id, user_id: uId, title: projectState.title, total_pages: projectState.totalPages, 
    binding: projectState.binding, bg_image: projectState.bgImage,
    collaborators: projectState.collaborators || [],
    custom_statuses: projectState.customStatuses || defaultCustomStatuses
  }).then(function(pRes) {
    if (pRes.error) console.warn("Project Sync Error:", pRes.error.message);
    if (!projectState.cards || projectState.cards.length === 0) return { success: true };
    var cardRecords = projectState.cards.map(function(c) { 
      return { 
        id: c.id, project_id: projectState.id, title: c.title || "無題", 
        page: String(c.page || "枠外"), status: c.status || "未設定",
        memo: c.memo || "", thumbnail_url: c.thumbnail || "",
        files: c.files || [],
        links: c.links || [],
        chats: c.chats || []
      }; 
    });
    return client.from('cards').upsert(cardRecords).then(function(cRes) {
      if (cRes.error) console.warn("Cards Sync Error:", cRes.error.message);
      return { success: true }; 
    }).catch(function(){});
  }).catch(function(){});
}

function syncProjectToCloud() { syncAllCardsToCloudWithDetails(); }
function syncCardToCloud(c) { syncAllCardsToCloudWithDetails(); }
function deleteCardFromCloud(id) { var client = getSupabaseClient(); if (client) client.from('cards').delete().eq('id', id).catch(function(){}); }

function processFileToFastThumbnail(file, maxPx, quality, cb) {
  if (!file) return cb("");
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var cv = document.createElement("canvas"); 
      var w = img.width, h = img.height;
      if (w > maxPx || h > maxPx) {
        if (w > h) { h = Math.round(h * maxPx / w); w = maxPx; }
        else { w = Math.round(w * maxPx / h); h = maxPx; }
      }
      cv.width = w; cv.height = h;
      var ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      cb(cv.toDataURL("image/jpeg", quality));
    };
    img.onerror = function() { cb(""); };
    img.src = e.target.result;
  };
  reader.onerror = function() { cb(""); };
  reader.readAsDataURL(file);
}

function uploadCompressedImageToSupabase(file, cardId) {
  return new Promise(function(resolve) { processFileToFastThumbnail(file, 800, 0.65, function(base64) { resolve(base64); }); });
}

function getStatusList() { return projectState.customStatuses || defaultCustomStatuses; }

function getStatusColor(statusName) {
  var list = getStatusList();
  var found = list.find(function(s) { return (typeof s === 'object') ? (s.name === statusName) : (s === statusName); });
  if (found && typeof found === 'object' && found.color) return found.color;
  return "#718096";
}

function populateStatusOptions(selVal) {
  var s = document.getElementById("editStatus"); if (!s) return;
  s.innerHTML = "";
  var list = getStatusList();
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  list.forEach(function(stObj) {
    var name = typeof stObj === 'object' ? stObj.name : stObj;
    var o = document.createElement("option"); o.value = name; o.innerText = d[name] || name;
    if (name === selVal) o.selected = true; s.appendChild(o);
  });

  var addOpt = document.createElement("option");
  addOpt.value = "__add_new_status__";
  addOpt.innerText = "+ 新規ステータス追加...";
  s.appendChild(addOpt);

  var currentColor = getStatusColor(selVal);
  s.style.backgroundColor = (selVal === "未設定") ? "#fff" : currentColor;
  s.style.color = (selVal === "未設定") ? "#2d3748" : "#fff";
  s.style.fontWeight = "bold";

  var existingPalette = document.getElementById("miniColorPalette");
  if(existingPalette) existingPalette.remove();

  var palette = document.createElement("div");
  palette.id = "miniColorPalette";
  palette.style.cssText = "display:flex; flex-wrap:wrap; width:220px; gap:6px; margin-top:8px;";
  
  var colors = ["#2ecc71", "#f1c40f", "#f39c12", "#ff6b81", "#a29bfe", "#54a0ff", "#48dbfb", "#8dc63f", "#e056fd", "#7f8c8d"];

  colors.forEach(function(c) {
    var dot = document.createElement("div");
    dot.style.cssText = "width:32px; height:24px; border-radius:4px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:bold; background-color:" + c + "; transition:transform 0.1s;";
    
    if (c === currentColor && selVal !== "未設定") {
      dot.innerHTML = "✓";
      dot.style.boxShadow = "0 0 0 2px #fff, 0 0 0 2px " + c;
    }
    
    dot.onclick = function(e) {
      e.stopPropagation();
      if(selVal === "未設定") return;
      
      var stList = getStatusList().map(x => typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x));
      var st = stList.find(x => x.name === selVal);
      if(st) { st.color = c; } 
      else { stList.push({ name: selVal, color: c }); }
      
      projectState.customStatuses = stList;
      syncProjectToCloud();
      populateStatusOptions(selVal); 
      saveAndRender(); 
      triggerAutoSaveCard();
    };
    dot.onmouseover = function() { dot.style.transform = "scale(1.1)"; };
    dot.onmouseout = function() { dot.style.transform = "scale(1)"; };
    palette.appendChild(dot);
  });
  
  s.parentNode.appendChild(palette);
}

function pushUndo() { undoStack.push(JSON.stringify(projectState)); redoStack = []; updateUndoRedoButtons(); }
function performUndo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(undoStack.pop());
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}
function performRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(redoStack.pop());
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}

function updateUndoRedoButtons() {
  var allBtns = Array.from(document.querySelectorAll("button, .btn, span, a, div"));
  var uBtn = document.getElementById("undoBtn") || allBtns.find(b => b.innerText && b.innerText.includes("戻る"));
  var rBtn = document.getElementById("redoBtn") || allBtns.find(b => b.innerText && b.innerText.includes("進む"));
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (uBtn) {
    uBtn.id = "undoBtn"; uBtn.innerText = d.undo + " (" + undoStack.length + ")"; uBtn.onclick = performUndo;
    if (undoStack.length > 0) { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold; margin-right:8px;"; } 
    else { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default; margin-right:8px;"; }
  }
  if (rBtn) {
    rBtn.id = "redoBtn"; rBtn.innerText = d.redo + " (" + redoStack.length + ")"; rBtn.onclick = performRedo;
    if (redoStack.length > 0) { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold;"; } 
    else { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default;"; }
  }
}

function exportToPdf() { window.print(); }
function exportToJpg() {
  var grid = document.getElementById("daiwariGrid") || document.body;
  if (window.html2canvas) {
    html2canvas(grid).then(function(canvas) {
      var link = document.createElement('a');
      link.download = (projectState.title || 'PageLayout') + '.jpg';
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
    });
  } else { window.print(); }
}

function toggleDropdownPopover(targetBtn, menuType) {
  var existing = document.getElementById("activeDropdownPopover");
  if (existing) {
    var same = existing.dataset.type === menuType;
    existing.remove();
    if (same) return;
  }

  var rect = targetBtn.getBoundingClientRect();
  var menu = document.createElement("div");
  menu.id = "activeDropdownPopover";
  menu.dataset.type = menuType;
  menu.style.cssText = `position:fixed; top:${rect.bottom + 4}px; left:${rect.left}px; background:#fff; border:1px solid #cbd5e0; border-radius:8px; box-shadow:0 10px 25px rgba(0,0,0,0.15); z-index:10000; display:flex; flex-direction:column; min-width:160px; overflow:hidden; padding:4px 0;`;

  var d = i18nDict[currentLang] || i18nDict.ja;
  var items = [
    { label: "📄 " + d.exportPdf, action: exportToPdf },
    { label: "🖼️ " + d.exportJpg, action: exportToJpg },
    { label: "💾 " + d.exportJson, action: exportProjectJson },
    { label: "📂 " + d.importJson, action: importProjectJson }
  ];

  items.forEach(it => {
    var row = document.createElement("div");
    row.style.cssText = "padding:10px 16px; font-size:13px; color:#2d3748; cursor:pointer; transition:background 0.1s;";
    row.innerText = it.label;
    row.onmouseover = function() { row.style.background = "#ebf8ff"; };
    row.onmouseout = function() { row.style.background = "#fff"; };
    row.onclick = function(e) {
      e.stopPropagation();
      menu.remove();
      it.action();
    };
    menu.appendChild(row);
  });

  document.body.appendChild(menu);
}

function exportProjectJson() {
  var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectState, null, 2));
  var downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", (projectState.title || "pagelayout") + ".json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function importProjectJson() {
  var fileInput = document.createElement("input");
  fileInput.type = "file"; fileInput.accept = ".json";
  fileInput.onchange = function(e) {
    if (e.target.files && e.target.files[0]) {
      var reader = new FileReader();
      reader.onload = function(evt) {
        try {
          var imported = JSON.parse(evt.target.result);
          if (imported && imported.id) {
            pushUndo();
            projectState = imported;
            syncProjectToCloud();
            saveAndRender();
            alert("JSONファイルからプロジェクトを復元しました！");
          }
        } catch(err) { alert("JSONファイルの読み込みに失敗しました。"); }
      };
      reader.readAsText(e.target.files[0]);
    }
  };
  fileInput.click();
}

function renameCurrentProject() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var newTitle = prompt(d.renameProjectPrompt || "プロジェクト名を変更:", projectState.title || "新冊子企画");
  if (newTitle && newTitle.trim()) {
    pushUndo();
    projectState.title = newTitle.trim();
    syncProjectToCloud();
    saveAndRender();
  }
}

// 🌟 メンバー招待送信 & 自動追加関数
async function sendInviteEmail(email, message) {
  if (!email || !email.includes("@")) return alert("有効なメールアドレスを入力してください。");

  // 現在選択されているプロジェクト名を取得
  var currentProjectName = document.querySelector('#projectSelect option:checked')?.text 
    || projectState?.title 
    || 'new test';

  var im = document.getElementById("inviteModal");
  if (im) { im.style.display = "none"; im.classList.remove("active"); }

  // 1. Supabase Edge Function で招待メールを送信
  var res = await invokeSendEmailFunction({
    to_email: email,
    type: 'invite',
    project_name: currentProjectName,
    html: message ? `<p>${message}</p>` : undefined
  });

  if (res && res.error) {
    console.error('招待メール送信エラー:', res.error);
    alert('招待メール送信エラー: ' + (res.error.message || res.error));
  } else {
    alert('招待メールを送信しました！');

    // 2. 共同編集メンバー枠に自動で追加する処理
    pushUndo();
    if (!projectState.collaborators) {
      projectState.collaborators = [];
    }
    var existingIndex = projectState.collaborators.findIndex(c => c.email === email);
    if (existingIndex === -1) {
      var defaultName = email.split('@')[0];
      projectState.collaborators.push({
        email: email,
        name: defaultName
      });
      syncProjectToCloud();
      saveAndRender();
    }
  }
}

// 🌟 共同編集メンバー一覧の表示・名前変更・削除機能
function renderCollaborators() {
  var memberListContainer = document.getElementById("memberList");
  if (!memberListContainer) return;
  memberListContainer.innerHTML = "";

  var collabs = projectState.collaborators || [];
  if (collabs.length === 0) {
    collabs = [{ email: "owner@co.com", name: "あなた (作成者)" }];
    projectState.collaborators = collabs;
  }

  collabs.forEach(function(member, index) {
    var tag = document.createElement("div");
    tag.className = "member-tag";
    tag.style.cssText = "background:#e6f7ff; color:#0079bf; font-weight:bold; font-size:12px; padding:4px 10px; border-radius:12px; border:1px solid #bae7ff; display:inline-flex; align-items:center; gap:6px; cursor:pointer; margin-right:6px; margin-bottom:6px;";
    
    var nameSpan = document.createElement("span");
    nameSpan.innerText = "👤 " + (member.name || member.email);
    nameSpan.title = "クリックして名前を変更";
    nameSpan.onclick = function() {
      var newName = prompt("メンバーの名前を変更:", member.name || member.email);
      if (newName && newName.trim() !== "") {
        pushUndo();
        member.name = newName.trim();
        syncProjectToCloud();
        saveAndRender();
      }
    };

    var removeBtn = document.createElement("button");
    removeBtn.className = "remove-member-btn";
    removeBtn.innerText = "×";
    removeBtn.title = "メンバーを削除";
    removeBtn.style.cssText = "color:#ff4757; border:none; background:none; font-weight:bold; cursor:pointer; font-size:12px; margin-left:4px;";
    removeBtn.onclick = function(e) {
      e.stopPropagation();
      if (confirm("「" + (member.name || member.email) + "」を共同編集メンバーから削除しますか？")) {
        pushUndo();
        projectState.collaborators.splice(index, 1);
        syncProjectToCloud();
        saveAndRender();
      }
    };

    tag.appendChild(nameSpan);
    tag.appendChild(removeBtn);
    memberListContainer.appendChild(tag);
  });
}

function initEvents() {
  var langSel = document.getElementById("langSelect");
  if (langSel) langSel.addEventListener("change", function(e) { applyLanguage(e.target.value); });

  var ps = document.getElementById("projectSelect");
  if (ps) {
    ps.addEventListener("change", function(e) {
      if (e.target.value === "__add_new_project__") {
        var d = i18nDict[currentLang] || i18nDict.ja;
        var pTitle = prompt(d.newProjectPrompt || "新プロジェクト名を入力してください:", d.newProjectDefault || "新冊子企画");
        if (pTitle && pTitle.trim() !== "") {
          var newProj = { id: "proj_" + Date.now(), title: pTitle.trim(), totalPages: 20, binding: "right", bgImage: "", collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: defaultCustomStatuses.slice(), cards: [] };
          allProjectsStore.projects.push(newProj); allProjectsStore.currentProjectId = newProj.id; projectState = newProj; syncProjectToCloud(); saveAndRender();
        } else { ps.value = allProjectsStore.currentProjectId; }
      } else {
        allProjectsStore.currentProjectId = e.target.value; projectState = allProjectsStore.projects.find(function(p) { return p.id === e.target.value; }) || allProjectsStore.projects[0];
        fetchProjectAndCardsFromCloud(); saveAndRender();
      }
    });
  }

  var bindSel = document.getElementById("bindingSelect");
  if (bindSel) {
    var d = i18nDict[currentLang] || i18nDict.ja;
    if(bindSel.options && bindSel.options.length >= 2) {
      bindSel.options[0].text = d.rightBinding;
      bindSel.options[1].text = d.leftBinding;
    }
    bindSel.addEventListener("change", function(e) { pushUndo(); projectState.binding = e.target.value; syncProjectToCloud(); saveAndRender(); });
  }

  var pageSel = document.getElementById("pageSelect");
  if (pageSel) pageSel.addEventListener("change", function(e) {
    if (e.target.value === "__custom__") {
      var val = parseInt(prompt("総ページ数を入力してください (例: 120)", projectState.totalPages), 10);
      if (!isNaN(val) && val > 0) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); } else { e.target.value = projectState.totalPages; }
    } else {
      var val = parseInt(e.target.value, 10);
      if (!isNaN(val)) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); }
    }
  });

  document.addEventListener("click", function(e) {
    var target = e.target;
    var elem = target.closest("button, .btn, div, span, a");
    var txt = elem ? (elem.innerText || "").trim() : "";
    var elemId = elem ? elem.id : "";

    if (target.id === "projectTitle" || target.classList.contains("edit-project-title")) {
      renameCurrentProject();
      return;
    }

    if (txt.includes("順序変更") || elemId === "openSortModalBtn" || elemId === "sortModalBtn") {
      e.preventDefault(); e.stopPropagation();
      createAndShowSortModal();
      return;
    }

    if (txt.includes("書き出し") || txt.includes("保存 ▾") || txt.includes("Export")) {
      e.preventDefault(); e.stopPropagation();
      toggleDropdownPopover(elem, "export");
      return;
    }

    if (elemId === "sendInviteSubmitBtn" || txt.includes("招待メール送信") || txt.includes("Send Invite")) {
      e.preventDefault(); e.stopPropagation();
      var im = document.getElementById("inviteModal");
      if (im) {
        var emailInput = im.querySelector("input[type='email']") || im.querySelector("#inviteEmailInput");
        var msgInput = im.querySelector("textarea") || im.querySelector("#inviteMsgInput");
        sendInviteEmail(emailInput ? emailInput.value : "", msgInput ? msgInput.value : "");
      }
      return;
    }

    if (!target.closest("#activeDropdownPopover")) {
      var pop = document.getElementById("activeDropdownPopover");
      if(pop) pop.remove();
    }
  });

  document.addEventListener("click", function(e) {
    if(e.target.innerText && (e.target.innerText.includes("メンバー招待") || e.target.innerText.includes("Invite"))) {
      var im = document.getElementById("inviteModal");
      if (!im) {
        im = document.createElement("div"); im.id = "inviteModal"; im.className = "modal-overlay";
        im.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
        im.innerHTML = `<div style="background:#fff;padding:24px;border-radius:8px;width:350px;">
          <div style="display:flex;justify-content:space-between;margin-bottom:16px;"><b>✉️ 共同編集メンバー招待</b><span class="close-btn" style="cursor:pointer;font-size:20px;">✖</span></div>
          <input type="email" id="inviteEmailInput" placeholder="メールアドレス" style="width:100%;padding:8px;margin-bottom:12px;box-sizing:border-box;">
          <textarea id="inviteMsgInput" placeholder="台割の共同編集をお願いします！" style="width:100%;height:60px;padding:8px;margin-bottom:12px;box-sizing:border-box;border:1px solid #ccc;border-radius:4px;"></textarea>
          <button id="sendInviteSubmitBtn" style="width:100%;padding:10px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;">招待メール送信</button>
        </div>`;
        document.body.appendChild(im);
      }
      im.classList.add("active"); im.style.display = "flex";
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
    }
    if(e.target.innerText && (e.target.innerText.includes("背景変更") || e.target.innerText.includes("Change BG"))) {
      var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove();
      var fileInput = document.createElement("input");
      fileInput.type = "file"; fileInput.accept = "image/*";
      fileInput.onchange = function(evt) {
        if(evt.target.files && evt.target.files.length > 0) {
          uploadCompressedImageToSupabase(evt.target.files[0], "bg_" + Date.now()).then(function(url) { projectState.bgImage = url; syncProjectToCloud(); saveAndRender(); });
        }
      };
      fileInput.click();
    }
  });

  var addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", function() {
      var d = i18nDict[currentLang] || i18nDict.ja;
      var t = prompt(d.addCardPrompt || "カード名を入力してください:", d.addCardDefault || "新規カード");
      if (t) { pushUndo(); var nc = { id: "c_" + Date.now(), title: t, page: "枠外", category: "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] }; projectState.cards.push(nc); syncCardToCloud(nc); saveAndRender(); }
    });
  }

  var editSt = document.getElementById("editStatus");
  if (editSt) {
    editSt.addEventListener("change", function(e) { 
      if (e.target.value === "__add_new_status__") {
        var newName = prompt("新しいステータス名を入力してください:");
        if (newName && newName.trim()) {
           var list = getStatusList().map(x => typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x));
           list.push({ name: newName.trim(), color: "#3498db" });
           projectState.customStatuses = list; 
           syncProjectToCloud(); 
           populateStatusOptions(newName.trim());
           if(currentEditingCard) { currentEditingCard.status = newName.trim(); triggerAutoSaveCard(); }
        } else { populateStatusOptions(currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定"); }
      } else {
        triggerAutoSaveCard(); 
        populateStatusOptions(e.target.value); 
      }
    });
  }

  ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener("input", triggerAutoSaveCard); el.addEventListener("change", triggerAutoSaveCard); }
  });

  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) {
    sendBtn.addEventListener("click", function() {
      if (!currentEditingCard) return;
      var u = document.getElementById("chatUserInput").value.trim() || "担当者";
      var m = document.getElementById("chatMsgInput").value.trim();
      if (!m) return;
      var d = new Date(); var timeStr = (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + String(d.getMinutes()).padStart(2, '0');
      
      tempChatsList.push({ user: u, msg: m, time: timeStr });
      document.getElementById("chatMsgInput").value = ""; 
      renderChatThread(); triggerAutoSaveCard();

      // カード更新・コメント投稿時の通知メール送信
      invokeSendEmailFunction({
        type: 'update',
        project_name: projectState.title || "新冊子企画",
        title: currentEditingCard.title || "無題",
        recipient: currentUser ? currentUser.email : undefined,
        html: `<p><strong>${u}</strong> さんよりコメントが追加されました:</p><blockquote style="background:#f4f5f7;padding:8px 12px;border-left:4px solid #0066cc;">${m}</blockquote>`
      });
    });
  }

  var mClose = document.getElementById("modalCloseBtn");
  if (mClose) mClose.addEventListener("click", closeModal);
  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.addEventListener("click", deleteModalCard);
}

function getAllProjectPageSlots() {
  var pages = [];
  pages.push("H1");
  var honbun = projectState.totalPages - 2;
  for (var i = 1; i <= honbun; i++) {
    pages.push(String(i));
  }
  pages.push("H4");
  return pages;
}

function createAndShowSortModal() {
  var sm = document.getElementById("sortModal");
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (!sm) {
    sm = document.createElement("div"); sm.id = "sortModal"; sm.className = "modal-overlay";
    document.body.appendChild(sm);
  }

  sm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
  
  sm.innerHTML = `
    <div style="background:#fff;padding:24px;border-radius:8px;width:420px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 10px 25px rgba(0,0,0,0.2);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3 id="sortTitle" style="margin:0;font-size:16px;">${d.sortModalTitle}</h3>
        <button class="close-btn" style="border:none;background:none;font-size:24px;cursor:pointer;color:#a0aec0;">&times;</button>
      </div>
      <p id="sortDesc" style="font-size:12px;color:#718096;margin-top:0;">${d.sortModalDesc}</p>
      <div id="sortItemsContainer" style="flex:1;overflow-y:auto;border:1px solid #e2e8f0;border-radius:6px;padding:8px;background:#f7fafc;display:flex;flex-direction:column;"></div>
      <div style="margin-top:16px;text-align:right;">
        <button id="saveSortBtn" style="padding:10px 20px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;">${d.sortSaveBtn}</button>
      </div>
    </div>
  `;

  sm.querySelector(".close-btn").onclick = function() { sm.style.display = "none"; sm.classList.remove("active"); };
  sm.querySelector("#saveSortBtn").onclick = function() { saveSortedOrder(); sm.style.display = "none"; sm.classList.remove("active"); };

  sm.style.display = "flex";
  sm.classList.add("active");
  renderSortItems();
}

function renderSortItems() {
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  
  var slots = getAllProjectPageSlots();
  var itemsList = [];

  slots.forEach(function(pageVal) {
    var cardsOnPage = (projectState.cards || []).filter(c => String(c.page) === pageVal);
    if (cardsOnPage.length > 0) {
      cardsOnPage.forEach(c => { itemsList.push({ pageVal: pageVal, card: c, isBlank: false }); });
    } else {
      itemsList.push({ pageVal: pageVal, card: null, isBlank: true });
    }
  });

  tempSortItemsList = itemsList;
  renderSortItemsWithArray(tempSortItemsList);
}

function renderSortItemsWithArray(arr) {
  tempSortItemsList = arr;
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;

  arr.forEach(function(itemData, index) {
    var item = document.createElement("div");
    item.draggable = true;
    item.style.cssText = "padding:10px;margin-bottom:6px;background:#fff;border:1px solid #cbd5e0;border-radius:6px;cursor:grab;display:flex;align-items:center;gap:12px;box-shadow:0 1px 2px rgba(0,0,0,0.05);";
    
    var pageLabel = itemData.pageVal === "H1" ? d.frontCover+"(H1)" : (itemData.pageVal === "H4" ? d.backCover+"(H4)" : itemData.pageVal + "P");

    if (!itemData.isBlank && itemData.card) {
      var thumb = itemData.card.thumbnail ? `<img src="${itemData.card.thumbnail}" style="width:36px;height:36px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;">` : `<div style="width:36px;height:36px;background:#edf2f7;border-radius:4px;border:1px solid #e2e8f0;"></div>`;
      item.innerHTML = `<div style="color:#a0aec0;font-size:18px;">☰</div>${thumb}<div style="flex:1;font-size:13px;font-weight:500;">${itemData.card.title || "無題"} <span style="color:#3182ce;font-weight:bold;margin-left:8px;">(${pageLabel})</span></div>`;
    } else {
      var emptyThumb = `<div style="width:36px;height:36px;background:#f7fafc;border:1px dashed #cbd5e0;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#a0aec0;font-size:10px;">白紙</div>`;
      item.innerHTML = `<div style="color:#a0aec0;font-size:18px;">☰</div>${emptyThumb}<div style="flex:1;font-size:13px;color:#a0aec0;">${d.emptyPageTitle || "(空白ページ)"} <span style="color:#718096;font-weight:bold;margin-left:8px;">(${pageLabel})</span></div>`;
    }

    item.ondragstart = function(e) { draggedSortIndex = index; item.style.opacity = "0.4"; };
    item.ondragover = function(e) { e.preventDefault(); item.style.borderTop = "3px solid #3182ce"; };
    item.ondragleave = function(e) { item.style.borderTop = "1px solid #cbd5e0"; };
    item.ondrop = function(e) {
      e.preventDefault(); item.style.borderTop = "1px solid #cbd5e0";
      if (draggedSortIndex !== null && draggedSortIndex !== index) {
        var draggedItem = tempSortItemsList.splice(draggedSortIndex, 1)[0];
        tempSortItemsList.splice(index, 0, draggedItem);
        renderSortItemsWithArray(tempSortItemsList);
      }
    };
    item.ondragend = function() { item.style.opacity = "1"; };
    container.appendChild(item);
  });
}

function saveSortedOrder() {
  pushUndo();
  var slots = getAllProjectPageSlots();
  tempSortItemsList.forEach((itemData, idx) => {
    var assignedPage = slots[idx] || slots[slots.length - 1];
    if (!itemData.isBlank && itemData.card) {
      var targetCard = projectState.cards.find(pc => pc.id === itemData.card.id);
      if (targetCard) targetCard.page = assignedPage;
    }
  });
  syncProjectToCloud(); saveAndRender();
}

function showConflictModal(draggedCardIds, targetPageNum, isNewFile) {
  var cm = document.getElementById("conflictModal");
  var d = i18nDict[currentLang] || i18nDict.ja;

  if (!cm) {
    cm = document.createElement("div"); cm.id = "conflictModal"; cm.className = "modal-overlay";
    cm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;";
    cm.innerHTML = `
      <div style="background:#fff;padding:24px;border-radius:8px;width:380px;box-shadow:0 10px 25px rgba(0,0,0,0.2);">
        <h3 style="margin-top:0;font-size:16px;">${d.conflictTitle}</h3>
        <p style="font-size:13px;color:#4a5568;">${d.conflictMsg}</p>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;">
          <button id="conflictShiftBtn" style="padding:10px;background:#3182ce;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">${d.shiftOpt}</button>
          <button id="conflictSwapBtn" style="padding:10px;background:#2b6cb0;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">${d.swapOpt}</button>
          <button id="conflictStackBtn" style="padding:10px;background:#4a5568;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">${d.stackOpt}</button>
        </div>
      </div>
    `;
    document.body.appendChild(cm);
  }

  cm.style.display = "flex"; cm.classList.add("active");

  cm.querySelector("#conflictShiftBtn").onclick = function() { executeConflictResolution("shift", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictSwapBtn").onclick = function() { executeConflictResolution("swap", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictStackBtn").onclick = function() { executeConflictResolution("stack", draggedCardIds, targetPageNum); cm.style.display = "none"; };
}

function executeConflictResolution(mode, draggedCardIds, targetPageNum) {
  pushUndo();
  var targetP = parseInt(targetPageNum, 10);
  var cards = projectState.cards || [];

  if (mode === "stack") {
    draggedCardIds.forEach(id => { var c = cards.find(x => x.id === id); if (c) c.page = targetPageNum; });
  } else if (mode === "swap") {
    var existingCard = cards.find(x => String(x.page) === String(targetPageNum) && !draggedCardIds.includes(x.id));
    var firstDragged = cards.find(x => x.id === draggedCardIds[0]);
    var sourcePage = firstDragged ? firstDragged.page : "枠外";
    if (existingCard) existingCard.page = sourcePage;
    draggedCardIds.forEach(id => { var c = cards.find(x => x.id === id); if (c) c.page = targetPageNum; });
  } else if (mode === "shift") {
    if (!isNaN(targetP)) {
      cards.forEach(c => {
        var pNum = parseInt(c.page, 10);
        if (!isNaN(pNum) && pNum >= targetP && !draggedCardIds.includes(c.id)) { c.page = String(pNum + 1); }
      });
    }
    draggedCardIds.forEach(id => { var c = cards.find(x => x.id === id); if (c) c.page = targetPageNum; });
  }

  syncProjectToCloud(); saveAndRender();
}

function triggerAutoSaveCard() {
  if (!currentEditingCard) return;
  saveModalCardDataToMemory(); syncCardToCloud(currentEditingCard); saveToLocalStorage(); renderGrid();

  var saveBtn = document.getElementById("saveCardBtn") || document.querySelector("button.save-btn");
  if (saveBtn) {
    saveBtn.className = ""; 
    saveBtn.style.cssText = "background:transparent !important; border:none !important; color:#718096 !important; font-size:13px !important; box-shadow:none !important; cursor:default; pointer-events:none; padding:0; display:block; width:100%; text-align:right;";
    saveBtn.innerText = (currentLang === "en") ? "Saving..." : "自動保存中...";
    setTimeout(function() { saveBtn.innerText = (currentLang === "en") ? "✓ Saved" : "✓ 保存完了"; }, 800);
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
  
  translateModal(); renderProjectDropdown(); renderPageSelectOptions(); renderGrid(); updateUndoRedoButtons();
}

function translateModal() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var editM = document.getElementById("editModal");
  if (!editM) return;

  var labels = editM.querySelectorAll("label, div, span, b, h3");
  labels.forEach(l => {
     var t = l.innerText.trim();
     if (t === "タイトル・ファイル名" || t === "Title / Filename") l.innerText = d.cardTitle;
     if (t === "カテゴリ / エリア" || t === "Category") l.innerText = d.category;
     if (t === "ステータス (進行状況)" || t === "Status") l.innerText = d.status;
     if (t === "配置スタイル (重ね/見開き)" || t === "Layout Style") l.innerText = d.layoutStyle;
     if (t === "担当者" || t === "Assignee") l.innerText = d.assignee;
     if (t === "詳細メモ・指示事項" || t === "Memo / Instructions") l.innerText = d.memo;
     if (t === "チャット・コメントスレッド" || t === "Chat / Comments") l.innerText = d.chat;
     if (t === "カードの詳細編集" || t === "Card Details") l.innerText = d.editModalTitle;
  });

  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.innerText = d.deleteCard;
  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) sendBtn.innerText = d.send;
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

function renderPageSelectOptions() {
  var ps = document.getElementById("pageSelect"); if (!ps) return;
  var currentVal = projectState.totalPages || 20;
  ps.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  [16, 20].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P"; if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [24, 28, 32, 36, 40, 48].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planStandard || "(スタンダード)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [52, 60, 64, 100].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planPremium || "(プレミアム)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  
  if (![16,20,24,28,32,36,40,48,52,60,64,100].includes(currentVal)) { var opt = document.createElement("option"); opt.value = currentVal; opt.innerText = currentVal + " P"; opt.selected = true; ps.appendChild(opt); }
  var customOpt = document.createElement("option"); customOpt.value = "__custom__"; customOpt.innerText = d.addCustomPage || "+ カスタムページ数を指定..."; ps.appendChild(customOpt);
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); updateUndoRedoButtons(); }

function renderGrid() {
  renderProjectDropdown(); renderPageSelectOptions(); renderCollaborators();
  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  if (!grid) return;
  grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";
  
  var titleEl = document.getElementById("projectTitle");
  if (titleEl) {
    titleEl.innerText = projectState.title || "新冊子企画";
    titleEl.style.cursor = "pointer";
  }

  var logoEl = document.querySelector(".app-logo, .logo");
  if (logoEl) { logoEl.innerHTML = "<b style='font-size:18px;'>PageLayout</b>"; }

  if (projectState.bgImage) {
    document.body.style.backgroundImage = "url('" + projectState.bgImage + "')";
    document.body.style.backgroundSize = "cover"; document.body.style.backgroundPosition = "center";
  } else { document.body.style.backgroundImage = "none"; }

  var isRight = projectState.binding === "right";
  var honbun = projectState.totalPages - 2;
  var d = i18nDict[currentLang] || i18nDict.ja;
  var pairsData = [];
  
  if (isRight) {
    grid.style.direction = "rtl";
    pairsData.push({ labelL: d.backCover+"(H4)", labelR: d.frontCover+"(H1)", pageL: "H4", pageR: "H1", title: d.coverLabel || "表紙・裏表紙" });
    for (var i = 1; i <= honbun; i += 2) { 
      pairsData.push({ labelL: (i + 1) + " P", labelR: i + " P", pageL: String(i + 1), pageR: String(i), title: i + " - " + (i + 1) + " P" }); 
    }
  } else {
    grid.style.direction = "ltr";
    pairsData.push({ labelL: d.frontCover+"(H1)", labelR: d.backCover+"(H4)", pageL: "H1", pageR: "H4", title: d.coverLabel || "表紙・裏表紙" });
    for (var j = 1; j <= honbun; j += 2) { 
      pairsData.push({ labelL: j + " P", labelR: (j + 1) + " P", pageL: String(j), pageR: String(j + 1), title: j + " - " + (j + 1) + " P" }); 
    }
  }

  pairsData.forEach(function(p) { createPairContainer(grid, p.labelL, p.labelR, p.pageL, p.pageR, p.title); });
  if (wg) { setupDropZone(wg, "枠外"); projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); }); }
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  var container = document.createElement("div"); container.className = "pair-container";
  container.style.direction = "ltr"; 
  var header = document.createElement("div"); header.className = "pair-header"; header.innerText = pairTitle;
  var body = document.createElement("div"); body.className = "pair-body";
  body.appendChild(createPageBox(pageValL, labelL, false)); body.appendChild(createPageBox(pageValR, labelR, false));
  container.appendChild(header); container.appendChild(body); targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText, hasSpread) {
  var box = document.createElement("div"); box.className = "page-box"; box.innerHTML = '<div class="page-label">' + labelText + '</div>';
  setupDropZone(box, pageNum); projectState.cards.filter(function(c) { return c.page === pageNum; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
  return box;
}

function createCardElement(card) {
  var el = document.createElement("div"); el.className = "layout-card"; el.draggable = true; el.id = card.id;
  var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img" alt="サムネイル">') : "";
  var statusColor = getStatusColor(card.status);
  var d = i18nDict[currentLang] || i18nDict.ja;
  var dispStatus = d[card.status] || card.status;
  
  var statusHtml = card.status ? ('<span class="card-badge card-badge-status" style="background-color:' + statusColor + '; color:#fff;">' + dispStatus + '</span>') : "";
  el.innerHTML = imgHtml + '<div class="card-badges-row">' + statusHtml + '</div><div class="card-title">' + card.title + '</div>';
  
  el.addEventListener("dragstart", function(e) { selectedCardIds.clear(); selectedCardIds.add(card.id); e.dataTransfer.setData("text/plain", JSON.stringify(Array.from(selectedCardIds))); });
  el.addEventListener("click", function() { openModal(card); });
  return el;
}

function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);
  element.addEventListener("dragover", function(e) { e.preventDefault(); e.stopPropagation(); });
  element.addEventListener("drop", function(e) {
    e.preventDefault(); e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      var file = e.dataTransfer.files[0]; pushUndo();
      var isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
      var newCardId = "c_" + Date.now();
      var nc = { id: newCardId, title: file.name.replace(/\.[^/.]+$/, ""), page: pageNum, category: isPdf ? "PDF" : "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] };
      
      var existingCards = (projectState.cards || []).filter(c => String(c.page) === String(pageNum));
      projectState.cards.push(nc); saveAndRender();

      uploadCompressedImageToSupabase(file, newCardId).then(function(url) {
        nc.thumbnail = url;
        if (existingCards.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
          showConflictModal([newCardId], pageNum, true);
        } else { syncCardToCloud(nc); saveAndRender(); }
      });
      return;
    }

    var rawData = e.dataTransfer.getData("text/plain"); var draggedIds = [];
    try { draggedIds = JSON.parse(rawData); } catch (err) { if (rawData) draggedIds = [rawData]; }
    if (!draggedIds.length) return;
    
    var existingCardsOnTarget = (projectState.cards || []).filter(c => String(c.page) === String(pageNum) && !draggedIds.includes(c.id));

    if (existingCardsOnTarget.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
      showConflictModal(draggedIds, pageNum, false);
    } else {
      pushUndo(); var targetP = parseInt(pageNum, 10);
      draggedIds.forEach(function(id, idx) {
        var card = projectState.cards.find(function(c) { return c.id === id; });
        if (card) { if (!isNaN(targetP)) card.page = String(targetP + idx); else card.page = pageNum; syncCardToCloud(card); }
      });
      selectedCardIds.clear(); saveAndRender();
    }
  });
}

function openModal(card) {
  currentEditingCard = card; tempThumbnailBase64 = card.thumbnail || ""; tempChatsList = card.chats ? card.chats.slice() : [];
  tempLinksList = card.links ? card.links.slice() : []; tempFilesList = card.files ? card.files.slice() : [];

  var tEl = document.getElementById("editTitle"); if (tEl) tEl.value = card.title || ""; 
  var cEl = document.getElementById("editCategory"); if (cEl) cEl.value = card.category || "";
  var aEl = document.getElementById("editAssignee"); if (aEl) aEl.value = card.assignee || ""; 
  var mEl = document.getElementById("editMemo"); if (mEl) mEl.value = card.memo || ""; 
  
  if (cEl && cEl.closest(".form-group, div")) cEl.closest(".form-group, div").style.display = "none";
  if (aEl && aEl.closest(".form-group, div")) aEl.closest(".form-group, div").style.display = "none";
  
  if (mEl) {
    var memoBox = mEl.parentElement;
    var previewContainer = document.getElementById("memoImagePreviews");
    if (!previewContainer) {
      previewContainer = document.createElement("div"); previewContainer.id = "memoImagePreviews";
      previewContainer.style.cssText = "display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;";
      memoBox.insertBefore(previewContainer, mEl);
    }
    renderMemoImagePreviews();

    mEl.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "#ebf8ff"; };
    mEl.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = ""; };
    mEl.ondrop = function(e) {
      e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "";
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        Array.from(e.dataTransfer.files).forEach(file => {
          if (file.type.startsWith("image/")) {
            uploadCompressedImageToSupabase(file, "file_" + Date.now()).then(function(url) {
              tempFilesList.push(url); card.files = tempFilesList;
              renderMemoImagePreviews(); triggerAutoSaveCard();
            });
          }
        });
      }
    };
  }

  setupLinkAddLogic(card); setupModalImageDropZone(card); setupModalPageNavigation(card);
  var chatUser = document.getElementById("chatUserInput");
  if (chatUser && currentUser) { chatUser.value = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0]; }
  
  populateStatusOptions(card.status || "未設定"); renderChatThread();
  var editM = document.getElementById("editModal"); if (editM) editM.classList.add("active");
  
  document.querySelectorAll("#editModal button").forEach(b => {
    if (b.innerText && (b.innerText.includes("保存する") || b.innerText.includes("Save"))) { b.style.display = "none"; }
  });
}

function showLargeImageModal(imageUrl) {
  var viewer = document.getElementById("imageViewerModal");
  if (!viewer) {
    viewer = document.createElement("div"); viewer.id = "imageViewerModal"; viewer.className = "modal-overlay";
    viewer.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:10000; display:flex; align-items:center; justify-content:center; cursor:zoom-out;";
    viewer.innerHTML = `<div style="position:relative; max-width:90%; max-height:90%;"><img id="largeImageElement" style="max-width:100%; max-height:85vh; object-fit:contain; border-radius:6px; box-shadow:0 4px 20px rgba(0,0,0,0.5);"><span class="close-btn" style="position:absolute; top:-30px; right:-10px; color:#fff; font-size:30px; cursor:pointer;">&times;</span></div>`;
    document.body.appendChild(viewer);
  }
  document.getElementById("largeImageElement").src = imageUrl;
  viewer.style.display = "flex"; viewer.classList.add("active");
}

function renderMemoImagePreviews() {
  var container = document.getElementById("memoImagePreviews"); if (!container) return;
  container.innerHTML = "";
  tempFilesList.forEach((url, idx) => {
    if(!url) return;
    var wrapper = document.createElement("div");
    wrapper.style.cssText = "position:relative; display:inline-block; cursor:pointer;";
    var img = document.createElement("img");
    img.src = url; img.style.cssText = "width:60px; height:60px; object-fit:cover; border-radius:4px; border:1px solid #cbd5e0; transition:transform 0.1s;";
    img.title = "クリックして拡大"; img.onclick = function(e) { e.stopPropagation(); showLargeImageModal(url); };
    
    var delBtn = document.createElement("span"); delBtn.innerText = "×";
    delBtn.style.cssText = "position:absolute; top:-6px; right:-6px; background:#e74c3c; color:#fff; border-radius:50%; width:16px; height:16px; font-size:10px; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:2;";
    delBtn.onclick = function(e) {
      e.stopPropagation(); tempFilesList.splice(idx, 1);
      if(currentEditingCard) currentEditingCard.files = tempFilesList;
      renderMemoImagePreviews(); triggerAutoSaveCard();
    };
    wrapper.appendChild(img); wrapper.appendChild(delBtn); container.appendChild(wrapper);
  });
}

function setupLinkAddLogic(card) {
  var inputs = Array.from(document.querySelectorAll("#editModal input"));
  var linkNameInput = inputs.find(i => i.placeholder && i.placeholder.includes("リンク名"));
  var linkUrlInput = inputs.find(i => i.placeholder && i.placeholder.includes("URL"));
  var addBtn = Array.from(document.querySelectorAll("#editModal button, #editModal .btn")).find(b => b.innerText && (b.innerText.includes("追加") || b.innerText.includes("Add")));

  var listContainer = document.getElementById("linksListContainer");
  if (!listContainer && linkUrlInput) {
    listContainer = document.createElement("div"); listContainer.id = "linksListContainer";
    listContainer.style.cssText = "margin-top:8px; display:flex; flex-direction:column; gap:4px;";
    linkUrlInput.closest(".form-group, div").appendChild(listContainer);
  }

  var renderLinks = function() {
    if (!listContainer) return;
    listContainer.innerHTML = "";
    tempLinksList.forEach((l, idx) => {
      var item = document.createElement("div");
      item.style.cssText = "display:flex; align-items:center; justify-content:space-between; background:#edf2f7; padding:4px 8px; border-radius:4px; font-size:12px;";
      item.innerHTML = `<a href="${l.url}" target="_blank" style="color:#3182ce; text-decoration:underline;">🔗 ${l.title || l.url}</a><span style="color:#e74c3c; cursor:pointer; font-weight:bold; margin-left:8px;">×</span>`;
      item.querySelector("span").onclick = function() { tempLinksList.splice(idx, 1); card.links = tempLinksList; renderLinks(); triggerAutoSaveCard(); };
      listContainer.appendChild(item);
    });
  };

  if (addBtn) {
    addBtn.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var title = linkNameInput ? linkNameInput.value.trim() : ""; var url = linkUrlInput ? linkUrlInput.value.trim() : "";
      if (!url) return; if (!url.startsWith("http")) url = "https://" + url;
      tempLinksList.push({ title: title || url, url: url }); card.links = tempLinksList;
      if (linkNameInput) linkNameInput.value = ""; if (linkUrlInput) linkUrlInput.value = "";
      renderLinks(); triggerAutoSaveCard();
    };
  }
  renderLinks();
}

function renderModalPreviewImage(card) {
  var previewContainer = document.getElementById("thumbPreviewContainer"); if (!previewContainer) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (card && card.thumbnail) { previewContainer.innerHTML = '<img src="' + card.thumbnail + '" style="width:100%; height:100%; object-fit:contain; border-radius:4px; cursor:pointer;" alt="プレビュー" title="クリックして拡大">'; } 
  else { previewContainer.innerHTML = '<span class="thumb-placeholder">' + (d.dropPlaceholder || "画像・PDFをドラッグ＆ドロップ") + '</span>'; }
}

function setupModalImageDropZone(card) {
  var dropzone = document.getElementById("thumbDropzone"); var fileInput = document.getElementById("thumbFileInput");
  if (!dropzone) return;
  renderModalPreviewImage(card);
  dropzone.onclick = function(e) { 
    if(e.target.id === 'removeThumbBtn') return; 
    if(card && card.thumbnail && e.target.tagName === 'IMG') { showLargeImageModal(card.thumbnail); return; }
    if (fileInput) fileInput.click(); 
  };
  if (fileInput) { fileInput.onchange = function(e) { if (e.target.files && e.target.files.length > 0) handleModalFileUpload(e.target.files[0], card); }; }
  dropzone.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "#ebf8ff"; };
  dropzone.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; };
  dropzone.ondrop = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; if (e.dataTransfer.files && e.dataTransfer.files.length > 0) handleModalFileUpload(e.dataTransfer.files[0], card); };
}

function handleModalFileUpload(file, card) {
  uploadCompressedImageToSupabase(file, card.id).then(function(base64Url) { card.thumbnail = base64Url; setupModalImageDropZone(card); triggerAutoSaveCard(); });
}

function getPageSortValue(pageStr) {
  if (!pageStr) return 9999;
  var p = String(pageStr).toUpperCase();
  if (p === "H1" || p === "表紙") return -2; if (p === "H2" || p === "表紙裏") return -1;
  if (p === "H3" || p === "裏表紙裏") return 9997; if (p === "H4" || p === "裏表紙") return 9998;
  if (p === "枠外") return 10000; if (p === "中止") return 10001;
  var num = parseInt(p, 10); return isNaN(num) ? 9999 : num;
}

function setupModalPageNavigation(currentCard) {
  var prevBtn = document.getElementById("prevPageBtn") || document.querySelector(".left-arrow"); 
  var nextBtn = document.getElementById("nextPageBtn") || document.querySelector(".right-arrow");
  var allCards = projectState.cards || [];
  var sortedCards = allCards.slice().sort(function(a, b) { return getPageSortValue(a.page) - getPageSortValue(b.page); });
  var currentIndex = sortedCards.findIndex(function(c) { return c.id === currentCard.id; });
  if (currentIndex === -1) return;
  var len = sortedCards.length; var isRightBinding = projectState.binding === "right";

  if (prevBtn) {
    var newPrev = prevBtn.cloneNode(true); prevBtn.parentNode.replaceChild(newPrev, prevBtn);
    newPrev.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var nextIndex = isRightBinding ? (currentIndex + 1) % len : (currentIndex - 1 + len) % len;
      saveModalCardDataToMemory(); openModal(sortedCards[nextIndex]);
    };
  }
  if (nextBtn) {
    var newNext = nextBtn.cloneNode(true); nextBtn.parentNode.replaceChild(newNext, nextBtn);
    newNext.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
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
  } else {
    var d = i18nDict[currentLang] || i18nDict.ja;
    b.innerHTML = '<span style="font-size:11px;color:#a0aec0;text-align:center;">' + (d.statusUnset==="Unset" ? "No comments" : "コメントなし") + '</span>'; 
  }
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
  targetCard.chats = tempChatsList; targetCard.links = tempLinksList; targetCard.files = tempFilesList;
}

function closeModal() { var editM = document.getElementById("editModal"); if (editM) editM.classList.remove("active"); currentEditingCard = null; }
function deleteModalCard() {
  if (!currentEditingCard) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (confirm(d.confirmDeleteCard || "このカードを削除しますか？")) { deleteCardFromCloud(currentEditingCard.id); projectState.cards = projectState.cards.filter(function(c) { return c.id !== currentEditingCard.id; }); closeModal(); saveAndRender(); }
}

// 🌟 Supabase Edge Functions (send-email) 呼び出し用共通関数
function invokeSendEmailFunction(payload) {
  var client = getSupabaseClient();
  if (!client) {
    console.warn("Supabase client is not initialized.");
    return Promise.resolve({ success: false, error: "Supabase Client 未初期化" });
  }
  return client.functions.invoke('send-email', {
    body: payload
  }).then(function(res) {
    if (res.error) {
      console.error("Edge Function Invoke Error:", res.error);
      return { success: false, error: res.error.message || res.error };
    }
    return res.data || { success: true };
  }).catch(function(err) {
    console.error("Edge Function Call Exception:", err);
    return { success: false, error: err.message || err };
  });
}  },
  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:",
    leftBinding: "Left-to-Right (Catalogs, Pamphlets)", 
    rightBinding: "Right-to-Left (Vertical, Books, Reports)",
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
    save: "Saving...", cancel: "Cancel", sendInvite: "Send Invite",
    frontCover: "Front Cover", backCover: "Back Cover", spreadLabel: "", youOwner: "You (Owner)",
    statusUnset: "Unset", statusRough: "Rough", status1st: "1st Check",
    status2nd: "Revising", statusCheck: "Done", statusDone: "Approved",
    sortModalTitle: "Sort Pages", sortModalDesc: "Drag and drop to reorder pages (including empty pages).",
    sortSaveBtn: "Save Order", emptyPageTitle: "(Empty Page)",
    menuExport: "Export ▾", menuTools: "Tools ▾",
    addNewProj: "+ New Project...", planStandard: "(Standard)",
    planPremium: "(Premium)", addCustomPage: "+ Custom Pages...",
    addCardPrompt: "Enter Card Name:", addCardDefault: "New Card",
    newProjectPrompt: "Enter New Project Name:", newProjectDefault: "New Project",
    renameProjectPrompt: "Change Project Title:", confirmDeleteCard: "Delete this card?",
    conflictTitle: "Conflict Resolution",
    conflictMsg: "There is already a card on this page.",
    shiftOpt: "Shift remaining pages", swapOpt: "Swap card locations",
    stackOpt: "Stack together",
    addStatusPrompt: "Enter a new status name:"
  }
};

var currentLang = "ja";

var defaultCustomStatuses = [
  { name: "未設定", color: "#a0aec0" }, { name: "ラフ", color: "#f1c40f" },
  { name: "初校", color: "#3498db" }, { name: "再校", color: "#e74c3c" },
  { name: "責了", color: "#2ecc71" }, { name: "校了", color: "#9b59b6" }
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
var tempSortItemsList = []; var draggedSortIndex = null;

document.addEventListener("DOMContentLoaded", function() {
  loadFromLocalStorage();
  
  document.querySelectorAll("span, i, a, div").forEach(e => {
    if (e.innerText && e.innerText.trim() === "✏️") e.remove();
  });

  initEvents(); 
  initModalBackdropEvents();
  updateUndoRedoButtons(); 

  var client = getSupabaseClient();
  if (client) {
    client.auth.onAuthStateChange(function(event, session) {
      if (session && session.user) {
        currentUser = session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
      } else if (event === 'SIGNED_OUT' || (!session && !window.location.hash.includes('access_token'))) {
        showLoginModal(); saveAndRender();
      }
    });
    client.auth.getSession().then(function(res) {
      if (res.data && res.data.session) {
        currentUser = res.data.session.user; hideLoginModal();
        fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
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
  document.addEventListener("click", function(e) {
    if (e.target.classList.contains("modal-backdrop") || e.target.classList.contains("modal-overlay") || e.target.id === "inviteModal" || e.target.id === "sortModal" || e.target.id === "editModal" || e.target.id === "imageViewerModal" || e.target.id === "conflictModal") {
      e.target.classList.remove("active"); e.target.style.display = "none";
      if(e.target.id === "editModal") currentEditingCard = null;
    }
    if (e.target.closest(".close-btn") || e.target.closest(".modal-close") || e.target.innerText === "×" || e.target.innerText === "✖") {
      var modal = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (modal) { modal.classList.remove("active"); modal.style.display = "none"; if(modal.id === "editModal") currentEditingCard = null; }
    }
    if (e.target.innerText && e.target.innerText.includes("キャンセル")) {
      var m = e.target.closest(".modal-backdrop, .modal-overlay, [id*='Modal']");
      if (m) { m.classList.remove("active"); m.style.display = "none"; }
    }
  });
}

function showLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.add("active"); lm.style.display = "flex"; } }
function hideLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.remove("active"); lm.style.display = "none"; } }

function initAuthEvents() { /* 認証初期化 */ }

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
      if (p.custom_statuses) {
        try { projectState.customStatuses = typeof p.custom_statuses === 'string' ? JSON.parse(p.custom_statuses) : p.custom_statuses; } catch(e){}
      }
    }
    return client.from('cards').select('*').eq('project_id', projectState.id).then(function(cRes) {
      if (cRes.data && cRes.data.length > 0) {
        var localCards = projectState.cards || [];
        projectState.cards = cRes.data.map(function(c) {
          var existing = localCards.find(function(lc) { return lc.id === c.id; }) || {};
          
          var parsedFiles = [];
          var parsedLinks = [];
          var parsedChats = [];

          if (Array.isArray(c.files)) { parsedFiles = c.files; }
          else if (typeof c.files === 'string') { try { parsedFiles = JSON.parse(c.files); } catch(e){ parsedFiles = []; } }

          if (Array.isArray(c.links)) { parsedLinks = c.links; }
          else if (typeof c.links === 'string') { try { parsedLinks = JSON.parse(c.links); } catch(e){ parsedLinks = []; } }

          if (Array.isArray(c.chats)) { parsedChats = c.chats; }
          else if (typeof c.chats === 'string') { try { parsedChats = JSON.parse(c.chats); } catch(e){ parsedChats = []; } }

          return {
            id: c.id, title: c.title || existing.title || "無題", page: c.page || existing.page || "枠外", 
            category: c.category || existing.category || "未設定", status: c.status || existing.status || "未設定",
            layoutType: c.layout_type || existing.layoutType || "normal", assignee: c.assignee || existing.assignee || "", 
            memo: c.memo || existing.memo || "", thumbnail: c.thumbnail_url || existing.thumbnail || "",
            files: Array.isArray(parsedFiles) ? parsedFiles : [], 
            links: Array.isArray(parsedLinks) ? parsedLinks : [], 
            chats: Array.isArray(parsedChats) ? parsedChats : []
          };
        });
      }
    });
  }).catch(function(err){ console.warn("Cloud Fetch Warn:", err); });
}

function subscribeToCloudChanges() {
  var client = getSupabaseClient(); if (!client) return;
  client.removeAllChannels();
  
  var channel = client.channel('realtime_all_' + projectState.id);
  
  channel.on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() { 
    fetchProjectAndCardsFromCloud().then(function() { 
      saveAndRender(); 
      if(currentEditingCard) {
        var updatedCard = projectState.cards.find(c => c.id === currentEditingCard.id);
        if(updatedCard) {
          tempFilesList = updatedCard.files || [];
          tempLinksList = updatedCard.links || [];
          currentEditingCard.thumbnail = updatedCard.thumbnail;
          renderMemoImagePreviews();
          setupModalImageDropZone(updatedCard);
        }
      }
    }); 
  });

  channel.on('postgres_changes', { event: '*', schema: 'public', table: 'projects', filter: 'id=eq.' + projectState.id }, function() { 
    fetchProjectAndCardsFromCloud().then(function() { 
      saveAndRender(); 
      if(currentEditingCard) {
        populateStatusOptions(currentEditingCard.status || "未設定");
      }
    }); 
  });

  channel.subscribe();
}

// 🌟 jsonb型カラム（files, links, chats）に対する型エラー（400エラー）を防ぐ修正
function syncAllCardsToCloudWithDetails() {
  var client = getSupabaseClient(); if (!client) return Promise.resolve({ success: false });
  var uId = currentUser ? currentUser.id : "43845eac-f74e-a47b-a56c-e2c6547a8b37";

  return client.from('projects').upsert({ 
    id: projectState.id, user_id: uId, title: projectState.title, total_pages: projectState.totalPages, 
    binding: projectState.binding, bg_image: projectState.bgImage,
    custom_statuses: projectState.customStatuses || defaultCustomStatuses
  }).then(function(pRes) {
    if (pRes.error) console.warn("Project Sync Error:", pRes.error.message);
    if (!projectState.cards || projectState.cards.length === 0) return { success: true };
    
    var cardRecords = projectState.cards.map(function(c) { 
      return { 
        id: c.id, 
        project_id: projectState.id, 
        title: c.title || "無題", 
        page: String(c.page || "枠外"), 
        status: c.status || "未設定",
        memo: c.memo || "", 
        thumbnail_url: c.thumbnail || "",
        files: Array.isArray(c.files) ? c.files : [],
        links: Array.isArray(c.links) ? c.links : [],
        chats: Array.isArray(c.chats) ? c.chats : []
      }; 
    });

    return client.from('cards').upsert(cardRecords).then(function(cRes) {
      if (cRes.error) console.warn("Cards Sync Error:", cRes.error.message);
      return { success: true }; 
    }).catch(function(){});
  }).catch(function(){});
}

function syncProjectToCloud() { syncAllCardsToCloudWithDetails(); }
function syncCardToCloud(c) { syncAllCardsToCloudWithDetails(); }
function deleteCardFromCloud(id) { var client = getSupabaseClient(); if (client) client.from('cards').delete().eq('id', id).catch(function(){}); }

function processFileToFastThumbnail(file, maxPx, quality, cb) {
  if (!file) return cb("");
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var cv = document.createElement("canvas"); 
      var w = img.width, h = img.height;
      if (w > maxPx || h > maxPx) {
        if (w > h) { h = Math.round(h * maxPx / w); w = maxPx; }
        else { w = Math.round(w * maxPx / h); h = maxPx; }
      }
      cv.width = w; cv.height = h;
      var ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      cb(cv.toDataURL("image/jpeg", quality));
    };
    img.onerror = function() { cb(""); };
    img.src = e.target.result;
  };
  reader.onerror = function() { cb(""); };
  reader.readAsDataURL(file);
}

function uploadCompressedImageToSupabase(file, cardId) {
  return new Promise(function(resolve) { processFileToFastThumbnail(file, 800, 0.65, function(base64) { resolve(base64); }); });
}

function getStatusList() { return projectState.customStatuses || defaultCustomStatuses; }

function getStatusColor(statusName) {
  var list = getStatusList();
  var found = list.find(function(s) { return (typeof s === 'object') ? (s.name === statusName) : (s === statusName); });
  if (found && typeof found === 'object' && found.color) return found.color;
  return "#718096";
}

function populateStatusOptions(selVal) {
  var s = document.getElementById("editStatus"); if (!s) return;
  s.innerHTML = "";
  var list = getStatusList();
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  list.forEach(function(stObj) {
    var name = typeof stObj === 'object' ? stObj.name : stObj;
    var o = document.createElement("option"); o.value = name; o.innerText = d[name] || name;
    if (name === selVal) o.selected = true; s.appendChild(o);
  });

  var addOpt = document.createElement("option");
  addOpt.value = "__add_new_status__";
  addOpt.innerText = d.addStatusPrompt ? "+ " + d.addStatusPrompt.replace(":", "...") : "+ 新規ステータス追加...";
  s.appendChild(addOpt);

  var currentColor = getStatusColor(selVal);
  s.style.backgroundColor = (selVal === "未設定") ? "#fff" : currentColor;
  s.style.color = (selVal === "未設定") ? "#2d3748" : "#fff";
  s.style.fontWeight = "bold";

  var existingPalette = document.getElementById("miniColorPalette");
  if(existingPalette) existingPalette.remove();

  var palette = document.createElement("div");
  palette.id = "miniColorPalette";
  palette.style.cssText = "display:flex; flex-wrap:wrap; width:220px; gap:6px; margin-top:8px;";
  
  var colors = ["#2ecc71", "#f1c40f", "#f39c12", "#ff6b81", "#a29bfe", "#54a0ff", "#48dbfb", "#8dc63f", "#e056fd", "#7f8c8d"];

  colors.forEach(function(c) {
    var dot = document.createElement("div");
    dot.style.cssText = "width:32px; height:24px; border-radius:4px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:bold; background-color:" + c + "; transition:transform 0.1s;";
    
    if (c === currentColor && selVal !== "未設定") {
      dot.innerHTML = "✓";
      dot.style.boxShadow = "0 0 0 2px #fff, 0 0 0 2px " + c;
    }
    
    dot.onclick = function(e) {
      e.stopPropagation();
      if(selVal === "未設定") return;
      
      var stList = getStatusList().map(x => typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x));
      var st = stList.find(x => x.name === selVal);
      if(st) { st.color = c; } 
      else { stList.push({ name: selVal, color: c }); }
      
      projectState.customStatuses = stList;
      syncProjectToCloud();
      populateStatusOptions(selVal); 
      saveAndRender(); 
      triggerAutoSaveCard();
    };
    dot.onmouseover = function() { dot.style.transform = "scale(1.1)"; };
    dot.onmouseout = function() { dot.style.transform = "scale(1)"; };
    palette.appendChild(dot);
  });
  
  s.parentNode.appendChild(palette);
}

function pushUndo() { undoStack.push(JSON.stringify(projectState)); redoStack = []; updateUndoRedoButtons(); }
function performUndo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(undoStack.pop());
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}
function performRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(redoStack.pop());
  updateUndoRedoButtons(); syncProjectToCloud(); saveAndRender();
}

function updateUndoRedoButtons() {
  var allBtns = Array.from(document.querySelectorAll("button, .btn, span, a, div"));
  var uBtn = document.getElementById("undoBtn") || allBtns.find(b => b.innerText && b.innerText.includes("戻る"));
  var rBtn = document.getElementById("redoBtn") || allBtns.find(b => b.innerText && b.innerText.includes("進む"));
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (uBtn) {
    uBtn.id = "undoBtn"; uBtn.innerText = d.undo + " (" + undoStack.length + ")"; uBtn.onclick = performUndo;
    if (undoStack.length > 0) { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold; margin-right:8px;"; } 
    else { uBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default; margin-right:8px;"; }
  }
  if (rBtn) {
    rBtn.id = "redoBtn"; rBtn.innerText = d.redo + " (" + redoStack.length + ")"; rBtn.onclick = performRedo;
    if (redoStack.length > 0) { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid #cbd5e0; background:#fff; color:#2d3748; cursor:pointer; font-weight:bold;"; } 
    else { rBtn.style.cssText = "display:inline-block; padding:6px 12px; border-radius:6px; border:1px solid transparent; background:transparent; color:#a0aec0; cursor:default;"; }
  }
}

function exportToPdf() { window.print(); }
function exportToJpg() {
  var grid = document.getElementById("daiwariGrid") || document.body;
  if (window.html2canvas) {
    html2canvas(grid, { useCORS: true, scale: 2 }).then(function(canvas) {
      var link = document.createElement('a');
      link.download = (projectState.title || 'PageLayout') + '.jpg';
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
    });
  } else { window.print(); }
}

function exportProjectJson() {
  var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectState, null, 2));
  var downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", (projectState.title || "pagelayout") + ".json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function importProjectJson(e) {
  if (e.target.files && e.target.files[0]) {
    var reader = new FileReader();
    reader.onload = function(evt) {
      try {
        var imported = JSON.parse(evt.target.result);
        if (imported && imported.id) {
          pushUndo();
          projectState = imported;
          syncProjectToCloud();
          saveAndRender();
          alert("JSONファイルからプロジェクトを復元しました！");
        }
      } catch(err) { alert("JSONファイルの読み込みに失敗しました。"); }
    };
    reader.readAsText(e.target.files[0]);
  }
}

function renameCurrentProject() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var newTitle = prompt(d.renameProjectPrompt || "プロジェクト名を変更:", projectState.title || "新冊子企画");
  if (newTitle && newTitle.trim()) {
    pushUndo();
    projectState.title = newTitle.trim();
    syncProjectToCloud();
    saveAndRender();
  }
}

// 🌟 Supabase Edge Function (send-email) を経由した招待メール送信（エラーハンドリング強化）
function sendInviteEmail(email, message) {
  if (!email || !email.includes("@")) return alert(currentLang === "en" ? "Please enter a valid email address." : "有効なメールアドレスを入力してください。");
  
  var appUrl = window.location.origin + window.location.pathname + "?project=" + projectState.id;
  var pTitle = projectState.title || "新冊子企画";

  var im = document.getElementById("inviteModal");
  if (im) { im.style.display = "none"; im.classList.remove("active"); }

  pushUndo();
  if (!projectState.collaborators) projectState.collaborators = [];
  var existing = projectState.collaborators.find(function(c) { return c.email === email; });
  if (!existing) {
    projectState.collaborators.push({ email: email, name: email.split('@')[0] });
    syncProjectToCloud();
    renderCollaborators();
  }

  var client = getSupabaseClient();
  if (client) {
    client.functions.invoke('send-email', {
      body: {
        type: 'invite',
        recipient: email,
        message: message || "台割の共同編集をお願いします！",
        link: appUrl,
        projectTitle: pTitle
      }
    }).then(function(res) {
      if (res.error) {
        console.error("Function Invite Error Details:", res.error);
        alert("メール送信エラーが発生しました。コンソールをご確認ください。");
      } else {
        alert(email + " へ招待メールを送信しました！");
      }
    }).catch(function(err) {
      console.error("Function Invoke Exception:", err);
      alert("メール送信呼び出し中にエラーが発生しました。");
    });
  } else {
    alert(email + " へ招待メールを送信しました！");
  }
}

function showMentionPopover(input, searchStr) {
  var pop = document.getElementById("mentionPopover");
  if (!pop) {
    pop = document.createElement("div");
    pop.id = "mentionPopover";
    pop.style.cssText = "position:absolute; background:#fff; border:1px solid #cbd5e0; border-radius:6px; box-shadow:0 4px 12px rgba(0,0,0,0.15); z-index:10001; max-height:150px; overflow-y:auto; padding:4px 0; font-size:12px; min-width:120px;";
    document.body.appendChild(pop);
  }
  pop.innerHTML = "";
  
  var rect = input.getBoundingClientRect();
  pop.style.left = rect.left + "px";
  pop.style.top = (rect.bottom + 2) + "px";
  
  var members = projectState.collaborators || [];
  var filtered = members.filter(m => (m.name || m.email).toLowerCase().includes(searchStr));
  
  if (filtered.length === 0) {
    pop.innerHTML = '<div style="padding:6px 12px; color:#a0aec0;">候補なし</div>';
  } else {
    filtered.forEach(m => {
      var item = document.createElement("div");
      item.style.cssText = "padding:6px 12px; cursor:pointer; color:#2d3748; transition:background 0.1s;";
      item.innerText = m.name || m.email;
      item.onmouseover = function() { item.style.background = "#ebf8ff"; };
      item.onmouseout = function() { item.style.background = "#fff"; };
      item.onclick = function(e) {
        e.stopPropagation();
        var val = input.value;
        var cursor = input.selectionStart;
        var textBefore = val.slice(0, cursor);
        var textAfter = val.slice(cursor);
        var match = textBefore.match(/@(\w*)$/);
        if (match) {
          var replaceStart = match.index;
          input.value = val.slice(0, replaceStart) + "@" + (m.name || m.email) + " " + textAfter;
          input.focus();
        }
        pop.remove();
      };
      pop.appendChild(item);
    });
  }
}

function handleMentionInput(e) {
  var input = e.target;
  var val = input.value;
  var cursor = input.selectionStart;
  var textBefore = val.slice(0, cursor);
  var pop = document.getElementById("mentionPopover");
  
  var match = textBefore.match(/@(\w*)$/);
  if (match) {
    var searchStr = match[1].toLowerCase();
    showMentionPopover(input, searchStr);
  } else {
    if (pop) pop.remove();
  }
}

function initEvents() {
  var langSel = document.getElementById("langSelect");
  if (langSel) langSel.addEventListener("change", function(e) { applyLanguage(e.target.value); });

  var ps = document.getElementById("projectSelect");
  if (ps) {
    ps.addEventListener("change", function(e) {
      if (e.target.value === "__add_new_project__") {
        var d = i18nDict[currentLang] || i18nDict.ja;
        var pTitle = prompt(d.newProjectPrompt || "新プロジェクト名を入力してください:", d.newProjectDefault || "新冊子企画");
        if (pTitle && pTitle.trim() !== "") {
          var newProj = { id: "proj_" + Date.now(), title: pTitle.trim(), totalPages: 20, binding: "right", bgImage: "", collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: defaultCustomStatuses.slice(), cards: [] };
          allProjectsStore.projects.push(newProj); allProjectsStore.currentProjectId = newProj.id; projectState = newProj; syncProjectToCloud(); saveAndRender();
        } else { ps.value = allProjectsStore.currentProjectId; }
      } else {
        allProjectsStore.currentProjectId = e.target.value; projectState = allProjectsStore.projects.find(function(p) { return p.id === e.target.value; }) || allProjectsStore.projects[0];
        fetchProjectAndCardsFromCloud(); saveAndRender();
      }
    });
  }

  var bindSel = document.getElementById("bindingSelect");
  if (bindSel) {
    var d = i18nDict[currentLang] || i18nDict.ja;
    if(bindSel.options && bindSel.options.length >= 2) {
      bindSel.options[0].text = d.rightBinding;
      bindSel.options[1].text = d.leftBinding;
    }
    bindSel.addEventListener("change", function(e) { pushUndo(); projectState.binding = e.target.value; syncProjectToCloud(); saveAndRender(); });
  }

  var pageSel = document.getElementById("pageSelect");
  if (pageSel) pageSel.addEventListener("change", function(e) {
    if (e.target.value === "__custom__") {
      var val = parseInt(prompt("総ページ数を入力してください (例: 120)", projectState.totalPages), 10);
      if (!isNaN(val) && val > 0) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); } else { e.target.value = projectState.totalPages; }
    } else {
      var val = parseInt(e.target.value, 10);
      if (!isNaN(val)) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); }
    }
  });

  var exportPdfBtn = document.getElementById("exportPdfBtn");
  if(exportPdfBtn) exportPdfBtn.addEventListener("click", exportToPdf);
  var exportJpgBtn = document.getElementById("exportJpgBtn");
  if(exportJpgBtn) exportJpgBtn.addEventListener("click", exportToJpg);
  var exportJsonBtn = document.getElementById("exportJsonBtn");
  if(exportJsonBtn) exportJsonBtn.addEventListener("click", exportProjectJson);
  var importJsonInput = document.getElementById("importJsonInput");
  if(importJsonInput) importJsonInput.addEventListener("change", importProjectJson);

  var shareBtn = document.getElementById("shareBtn");
  if(shareBtn) shareBtn.addEventListener("click", function() {
    var im = document.getElementById("inviteModal");
    if(im) { im.classList.add("active"); im.style.display = "flex"; }
    document.querySelectorAll(".dropdown-content").forEach(c => c.style.display = "none");
  });

  var bgChangeBtn = document.getElementById("bgChangeBtn");
  if(bgChangeBtn) bgChangeBtn.addEventListener("click", function() {
    document.getElementById("bgFileInput").click();
    document.querySelectorAll(".dropdown-content").forEach(c => c.style.display = "none");
  });
  
  var bgFileInput = document.getElementById("bgFileInput");
  if(bgFileInput) bgFileInput.addEventListener("change", function(evt) {
    if(evt.target.files && evt.target.files.length > 0) {
      uploadCompressedImageToSupabase(evt.target.files[0], "bg_" + Date.now()).then(function(url) { projectState.bgImage = url; syncProjectToCloud(); saveAndRender(); });
    }
  });

  document.addEventListener("click", function(e) {
    var target = e.target;
    var elem = target.closest("button, .btn, div, span, a");
    var txt = elem ? (elem.innerText || "").trim() : "";
    var elemId = elem ? elem.id : "";

    if (target.id === "projectTitle" || target.classList.contains("edit-project-title")) {
      renameCurrentProject();
      return;
    }

    if (txt.includes("順序変更") || elemId === "openSortModalBtn" || elemId === "sortModalBtn") {
      e.preventDefault(); e.stopPropagation();
      createAndShowSortModal();
      return;
    }

    if (elemId === "sendInviteSubmitBtn" || txt.includes("招待メール送信") || txt.includes("Send Invite")) {
      e.preventDefault(); e.stopPropagation();
      var im = document.getElementById("inviteModal");
      if (im) {
        var emailInput = im.querySelector("input[type='email']") || im.querySelector("#inviteEmailInput");
        var msgInput = im.querySelector("textarea") || im.querySelector("#inviteMsgInput");
        sendInviteEmail(emailInput ? emailInput.value : "", msgInput ? msgInput.value : "");
      }
      return;
    }

    var dropdownBtn = target.closest(".dropdown-btn");
    if (dropdownBtn) {
      e.preventDefault(); e.stopPropagation();
      var content = dropdownBtn.nextElementSibling;
      if (content && content.classList.contains("dropdown-content")) {
        var isShowing = content.style.display === "block";
        document.querySelectorAll(".dropdown-content").forEach(c => c.style.display = "none");
        if (!isShowing) content.style.display = "block";
      }
      return;
    }

    if (!target.closest(".dropdown-menu-wrapper")) {
      document.querySelectorAll(".dropdown-content").forEach(c => c.style.display = "none");
    }

    if (!target.closest("#mentionPopover") && !target.closest("#chatMsgInput")) {
      var pop = document.getElementById("mentionPopover");
      if (pop) pop.remove();
    }
  });

  var addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", function() {
      var d = i18nDict[currentLang] || i18nDict.ja;
      var t = prompt(d.addCardPrompt || "カード名を入力してください:", d.addCardDefault || "新規カード");
      if (t) { pushUndo(); var nc = { id: "c_" + Date.now(), title: t, page: "枠外", category: "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] }; projectState.cards.push(nc); syncCardToCloud(nc); saveAndRender(); }
    });
  }

  var editSt = document.getElementById("editStatus");
  if (editSt) {
    editSt.addEventListener("change", function(e) { 
      if (e.target.value === "__add_new_status__") {
        var d = i18nDict[currentLang] || i18nDict.ja;
        var newName = prompt(d.addStatusPrompt || "新しいステータス名を入力してください:");
        if (newName && newName.trim()) {
           var list = getStatusList().map(x => typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x));
           list.push({ name: newName.trim(), color: "#3498db" });
           projectState.customStatuses = list; 
           syncProjectToCloud(); 
           populateStatusOptions(newName.trim());
           if(currentEditingCard) { currentEditingCard.status = newName.trim(); triggerAutoSaveCard(); }
        } else { populateStatusOptions(currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定"); }
      } else {
        triggerAutoSaveCard(); 
        populateStatusOptions(e.target.value); 
      }
    });
  }

  ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener("input", triggerAutoSaveCard); el.addEventListener("change", triggerAutoSaveCard); }
  });

  var chatMsgInput = document.getElementById("chatMsgInput");
  if (chatMsgInput) {
    chatMsgInput.addEventListener("input", function(e) {
      handleMentionInput(e);
    });
  }

  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) {
    sendBtn.addEventListener("click", function() {
      if (!currentEditingCard) return;
      var u = document.getElementById("chatUserInput").value.trim() || "担当者";
      var m = document.getElementById("chatMsgInput").value.trim();
      if (!m) return;
      var d = new Date(); var timeStr = (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + String(d.getMinutes()).padStart(2, '0');
      
      tempChatsList.push({ user: u, msg: m, time: timeStr });
      document.getElementById("chatMsgInput").value = ""; 
      renderChatThread(); triggerAutoSaveCard();

      var client = getSupabaseClient();
      if (client) {
        client.functions.invoke('send-email', {
          body: {
            type: 'comment',
            cardTitle: currentEditingCard.title || "無題",
            page: currentEditingCard.page || "未配置",
            sender: u,
            message: m,
            link: window.location.origin + window.location.pathname + "?card=" + currentEditingCard.id
          }
        }).catch(function(e){ console.warn("Comment Notify Warning:", e); });
      }
    });
  }

  var mClose = document.getElementById("modalCloseBtn");
  if (mClose) mClose.addEventListener("click", closeModal);
  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.addEventListener("click", deleteModalCard);
}

function getAllProjectPageSlots() {
  var pages = [];
  pages.push("H1");
  var honbun = projectState.totalPages - 2;
  for (var i = 1; i <= honbun; i++) {
    pages.push(String(i));
  }
  pages.push("H4");
  return pages;
}

function createAndShowSortModal() {
  var sm = document.getElementById("sortModal");
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  if (!sm) {
    sm = document.createElement("div"); sm.id = "sortModal"; sm.className = "modal-overlay";
    document.body.appendChild(sm);
  }

  sm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
  
  sm.innerHTML = `
    <div style="background:#fff;padding:24px;border-radius:8px;width:420px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 10px 25px rgba(0,0,0,0.2);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3 id="sortTitle" style="margin:0;font-size:16px;">${d.sortModalTitle}</h3>
        <button class="close-btn" style="border:none;background:none;font-size:24px;cursor:pointer;color:#a0aec0;">&times;</button>
      </div>
      <p id="sortDesc" style="font-size:12px;color:#718096;margin-top:0;">${d.sortModalDesc}</p>
      <div id="sortItemsContainer" style="flex:1;overflow-y:auto;border:1px solid #e2e8f0;border-radius:6px;padding:8px;background:#f7fafc;display:flex;flex-direction:column;"></div>
      <div style="margin-top:16px;text-align:right;">
        <button id="saveSortBtn" style="padding:10px 20px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;">${d.sortSaveBtn}</button>
      </div>
    </div>
  `;

  sm.querySelector(".close-btn").onclick = function() { sm.style.display = "none"; sm.classList.remove("active"); };
  sm.querySelector("#saveSortBtn").onclick = function() { saveSortedOrder(); sm.style.display = "none"; sm.classList.remove("active"); };

  sm.style.display = "flex";
  sm.classList.add("active");
  renderSortItems();
}

function renderSortItems() {
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  
  var slots = getAllProjectPageSlots();
  var itemsList = [];

  slots.forEach(function(pageVal) {
    var cardsOnPage = (projectState.cards || []).filter(c => String(c.page) === pageVal);
    if (cardsOnPage.length > 0) {
      cardsOnPage.forEach(c => { itemsList.push({ pageVal: pageVal, card: c, isBlank: false }); });
    } else {
      itemsList.push({ pageVal: pageVal, card: null, isBlank: true });
    }
  });

  tempSortItemsList = itemsList;
  renderSortItemsWithArray(tempSortItemsList);
}

function renderSortItemsWithArray(arr) {
  tempSortItemsList = arr;
  var container = document.getElementById("sortItemsContainer");
  if(!container) return;
  container.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;

  arr.forEach(function(itemData, index) {
    var item = document.createElement("div");
    item.draggable = true;
    item.style.cssText = "padding:10px;margin-bottom:6px;background:#fff;border:1px solid #cbd5e0;border-radius:6px;cursor:grab;display:flex;align-items:center;gap:12px;box-shadow:0 1px 2px rgba(0,0,0,0.05);";
    
    var pageLabel = itemData.pageVal === "H1" ? d.frontCover+"(H1)" : (itemData.pageVal === "H4" ? d.backCover+"(H4)" : itemData.pageVal + "P");

    if (!itemData.isBlank && itemData.card) {
      var thumb = itemData.card.thumbnail ? `<img src="${itemData.card.thumbnail}" style="width:36px;height:36px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;">` : `<div style="width:36px;height:36px;background:#edf2f7;border-radius:4px;border:1px solid #e2e8f0;"></div>`;
      item.innerHTML = `<div style="color:#a0aec0;font-size:18px;">☰</div>${thumb}<div style="flex:1;font-size:13px;font-weight:500;">${itemData.card.title || "無題"} <span style="color:#3182ce;font-weight:bold;margin-left:8px;">(${pageLabel})</span></div>`;
    } else {
      var emptyThumb = `<div style="width:36px;height:36px;background:#f7fafc;border:1px dashed #cbd5e0;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#a0aec0;font-size:10px;">白紙</div>`;
      item.innerHTML = `<div style="color:#a0aec0;font-size:18px;">☰</div>${emptyThumb}<div style="flex:1;font-size:13px;color:#a0aec0;">${d.emptyPageTitle || "(空白ページ)"} <span style="color:#718096;font-weight:bold;margin-left:8px;">(${pageLabel})</span></div>`;
    }

    item.ondragstart = function(e) { draggedSortIndex = index; item.style.opacity = "0.4"; };
    item.ondragover = function(e) { e.preventDefault(); item.style.borderTop = "3px solid #3182ce"; };
    item.ondragleave = function(e) { item.style.borderTop = "1px solid #cbd5e0"; };
    item.ondrop = function(e) {
      e.preventDefault(); item.style.borderTop = "1px solid #cbd5e0";
      if (draggedSortIndex !== null && draggedSortIndex !== index) {
        var draggedItem = tempSortItemsList.splice(draggedSortIndex, 1)[0];
        tempSortItemsList.splice(index, 0, draggedItem);
        renderSortItemsWithArray(tempSortItemsList);
      }
    };
    item.ondragend = function() { item.style.opacity = "1"; };
    container.appendChild(item);
  });
}

function saveSortedOrder() {
  pushUndo();
  var slots = getAllProjectPageSlots();
  tempSortItemsList.forEach((itemData, idx) => {
    var assignedPage = slots[idx] || slots[slots.length - 1];
    if (!itemData.isBlank && itemData.card) {
      var targetCard = projectState.cards.find(pc => pc.id === itemData.card.id);
      if (targetCard) targetCard.page = assignedPage;
    }
  });
  syncProjectToCloud(); saveAndRender();
}

function showConflictModal(draggedCardIds, targetPageNum, isNewFile) {
  var cm = document.getElementById("conflictModal");
  var d = i18nDict[currentLang] || i18nDict.ja;

  if (!cm) {
    cm = document.createElement("div"); cm.id = "conflictModal"; cm.className = "modal-overlay";
    cm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;";
    cm.innerHTML = `
      <div style="background:#fff;padding:24px;border-radius:8px;width:380px;box-shadow:0 10px 25px rgba(0,0,0,0.2);">
        <h3 style="margin-top:0;font-size:16px;">${d.conflictTitle}</h3>
        <p style="font-size:13px;color:#4a5568;">${d.conflictMsg}</p>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;">
          <button id="conflictShiftBtn" style="padding:10px;background:#3182ce;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">${d.shiftOpt}</button>
          <button id="conflictSwapBtn" style="padding:10px;background:#2b6cb0;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">${d.swapOpt}</button>
          <button id="conflictStackBtn" style="padding:10px;background:#4a5568;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">${d.stackOpt}</button>
        </div>
      </div>
    `;
    document.body.appendChild(cm);
  }

  cm.style.display = "flex"; cm.classList.add("active");

  cm.querySelector("#conflictShiftBtn").onclick = function() { executeConflictResolution("shift", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictSwapBtn").onclick = function() { executeConflictResolution("swap", draggedCardIds, targetPageNum); cm.style.display = "none"; };
  cm.querySelector("#conflictStackBtn").onclick = function() { executeConflictResolution("stack", draggedCardIds, targetPageNum); cm.style.display = "none"; };
}

function executeConflictResolution(mode, draggedCardIds, targetPageNum) {
  pushUndo();
  var targetP = parseInt(targetPageNum, 10);
  var cards = projectState.cards || [];

  if (mode === "stack") {
    draggedCardIds.forEach(id => { var c = cards.find(x => x.id === id); if (c) c.page = targetPageNum; });
  } else if (mode === "swap") {
    var existingCard = cards.find(x => String(x.page) === String(targetPageNum) && !draggedCardIds.includes(x.id));
    var firstDragged = cards.find(x => x.id === draggedCardIds[0]);
    var sourcePage = firstDragged ? firstDragged.page : "枠外";
    if (existingCard) existingCard.page = sourcePage;
    draggedCardIds.forEach(id => { var c = cards.find(x => x.id === id); if (c) c.page = targetPageNum; });
  } else if (mode === "shift") {
    if (!isNaN(targetP)) {
      cards.forEach(c => {
        var pNum = parseInt(c.page, 10);
        if (!isNaN(pNum) && pNum >= targetP && !draggedCardIds.includes(c.id)) { c.page = String(pNum + 1); }
      });
    }
    draggedCardIds.forEach(id => { var c = cards.find(x => x.id === id); if (c) c.page = targetPageNum; });
  }

  syncProjectToCloud(); saveAndRender();
}

function triggerAutoSaveCard() {
  if (!currentEditingCard) return;
  saveModalCardDataToMemory(); syncCardToCloud(currentEditingCard); saveToLocalStorage(); renderGrid();

  var saveBtn = document.getElementById("saveCardBtn") || document.querySelector("button.save-btn");
  if (saveBtn) {
    saveBtn.className = ""; 
    saveBtn.style.cssText = "background:transparent !important; border:none !important; color:#718096 !important; font-size:13px !important; box-shadow:none !important; cursor:default; pointer-events:none; padding:0; display:block; width:100%; text-align:right;";
    saveBtn.innerText = (currentLang === "en") ? "Saving..." : "自動保存中...";
    setTimeout(function() { saveBtn.innerText = (currentLang === "en") ? "✓ Saved" : "✓ 保存完了"; }, 800);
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
  
  translateModal(); renderProjectDropdown(); renderPageSelectOptions(); renderGrid(); updateUndoRedoButtons();
}

function translateModal() {
  var d = i18nDict[currentLang] || i18nDict.ja;
  var editM = document.getElementById("editModal");
  if (!editM) return;

  var labels = editM.querySelectorAll("label, div, span, b, h3");
  labels.forEach(l => {
     var t = l.innerText.trim();
     if (t === "タイトル・ファイル名" || t === "Title / Filename") l.innerText = d.cardTitle;
     if (t === "カテゴリ / エリア" || t === "Category") l.innerText = d.category;
     if (t === "ステータス (進行状況)" || t === "Status") l.innerText = d.status;
     if (t === "配置スタイル (重ね/見開き)" || t === "Layout Style") l.innerText = d.layoutStyle;
     if (t === "担当者" || t === "Assignee") l.innerText = d.assignee;
     if (t === "詳細メモ・指示事項" || t === "Memo / Instructions") l.innerText = d.memo;
     if (t === "チャット・コメントスレッド" || t === "Chat / Comments") l.innerText = d.chat;
     if (t === "カードの詳細編集" || t === "Card Details") l.innerText = d.editModalTitle;
  });

  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.innerText = d.deleteCard;
  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) sendBtn.innerText = d.send;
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

function renderPageSelectOptions() {
  var ps = document.getElementById("pageSelect"); if (!ps) return;
  var currentVal = projectState.totalPages || 20;
  ps.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;
  
  [16, 20].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P"; if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [24, 28, 32, 36, 40, 48].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planStandard || "(スタンダード)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  [52, 60, 64, 100].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P " + (d.planPremium || "(プレミアム)"); if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  
  if (![16,20,24,28,32,36,40,48,52,60,64,100].includes(currentVal)) { var opt = document.createElement("option"); opt.value = currentVal; opt.innerText = currentVal + " P"; opt.selected = true; ps.appendChild(opt); }
  var customOpt = document.createElement("option"); customOpt.value = "__custom__"; customOpt.innerText = d.addCustomPage || "+ カスタムページ数を指定..."; ps.appendChild(customOpt);
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); updateUndoRedoButtons(); }

function renderGrid() {
  renderProjectDropdown(); renderPageSelectOptions();
  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  if (!grid) return;
  grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";
  
  var titleEl = document.getElementById("projectTitle");
  if (titleEl) {
    titleEl.innerText = projectState.title || "新冊子企画";
    titleEl.style.cursor = "pointer";
  }

  var logoEl = document.querySelector(".app-logo, .logo");
  if (logoEl) { logoEl.innerHTML = "<b style='font-size:18px;'>PageLayout</b>"; }

  if (projectState.bgImage) {
    document.body.style.backgroundImage = "url('" + projectState.bgImage + "')";
    document.body.style.backgroundSize = "cover"; document.body.style.backgroundPosition = "center";
  } else { document.body.style.backgroundImage = "none"; }

  var isRight = projectState.binding === "right";
  var honbun = projectState.totalPages - 2;
  var d = i18nDict[currentLang] || i18nDict.ja;
  var pairsData = [];
  
  if (isRight) {
    grid.style.direction = "rtl";
    pairsData.push({ labelL: d.backCover+"(H4)", labelR: d.frontCover+"(H1)", pageL: "H4", pageR: "H1", title: d.coverLabel || "表紙・裏表紙" });
    for (var i = 1; i <= honbun; i += 2) { 
      pairsData.push({ labelL: (i + 1) + " P", labelR: i + " P", pageL: String(i + 1), pageR: String(i), title: i + " - " + (i + 1) + " P" }); 
    }
  } else {
    grid.style.direction = "ltr";
    pairsData.push({ labelL: d.frontCover+"(H1)", labelR: d.backCover+"(H4)", pageL: "H1", pageR: "H4", title: d.coverLabel || "表紙・裏表紙" });
    for (var j = 1; j <= honbun; j += 2) { 
      pairsData.push({ labelL: j + " P", labelR: (j + 1) + " P", pageL: String(j), pageR: String(j + 1), title: j + " - " + (j + 1) + " P" }); 
    }
  }

  pairsData.forEach(function(p) { createPairContainer(grid, p.labelL, p.labelR, p.pageL, p.pageR, p.title); });
  if (wg) { setupDropZone(wg, "枠外"); projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); }); }
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  var container = document.createElement("div"); container.className = "pair-container";
  container.style.direction = "ltr"; 
  var header = document.createElement("div"); header.className = "pair-header"; header.innerText = pairTitle;
  var body = document.createElement("div"); body.className = "pair-body";
  body.appendChild(createPageBox(pageValL, labelL, false)); body.appendChild(createPageBox(pageValR, labelR, false));
  container.appendChild(header); container.appendChild(body); targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText, hasSpread) {
  var box = document.createElement("div"); box.className = "page-box"; box.innerHTML = '<div class="page-label">' + labelText + '</div>';
  setupDropZone(box, pageNum); projectState.cards.filter(function(c) { return c.page === pageNum; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
  return box;
}

function createCardElement(card) {
  var el = document.createElement("div"); el.className = "layout-card"; el.draggable = true; el.id = card.id;
  var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img" alt="サムネイル">') : "";
  var statusColor = getStatusColor(card.status);
  var d = i18nDict[currentLang] || i18nDict.ja;
  var dispStatus = d[card.status] || card.status;
  
  var statusHtml = card.status ? ('<span class="card-badge card-badge-status" style="background-color:' + statusColor + '; color:#fff;">' + dispStatus + '</span>') : "";
  el.innerHTML = imgHtml + '<div class="card-badges-row">' + statusHtml + '</div><div class="card-title">' + card.title + '</div>';
  
  el.addEventListener("dragstart", function(e) { selectedCardIds.clear(); selectedCardIds.add(card.id); e.dataTransfer.setData("text/plain", JSON.stringify(Array.from(selectedCardIds))); });
  el.addEventListener("click", function() { openModal(card); });
  return el;
}

function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);
  element.addEventListener("dragover", function(e) { e.preventDefault(); e.stopPropagation(); });
  element.addEventListener("drop", function(e) {
    e.preventDefault(); e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      var file = e.dataTransfer.files[0]; pushUndo();
      var isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
      var newCardId = "c_" + Date.now();
      var nc = { id: newCardId, title: file.name.replace(/\.[^/.]+$/, ""), page: pageNum, category: isPdf ? "PDF" : "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] };
      
      var existingCards = (projectState.cards || []).filter(c => String(c.page) === String(pageNum));
      projectState.cards.push(nc); saveAndRender();

      uploadCompressedImageToSupabase(file, newCardId).then(function(url) {
        nc.thumbnail = url;
        if (existingCards.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
          showConflictModal([newCardId], pageNum, true);
        } else { syncCardToCloud(nc); saveAndRender(); }
      });
      return;
    }

    var rawData = e.dataTransfer.getData("text/plain"); var draggedIds = [];
    try { draggedIds = JSON.parse(rawData); } catch (err) { if (rawData) draggedIds = [rawData]; }
    if (!draggedIds.length) return;
    
    var existingCardsOnTarget = (projectState.cards || []).filter(c => String(c.page) === String(pageNum) && !draggedIds.includes(c.id));

    if (existingCardsOnTarget.length > 0 && pageNum !== "枠外" && pageNum !== "中止") {
      showConflictModal(draggedIds, pageNum, false);
    } else {
      pushUndo(); var targetP = parseInt(pageNum, 10);
      draggedIds.forEach(function(id, idx) {
        var card = projectState.cards.find(function(c) { return c.id === id; });
        if (card) { if (!isNaN(targetP)) card.page = String(targetP + idx); else card.page = pageNum; syncCardToCloud(card); }
      });
      selectedCardIds.clear(); saveAndRender();
    }
  });
}

function openModal(card) {
  currentEditingCard = card; tempThumbnailBase64 = card.thumbnail || ""; tempChatsList = card.chats ? card.chats.slice() : [];
  tempLinksList = card.links ? card.links.slice() : []; tempFilesList = card.files ? card.files.slice() : [];

  var tEl = document.getElementById("editTitle"); if (tEl) tEl.value = card.title || ""; 
  var cEl = document.getElementById("editCategory"); if (cEl) cEl.value = card.category || "";
  var aEl = document.getElementById("editAssignee"); if (aEl) aEl.value = card.assignee || ""; 
  var mEl = document.getElementById("editMemo"); if (mEl) mEl.value = card.memo || ""; 
  
  if (mEl) {
    var memoBox = mEl.parentElement;
    var previewContainer = document.getElementById("memoImagePreviews");
    if (!previewContainer) {
      previewContainer = document.createElement("div"); previewContainer.id = "memoImagePreviews";
      previewContainer.style.cssText = "display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;";
      memoBox.insertBefore(previewContainer, mEl);
    }
    renderMemoImagePreviews();

    mEl.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "#ebf8ff"; };
    mEl.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = ""; };
    mEl.ondrop = function(e) {
      e.preventDefault(); e.stopPropagation(); mEl.style.backgroundColor = "";
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        Array.from(e.dataTransfer.files).forEach(file => {
          if (file.type.startsWith("image/")) {
            uploadCompressedImageToSupabase(file, "file_" + Date.now()).then(function(url) {
              tempFilesList.push(url); card.files = tempFilesList;
              renderMemoImagePreviews(); triggerAutoSaveCard();
            });
          }
        });
      }
    };
  }

  setupLinkAddLogic(card); setupModalImageDropZone(card); setupModalPageNavigation(card);
  var chatUser = document.getElementById("chatUserInput");
  if (chatUser && currentUser) { chatUser.value = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0]; }
  
  populateStatusOptions(card.status || "未設定"); renderChatThread();
  var editM = document.getElementById("editModal"); if (editM) editM.classList.add("active");
  
  document.querySelectorAll("#editModal button").forEach(b => {
    if (b.innerText && (b.innerText.includes("保存する") || b.innerText.includes("Save"))) { b.style.display = "none"; }
  });
}

function showLargeImageModal(imageUrl) {
  var viewer = document.getElementById("imageViewerModal");
  if (!viewer) {
    viewer = document.createElement("div"); viewer.id = "imageViewerModal"; viewer.className = "modal-overlay";
    viewer.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:10000; display:flex; align-items:center; justify-content:center; cursor:zoom-out;";
    viewer.innerHTML = `<div style="position:relative; max-width:90%; max-height:90%;"><img id="largeImageElement" style="max-width:100%; max-height:85vh; object-fit:contain; border-radius:6px; box-shadow:0 4px 20px rgba(0,0,0,0.5);"><span class="close-btn" style="position:absolute; top:-30px; right:-10px; color:#fff; font-size:30px; cursor:pointer;">&times;</span></div>`;
    document.body.appendChild(viewer);
  }
  document.getElementById("largeImageElement").src = imageUrl;
  viewer.style.display = "flex"; viewer.classList.add("active");
}

function renderMemoImagePreviews() {
  var container = document.getElementById("memoImagePreviews"); if (!container) return;
  container.innerHTML = "";
  tempFilesList.forEach((url, idx) => {
    if(!url) return;
    var wrapper = document.createElement("div");
    wrapper.style.cssText = "position:relative; display:inline-block; cursor:pointer;";
    var img = document.createElement("img");
    img.src = url; img.style.cssText = "width:60px; height:60px; object-fit:cover; border-radius:4px; border:1px solid #cbd5e0; transition:transform 0.1s;";
    img.title = "クリックして拡大"; img.onclick = function(e) { e.stopPropagation(); showLargeImageModal(url); };
    
    var delBtn = document.createElement("span"); delBtn.innerText = "×";
    delBtn.style.cssText = "position:absolute; top:-6px; right:-6px; background:#e74c3c; color:#fff; border-radius:50%; width:16px; height:16px; font-size:10px; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:2;";
    delBtn.onclick = function(e) {
      e.stopPropagation(); tempFilesList.splice(idx, 1);
      if(currentEditingCard) currentEditingCard.files = tempFilesList;
      renderMemoImagePreviews(); triggerAutoSaveCard();
    };
    wrapper.appendChild(img); wrapper.appendChild(delBtn); container.appendChild(wrapper);
  });
}

function setupLinkAddLogic(card) {
  var inputs = Array.from(document.querySelectorAll("#editModal input"));
  var linkNameInput = inputs.find(i => i.placeholder && i.placeholder.includes("リンク名"));
  var linkUrlInput = inputs.find(i => i.placeholder && i.placeholder.includes("URL"));
  var addBtn = Array.from(document.querySelectorAll("#editModal button, #editModal .btn")).find(b => b.innerText && (b.innerText.includes("追加") || b.innerText.includes("Add")));

  var listContainer = document.getElementById("linksListContainer");
  if (!listContainer && linkUrlInput) {
    listContainer = document.createElement("div"); listContainer.id = "linksListContainer";
    listContainer.style.cssText = "margin-top:8px; display:flex; flex-direction:column; gap:4px;";
    linkUrlInput.closest(".form-group, div").appendChild(listContainer);
  }

  var renderLinks = function() {
    if (!listContainer) return;
    listContainer.innerHTML = "";
    tempLinksList.forEach((l, idx) => {
      var item = document.createElement("div");
      item.style.cssText = "display:flex; align-items:center; justify-content:space-between; background:#edf2f7; padding:4px 8px; border-radius:4px; font-size:12px;";
      item.innerHTML = `<a href="${l.url}" target="_blank" style="color:#3182ce; text-decoration:underline;">🔗 ${l.title || l.url}</a><span style="color:#e74c3c; cursor:pointer; font-weight:bold; margin-left:8px;">×</span>`;
      item.querySelector("span").onclick = function() { tempLinksList.splice(idx, 1); card.links = tempLinksList; renderLinks(); triggerAutoSaveCard(); };
      listContainer.appendChild(item);
    });
  };

  if (addBtn) {
    addBtn.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var title = linkNameInput ? linkNameInput.value.trim() : ""; var url = linkUrlInput ? linkUrlInput.value.trim() : "";
      if (!url) return; if (!url.startsWith("http")) url = "https://" + url;
      tempLinksList.push({ title: title || url, url: url }); card.links = tempLinksList;
      if (linkNameInput) linkNameInput.value = ""; if (linkUrlInput) linkUrlInput.value = "";
      renderLinks(); triggerAutoSaveCard();
    };
  }
  renderLinks();
}

function renderModalPreviewImage(card) {
  var previewContainer = document.getElementById("thumbPreviewContainer"); if (!previewContainer) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (card && card.thumbnail) { previewContainer.innerHTML = '<img src="' + card.thumbnail + '" style="width:100%; height:100%; object-fit:contain; border-radius:4px; cursor:pointer;" alt="プレビュー" title="クリックして拡大">'; } 
  else { previewContainer.innerHTML = '<span class="thumb-placeholder">' + (d.dropPlaceholder || "画像・PDFをドラッグ＆ドロップ") + '</span>'; }
}

function setupModalImageDropZone(card) {
  var dropzone = document.getElementById("thumbDropzone"); var fileInput = document.getElementById("thumbFileInput");
  if (!dropzone) return;
  renderModalPreviewImage(card);
  dropzone.onclick = function(e) { 
    if(e.target.id === 'removeThumbBtn') return; 
    if(card && card.thumbnail && e.target.tagName === 'IMG') { showLargeImageModal(card.thumbnail); return; }
    if (fileInput) fileInput.click(); 
  };
  if (fileInput) { fileInput.onchange = function(e) { if (e.target.files && e.target.files.length > 0) handleModalFileUpload(e.target.files[0], card); }; }
  dropzone.ondragover = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "#ebf8ff"; };
  dropzone.ondragleave = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; };
  dropzone.ondrop = function(e) { e.preventDefault(); e.stopPropagation(); dropzone.style.background = "transparent"; if (e.dataTransfer.files && e.dataTransfer.files.length > 0) handleModalFileUpload(e.dataTransfer.files[0], card); };
}

function handleModalFileUpload(file, card) {
  uploadCompressedImageToSupabase(file, card.id).then(function(base64Url) { card.thumbnail = base64Url; setupModalImageDropZone(card); triggerAutoSaveCard(); });
}

function getPageSortValue(pageStr) {
  if (!pageStr) return 9999;
  var p = String(pageStr).toUpperCase();
  if (p === "H1" || p === "表紙") return -2; if (p === "H2" || p === "表紙裏") return -1;
  if (p === "H3" || p === "裏表紙裏") return 9997; if (p === "H4" || p === "裏表紙") return 9998;
  if (p === "枠外") return 10000; if (p === "中止") return 10001;
  var num = parseInt(p, 10); return isNaN(num) ? 9999 : num;
}

function setupModalPageNavigation(currentCard) {
  var prevBtn = document.getElementById("prevPageBtn") || document.querySelector(".left-arrow"); 
  var nextBtn = document.getElementById("nextPageBtn") || document.querySelector(".right-arrow");
  var allCards = projectState.cards || [];
  var sortedCards = allCards.slice().sort(function(a, b) { return getPageSortValue(a.page) - getPageSortValue(b.page); });
  var currentIndex = sortedCards.findIndex(function(c) { return c.id === currentCard.id; });
  if (currentIndex === -1) return;
  var len = sortedCards.length; var isRightBinding = projectState.binding === "right";

  if (prevBtn) {
    var newPrev = prevBtn.cloneNode(true); prevBtn.parentNode.replaceChild(newPrev, prevBtn);
    newPrev.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      var nextIndex = isRightBinding ? (currentIndex + 1) % len : (currentIndex - 1 + len) % len;
      saveModalCardDataToMemory(); openModal(sortedCards[nextIndex]);
    };
  }
  if (nextBtn) {
    var newNext = nextBtn.cloneNode(true); nextBtn.parentNode.replaceChild(newNext, nextBtn);
    newNext.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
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
  } else {
    var d = i18nDict[currentLang] || i18nDict.ja;
    b.innerHTML = '<span style="font-size:11px;color:#a0aec0;text-align:center;">' + (d.statusUnset==="Unset" ? "No comments" : "コメントなし") + '</span>'; 
  }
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
  targetCard.chats = tempChatsList; targetCard.links = tempLinksList; targetCard.files = tempFilesList;
}

function closeModal() { var editM = document.getElementById("editModal"); if (editM) editM.classList.remove("active"); currentEditingCard = null; }
function deleteModalCard() {
  if (!currentEditingCard) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (confirm(d.confirmDeleteCard || "このカードを削除しますか？")) { deleteCardFromCloud(currentEditingCard.id); projectState.cards = projectState.cards.filter(function(c) { return c.id !== currentEditingCard.id; }); closeModal(); saveAndRender(); }
}
