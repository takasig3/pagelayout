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
var selectedCardIds = new Set(); var pendingDropAction = null; var tempSortItemsList = []; var draggedSortIndex = null;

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
        });
      } else if (!window.location.hash.includes('access_token')) {
        showLoginModal();
        saveAndRender();
      }
    });
  } else {
    showLoginModal();
    saveAndRender();
  }
});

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
  var googleBtn = document.getElementById("googleLoginBtn");

  if (signInBtn) {
    signInBtn.addEventListener("click", function() {
      var email = document.getElementById("loginEmail").value.trim();
      var password = document.getElementById("loginPassword").value.trim();
      if (!email || !password) return alert("メールアドレスとパスワードを入力してください。");

      var client = getSupabaseClient();
      if (!client) return alert("Supabase初期化エラー");
      client.auth.signInWithPassword({ email: email, password: password }).then(function(res) {
        if (res.error) {
          alert("ログインエラー: " + res.error.message);
        } else {
          currentUser = res.data.user;
          hideLoginModal();
          fetchProjectAndCardsFromCloud().then(function() { saveAndRender(); });
        }
      });
    });
  }

  if (signUpBtn) {
    signUpBtn.addEventListener("click", function() {
      var email = document.getElementById("loginEmail").value.trim();
      var password = document.getElementById("loginPassword").value.trim();
      if (!email || !password) return alert("メールアドレスとパスワードを入力してください。");
      if (password.length < 6) return alert("パスワードは6文字以上で入力してください。");

      var client = getSupabaseClient();
      if (!client) return alert("Supabase初期化エラー");
      client.auth.signUp({ email: email, password: password }).then(function(res) {
        if (res.error) {
          alert("登録エラー: " + res.error.message);
        } else {
          alert("確認メールを送信しました。\nメール内のリンクをクリックして登録を完了させてください。");
        }
      });
    });
  }

  if (googleBtn) {
    googleBtn.addEventListener("click", function() {
      var client = getSupabaseClient();
      if (!client) return alert("Supabase初期化エラー");
      var redirectTarget = window.location.origin + window.location.pathname;
      client.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: redirectTarget }
      });
    });
  }
}

function fetchProjectAndCardsFromCloud() {
  var client = getSupabaseClient();
  if (!client || !currentUser) return Promise.resolve();

  return client.from('projects').select('*').order('updated_at', { ascending: false }).limit(1).then(function(pRes) {
    if (pRes.data && pRes.data[0]) {
      var p = pRes.data[0];
      projectState.id = p.id || projectState.id;
      projectState.title = p.title || projectState.title;
      projectState.totalPages = p.total_pages || projectState.totalPages;
      projectState.binding = p.binding || projectState.binding;
      projectState.bgImage = p.bg_image || "";
      projectState.collaborators = p.collaborators || projectState.collaborators;
      projectState.customStatuses = p.custom_statuses || projectState.customStatuses;
      allProjectsStore.currentProjectId = projectState.id;
    }

    return client.from('cards').select('*').eq('project_id', projectState.id).then(function(cRes) {
      if (cRes.data && cRes.data.length > 0) {
        projectState.cards = cRes.data.map(function(c) {
          return {
            id: c.id, title: c.title || "無題", page: c.page || "枠外", category: c.category || "未設定", status: c.status || "未設定",
            layoutType: c.layout_type || "normal", assignee: c.assignee || "", memo: c.memo || "", thumbnail: c.thumbnail_url || "",
            files: c.files || [], links: c.links || [], chats: c.chats || []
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
    .on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() {
      fetchProjectAndCardsFromCloud().then(function() { saveAndRender(); });
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'projects', filter: 'id=eq.' + projectState.id }, function() {
      fetchProjectAndCardsFromCloud().then(function() { saveAndRender(); });
    })
    .subscribe();
}

function syncAllCardsToCloudWithDetails() {
  var client = getSupabaseClient();
  if (!client) return Promise.resolve({ success: false, error: "Supabase未初期化" });

  var uId = currentUser ? currentUser.id : "43845eac-f74e-a47b-a56c-e2c6547a8b37";

  return client.from('projects').upsert({
    id: projectState.id, user_id: uId, title: projectState.title, total_pages: projectState.totalPages,
    binding: projectState.binding, bg_image: projectState.bgImage, collaborators: projectState.collaborators,
    custom_statuses: projectState.customStatuses, updated_at: new Date()
  }).then(function(pRes) {
    if (pRes.error) return { success: false, error: "Project Error: " + pRes.error.message };

    if (!projectState.cards || projectState.cards.length === 0) return { success: true, count: 0 };

    var cardRecords = projectState.cards.map(function(c) {
      return {
        id: c.id, project_id: projectState.id, title: c.title, page: c.page, category: c.category, status: c.status,
        layout_type: c.layoutType, assignee: c.assignee, memo: c.memo, thumbnail_url: c.thumbnail, files: c.files, links: c.links, chats: c.chats, updated_at: new Date()
      };
    });

    return client.from('cards').upsert(cardRecords).then(function(cRes) {
      if (cRes.error) return { success: false, error: "Card Error: " + cRes.error.message };
      return { success: true, count: cardRecords.length };
    });
  });
}

function syncProjectToCloud() { syncAllCardsToCloudWithDetails(); }
function syncCardToCloud(c) { syncAllCardsToCloudWithDetails(); }
function syncAllCardsToCloud() { syncAllCardsToCloudWithDetails(); }

function deleteCardFromCloud(id) {
  var client = getSupabaseClient();
  if (client) client.from('cards').delete().eq('id', id);
}function uploadCompressedImageToSupabase(file, cardId) {
  return new Promise(function(resolve) {
    processFileToFastThumbnail(file, 1200, 0.75, function(base64) {
      if (!base64) return resolve("");
      var client = getSupabaseClient();
      if (!client) return resolve(base64);
      fetch(base64).then(function(r) { return r.blob(); }).then(function(blob) {
        var filePath = 'thumbs/' + projectState.id + '/' + cardId + '_' + Date.now() + '.jpg';
        client.storage.from('thumbnails').upload(filePath, blob, { contentType: 'image/jpeg', upsert: true }).then(function(res) {
          if (res.error) return resolve(base64);
          var pubUrl = client.storage.from('thumbnails').getPublicUrl(filePath).data.publicUrl;
          resolve(pubUrl);
        }).catch(function() { resolve(base64); });
      }).catch(function() { resolve(base64); });
    });
  });
}

function promptAddNewStatus() {
  var statusName = prompt("新しいステータス名を入力してください:");
  if (!statusName || statusName.trim() === "") return null;
  statusName = statusName.trim();

  var colorHex = prompt("ステータスの表示カラー（Hex形式）を指定してください:\n例: #ff4757, #2ed573, #1e90ff, #9b59b6", "#1e90ff");
  if (!colorHex || colorHex.trim() === "") colorHex = "#1e90ff";

  var currentList = getStatusList();
  var exists = currentList.find(function(s) { return (typeof s === 'object' ? s.name : s) === statusName; });
  if (!exists) {
    projectState.customStatuses.push({ name: statusName, color: colorHex.trim() });
    syncProjectToCloud();
  }
  return statusName;
}

function getStatusList() {
  if (!projectState.customStatuses || projectState.customStatuses.length === 0) {
    projectState.customStatuses = defaultCustomStatuses.slice();
  }
  return projectState.customStatuses;
}

function getStatusColor(statusName) {
  var list = getStatusList();
  var found = list.find(function(s) {
    return (typeof s === 'object') ? s.name === statusName : s === statusName;
  });
  if (found && typeof found === 'object' && found.color) return found.color;
  return "#718096";
}

function populateStatusOptions(selVal) {
  var s = document.getElementById("editStatus"); if (!s) return;
  s.innerHTML = "";
  var list = getStatusList();
  
  list.forEach(function(stObj) {
    var name = typeof stObj === 'object' ? stObj.name : stObj;
    var o = document.createElement("option"); 
    o.value = name; 
    o.innerText = getTranslatedStatus(name);
    if (name === selVal) o.selected = true; 
    s.appendChild(o);
  });

  var ao = document.createElement("option"); 
  ao.value = "__add_new_status__"; 
  ao.innerText = "+ 新規ステータス追加..."; 
  s.appendChild(ao);
}

function initMentionAutoComplete() {
  var msgInput = document.getElementById("chatMsgInput");
  if (!msgInput) return;

  var pop = document.createElement("div");
  pop.id = "mentionPopup";
  pop.style.cssText = "position:absolute; display:none; background:#ffffff; border:1px solid #cbd5e0; border-radius:6px; box-shadow:0 4px 12px rgba(0,0,0,0.15); z-index:10000; max-height:150px; overflow-y:auto; width:220px;";
  document.body.appendChild(pop);

  msgInput.addEventListener("input", function() {
    var val = msgInput.value;
    var atIndex = val.lastIndexOf("@");
    if (atIndex !== -1 && (atIndex === 0 || val.charAt(atIndex - 1) === " ")) {
      var query = val.slice(atIndex + 1).toLowerCase();
      var members = (projectState.collaborators || []).map(function(m) { return m.name; });
      if (currentUser) {
        var myName = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0];
        if (!members.includes(myName)) members.push(myName);
      }

      var filtered = members.filter(function(m) { return m.toLowerCase().includes(query); });
      if (filtered.length > 0) {
        var rect = msgInput.getBoundingClientRect();
        pop.style.top = (rect.top + window.scrollY - 160) + "px";
        pop.style.left = (rect.left + window.scrollX) + "px";
        pop.style.display = "block";
        pop.innerHTML = "";

        filtered.forEach(function(memberName) {
          var item = document.createElement("div");
          item.style.cssText = "padding:8px 12px; cursor:pointer; font-size:13px; color:#2d3748; border-bottom:1px solid #edf2f7;";
          item.innerText = "👤 " + memberName;
          item.onmouseover = function() { item.style.background = "#ebf8ff"; };
          item.onmouseout = function() { item.style.background = "#fff"; };
          item.onclick = function() {
            var before = val.slice(0, atIndex);
            msgInput.value = before + "@" + memberName + " ";
            pop.style.display = "none";
            msgInput.focus();
          };
          pop.appendChild(item);
        });
      } else { pop.style.display = "none"; }
    } else { pop.style.display = "none"; }
  });

  document.addEventListener("click", function(e) {
    if (e.target !== msgInput && e.target !== pop) pop.style.display = "none";
  });
}

function initEvents() {
  var langSel = document.getElementById("langSelect");
  if (langSel) langSel.addEventListener("change", function(e) { applyLanguage(e.target.value); renderGrid(); });

  var ps = document.getElementById("projectSelect");
  if (ps) {
    ps.addEventListener("change", function(e) {
      var val = e.target.value;
      if (val === "__add_new_project__") {
        var pTitle = prompt("新プロジェクト名:", "新冊子企画");
        if (pTitle && pTitle.trim() !== "") {
          var newProj = {
            id: "proj_" + Date.now(), title: pTitle.trim(), totalPages: 60, binding: "right", bgImage: "",
            collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: defaultCustomStatuses.slice(), cards: []
          };
          allProjectsStore.projects.push(newProj);
          allProjectsStore.currentProjectId = newProj.id;
          projectState = newProj;
          syncProjectToCloud();
          saveAndRender();
        } else {
          ps.value = allProjectsStore.currentProjectId;
        }
      } else {
        allProjectsStore.currentProjectId = val;
        projectState = allProjectsStore.projects.find(function(p) { return p.id === val; }) || allProjectsStore.projects[0];
        if (getSupabaseClient()) fetchProjectAndCardsFromCloud();
        saveAndRender();
      }
    });
  }

  var bindSel = document.getElementById("bindingSelect");
  if (bindSel) {
    bindSel.addEventListener("change", function(e) { 
      pushUndo(); projectState.binding = e.target.value; syncProjectToCloud(); saveAndRender(); 
    });
  }

  var pageSel = document.getElementById("pageSelect");
  if (pageSel) {
    pageSel.addEventListener("change", function(e) {
      var val = parseInt(e.target.value, 10);
      if (!isNaN(val)) {
        pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender();
      }
    });
  }

  var editSt = document.getElementById("editStatus");
  if (editSt) {
    editSt.addEventListener("change", function(e) {
      if (e.target.value === "__add_new_status__") {
        var newSt = promptAddNewStatus();
        if (newSt) { populateStatusOptions(newSt); triggerAutoSaveCard(); }
        else { e.target.value = currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定"; }
      } else { triggerAutoSaveCard(); }
    });
  }

  var layoutSelect = document.getElementById("editLayoutType");
  if (layoutSelect) {
    layoutSelect.addEventListener("change", function(e) {
      var newLayout = e.target.value;
      if (currentEditingCard && newLayout === "spread") {
        var pageNumStr = currentEditingCard.page;
        var pNum = parseInt(pageNumStr, 10);
        if (!isNaN(pNum)) {
          var partnerPage = String(pNum % 2 === 1 ? pNum + 1 : pNum - 1);
          var partnerCards = projectState.cards.filter(function(c) {
            return c.page === partnerPage && c.id !== currentEditingCard.id;
          });

          if (partnerCards.length > 0) {
            pushUndo();
            projectState.cards.forEach(function(c) {
              var cP = parseInt(c.page, 10);
              if (!isNaN(cP) && cP >= parseInt(partnerPage, 10) && c.id !== currentEditingCard.id) {
                c.page = String(cP + 1);
                syncCardToCloud(c);
              }
            });
            alert("見開き設定に伴い、" + partnerPage + "P以降のカードを1ページ後ろへ繰り下げました。");
          }
        }
      }
      triggerAutoSaveCard();
    });
  }

  ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", triggerAutoSaveCard);
      el.addEventListener("change", triggerAutoSaveCard);
    }
  });

  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) {
    sendBtn.addEventListener("click", function() {
      var u = document.getElementById("chatUserInput").value.trim() || "担当者";
      var m = document.getElementById("chatMsgInput").value.trim();
      if (!m) return;
      var d = new Date();
      var timeStr = (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + String(d.getMinutes()).padStart(2, '0');
      
      tempChatsList.push({ user: u, msg: m, time: timeStr });
      document.getElementById("chatMsgInput").value = ""; 
      renderChatThread();
      triggerAutoSaveCard();
    });
  }

  var mClose = document.getElementById("modalCloseBtn");
  if (mClose) mClose.addEventListener("click", closeModal);
  var delBtn = document.getElementById("deleteCardBtn");
  if (delBtn) delBtn.addEventListener("click", deleteModalCard);

  var addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", function() {
      var t = prompt("カード名:", "新規カード");
      if (t) {
        pushUndo();
        var nc = { id: "c_" + Date.now(), title: t, page: "枠外", category: "未設定", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] };
        projectState.cards.push(nc); syncCardToCloud(nc); saveAndRender();
      }
    });
  }
}

function triggerAutoSaveCard() {
  if (!currentEditingCard) return;
  saveModalCardDataToMemory();
  syncCardToCloud(currentEditingCard);
  saveToLocalStorage();
  renderGrid();
}

function renderProjectDropdown() {
  var ps = document.getElementById("projectSelect"); if (!ps) return; ps.innerHTML = "";
  var dict = i18nDict[currentLang] || i18nDict.ja;
  allProjectsStore.projects.forEach(function(p) {
    var opt = document.createElement("option"); opt.value = p.id; opt.innerText = p.title || "無題のプロジェクト";
    if (p.id === allProjectsStore.currentProjectId) opt.selected = true; ps.appendChild(opt);
  });
  var addOpt = document.createElement("option"); addOpt.value = "__add_new_project__"; addOpt.innerText = dict.addNewProj; ps.appendChild(addOpt);
}

function renderPageSelectOptions() {
  var ps = document.getElementById("pageSelect"); if (!ps) return;
  var currentVal = projectState.totalPages || 60;
  ps.innerHTML = "";
  [16, 20, 24, 28, 32, 36, 40, 48, 52, 60, 64, 100].forEach(function(p) {
    var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P";
    if (p === currentVal) opt.selected = true; ps.appendChild(opt);
  });
}

function createCardElement(card) {
  var el = document.createElement("div"); el.className = "layout-card";
  if (card.layoutType === "spread") el.classList.add("layout-spread");
  if (selectedCardIds.has(card.id)) el.classList.add("selected");
  el.draggable = true; el.id = card.id;

  var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img" alt="サムネイル">') : "";
  var statusText = card.status && card.status !== "未設定" ? getTranslatedStatus(card.status) : "";
  var statusColor = getStatusColor(card.status);
  
  var statusHtml = statusText ? ('<span class="card-badge card-badge-status" style="background-color:' + statusColor + '; color:#fff;">' + statusText + '</span>') : "";

  el.innerHTML = imgHtml + '<div class="card-badges-row"><span class="card-badge">' + (card.category || "未設定") + '</span>' + statusHtml + '</div><div class="card-title">' + card.title + '</div>' + (card.assignee ? ('<div class="card-footer">👤 ' + card.assignee + '</div>') : "");
  
  el.addEventListener("dragstart", function(e) {
    if (!selectedCardIds.has(card.id)) { selectedCardIds.clear(); selectedCardIds.add(card.id); }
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
      var file = e.dataTransfer.files[0]; pushUndo();
      var isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf"), newCardId = "c_" + Date.now();
      var nc = { id: newCardId, title: file.name.replace(/\.[^/.]+$/, ""), page: pageNum, category: isPdf ? "PDF" : "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] };
      projectState.cards.push(nc); saveAndRender();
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

function getTranslatedStatus(key) {
  var dict = i18nDict[currentLang] || i18nDict.ja;
  var map = { "未設定": dict.statusUnset, "作成中": dict.statusRough, "一次確認": dict.status1st, "修正中": dict.status2nd, "完了": dict.statusCheck, "承認済": dict.statusDone };
  return map[key] || key;
}

function saveToLocalStorage() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(allProjectsStore)); } catch (e) { console.error(e); } }
function loadFromLocalStorage() {
  var saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      allProjectsStore = JSON.parse(saved);
      projectState = allProjectsStore.projects.find(function(p) { return p.id === allProjectsStore.currentProjectId; }) || allProjectsStore.projects[0];
    } catch (e) { console.error(e); }
  }
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); applyLanguage(currentLang); }

// 🌟 右開きのH1(左)/H4(右)を完全固定＆見開き順制御
function renderGrid() {
  var titleEl = document.getElementById("projectTitle");
  if (titleEl) titleEl.innerText = projectState.title || "📖 新冊子企画";
  document.body.style.backgroundImage = projectState.bgImage ? ("url(" + projectState.bgImage + ")") : "none";

  renderProjectDropdown();
  renderPageSelectOptions();

  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  if (!grid) return;
  grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";

  var pairsData = []; var isRight = projectState.binding === "right", honbun = projectState.totalPages - 2;
  var d = i18nDict[currentLang] || i18nDict.ja;

  if (isRight) {
    pairsData.push({ labelL: "6 P", labelR: "5 P", pageL: "6", pageR: "5", title: "5 - 6 P" });
    pairsData.push({ labelL: "4 P", labelR: "3 P", pageL: "4", pageR: "3", title: "3 - 4 P" });
    pairsData.push({ labelL: "2 P", labelR: "1 P", pageL: "2", pageR: "1", title: "1 - 2 P" });
    // 🌟 表紙(H1)を左(pageL)、裏表紙(H4)を右(pageR)へ固定割り当て
    pairsData.push({ labelL: d.frontCover + "(H1)", labelR: d.backCover + "(H4)", pageL: "H1", pageR: "H4", title: d.coverLabel });
    for (var i = 7; i <= honbun; i += 2) {
      pairsData.push({ labelL: (i + 1) + " P", labelR: i + " P", pageL: String(i + 1), pageR: String(i), title: i + " - " + (i + 1) + " P" });
    }
  } else {
    pairsData.push({ labelL: d.backCover + "(H4)", labelR: d.frontCover + "(H1)", pageL: "H4", pageR: "H1", title: d.coverLabel });
    for (var j = 1; j <= honbun; j += 2) {
      pairsData.push({ labelL: j + " P", labelR: (j + 1) + " P", pageL: String(j), pageR: String(j + 1), title: j + " - " + (j + 1) + " P" });
    }
  }

  pairsData.forEach(function(p) { createPairContainer(grid, p.labelL, p.labelR, p.pageL, p.pageR, p.title); });
  if (wg) { setupDropZone(wg, "枠外"); projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); }); }
  if (cg) { setupDropZone(cg, "中止"); projectState.cards.filter(function(c) { return c.page === "中止"; }).forEach(function(c) { cg.appendChild(createCardElement(c)); }); }
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  var container = document.createElement("div"); container.className = "pair-container";
  var header = document.createElement("div"); header.className = "pair-header"; header.innerText = pairTitle;
  var body = document.createElement("div"); body.className = "pair-body";
  
  var spreadCard = projectState.cards.find(function(c) { return (c.page === pageValL || c.page === pageValR) && c.layoutType === "spread"; });

  body.appendChild(createPageBox(pageValL, labelL, !!spreadCard));
  body.appendChild(createPageBox(pageValR, labelR, !!spreadCard));

  if (spreadCard) body.appendChild(createCardElement(spreadCard));

  container.appendChild(header); container.appendChild(body); targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText, hasSpread) {
  var box = document.createElement("div"); box.className = "page-box";
  box.innerHTML = '<div class="page-label">' + labelText + '</div>';
  setupDropZone(box, pageNum);
  if (!hasSpread) {
    projectState.cards.filter(function(c) { return c.page === pageNum && c.layoutType !== "spread"; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
  }
  return box;
}

// 🌟 モーダル内画像プレビューおよび左右矢印ナビゲーション完全修復
// 🌟 修正版 openModal（プレビュー表示確実化）
function openModal(card) {
  currentEditingCard = card; 
  tempThumbnailBase64 = card.thumbnail || "";
  tempFilesList = card.files ? card.files.slice() : []; 
  tempLinksList = card.links ? card.links.slice() : []; 
  tempChatsList = card.chats ? card.chats.slice() : [];
  
  var tEl = document.getElementById("editTitle"); if (tEl) tEl.value = card.title || ""; 
  var cEl = document.getElementById("editCategory"); if (cEl) cEl.value = card.category || "";
  var aEl = document.getElementById("editAssignee"); if (aEl) aEl.value = card.assignee || ""; 
  var mEl = document.getElementById("editMemo"); if (mEl) mEl.value = card.memo || ""; 
  var lEl = document.getElementById("editLayoutType"); if (lEl) lEl.value = card.layoutType || "normal";
  
  // 🌟 プレビュー要素の確実な取得と描画
  var modalEl = document.getElementById("editModal");
  if (modalEl) {
    // 点線エリア、またはモーダル左側枠を広く検索
    var previewContainer = modalEl.querySelector(".drop-zone-box") || 
                           modalEl.querySelector("#imageDropZone") || 
                           modalEl.querySelector(".modal-preview-area") ||
                           modalEl.querySelector("div[style*='border']");

    if (previewContainer) {
      if (card && card.thumbnail) {
        previewContainer.innerHTML = '<img src="' + card.thumbnail + '" style="max-width:100%; max-height:420px; object-fit:contain; border-radius:6px; display:block; margin:auto;" alt="プレビュー">';
      } else {
        previewContainer.innerHTML = '<div style="color:#a0aec0; text-align:center; padding:40px 20px;">画像・PDFをドラッグ＆ドロップ<br>またはクリックして選択</div>';
      }
    }
  }

  var chatUser = document.getElementById("chatUserInput");
  if (chatUser) {
    if (currentUser) {
      var name = (currentUser.user_metadata && currentUser.user_metadata.full_name) 
        ? currentUser.user_metadata.full_name 
        : currentUser.email.split('@')[0];
      chatUser.value = name;
    } else {
      chatUser.value = "担当者";
    }
  }

  var saveBtn = document.getElementById("saveCardBtn");
  if (saveBtn) {
    saveBtn.className = "";
    saveBtn.style.cssText = "background:none; border:none; color:#a0aec0; font-size:12px; font-weight:normal; box-shadow:none; cursor:default; padding:4px 8px;";
    saveBtn.innerText = "✓ 自動保存中...";
  }

  populateStatusOptions(card.status || "未設定"); 
  renderChatThread();
  
  if (modalEl) modalEl.classList.add("active");
}

function renderModalPreviewImage(card) {
  var previewBox = document.querySelector("#editModal .drop-zone-box") || 
                  document.querySelector("#editModal .modal-preview-area") || 
                  document.getElementById("imageDropZone") ||
                  document.querySelector("#editModal [style*='border']");

  if (previewBox) {
    if (card && card.thumbnail) {
      previewBox.innerHTML = '<img src="' + card.thumbnail + '" style="max-width:100%; max-height:450px; object-fit:contain; border-radius:6px; box-shadow:0 2px 10px rgba(0,0,0,0.12);" alt="プレビュー">';
    } else {
      previewBox.innerHTML = '<div style="color:#a0aec0; text-align:center; padding:40px 20px; font-size:13px; line-height:1.6;">画像・PDFをドラッグ＆ドロップ<br>またはクリックして選択</div>';
    }
  }
}

function setupModalPageNavigation(currentCard) {
  var prevBtn = document.querySelector("#editModal .modal-prev-btn") || 
                document.querySelector("#editModal .modal-arrow-left") ||
                document.querySelectorAll("#editModal button")[0];
  var nextBtn = document.querySelector("#editModal .modal-next-btn") || 
                document.querySelector("#editModal .modal-arrow-right") ||
                document.querySelectorAll("#editModal button")[1];

  var allCards = projectState.cards || [];
  var sortedCards = allCards.slice().sort(function(a, b) {
    var pA = parseInt(a.page, 10) || 999;
    var pB = parseInt(b.page, 10) || 999;
    return pA - pB;
  });

  var currentIndex = sortedCards.findIndex(function(c) { return c.id === currentCard.id; });

  if (prevBtn) {
    prevBtn.onclick = function(e) {
      e.stopPropagation();
      if (currentIndex > 0) {
        saveModalCardDataToMemory();
        openModal(sortedCards[currentIndex - 1]);
      }
    };
  }

  if (nextBtn) {
    nextBtn.onclick = function(e) {
      e.stopPropagation();
      if (currentIndex < sortedCards.length - 1) {
        saveModalCardDataToMemory();
        openModal(sortedCards[currentIndex + 1]);
      }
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
  var lEl = document.getElementById("editLayoutType"); if (lEl) targetCard.layoutType = lEl.value || "normal";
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

function pushUndo() { 
  undoStack.push(JSON.stringify(projectState)); 
}
