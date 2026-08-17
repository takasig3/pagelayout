/* Copyright (c) 2026 PageLayout. All rights reserved. */
if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

var SUPABASE_URL = 'https://ljkdezzgexmcjkfqydvh.supabase.co';
var SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxqa2RlenpnZXhtY2prZnF5ZHZoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYzMTQ5NjksImV4cCI6MjEwMTg5MDk2OX0.KUIJQ41owOwl3404UQffErFqos-gTW4LePbTbJ_Cejo';

var supabaseClient = null;

function getSupabaseClient() {
  if (supabaseClient) return supabaseClient;
  var sdk = window.supabase;
  if (sdk && typeof sdk.createClient === 'function' && SUPABASE_URL && SUPABASE_KEY) {
    try {
      supabaseClient = sdk.createClient(SUPABASE_URL, SUPABASE_KEY);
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
var userSubscriptionPlan = 'premium';

var i18nDict = {
  ja: {
    undo: "戻る", redo: "進む", binding: "綴じ方向:", leftBinding: "左開き (カタログ・パンフ・資料)", rightBinding: "右開き (縦書き・社内報・報告書)",
    totalPages: "総ページ数:", invite: "メンバー招待", bgChange: "背景変更", addCard: "+ 新規カード追加", exportPdf: "PDF出力", exportJpg: "JPG出力",
    exportJson: "保存(JSON)", importJson: "復元(JSON)", sortModalBtn: "📋 順序変更", collaborators: "👥 共同編集メンバー", wakugai: "📦 枠外・未配置カード置き場", chushi: "🛑 中止コース / 未使用",
    editModalTitle: "カードの詳細編集", dropPlaceholder: "画像・PDFをドラッグ＆ドロップ<br>またはクリックして選択", deleteImage: "画像を削除", cardTitle: "タイトル・ファイル名", category: "カテゴリ / エリア", status: "ステータス (進行状況)", layoutStyle: "配置スタイル (重ね/見開き)",
    styleNormal: "通常 (1P 全幅)", styleSpread: "見開き (2Pにまたがる)", styleStack: "重ねる (縦積み)", assignee: "担当者", links: "🔗 関連Webリンク・データフォルダ", addLink: "+ 追加", memo: "詳細メモ・指示事項 （※画像スクショや添付ファイルを直接ドロップ可能）",
    memoPlaceholder: "注意事項や文字校正などのメモ...（※画像ファイルをドロップするとプレビュー添付されます）",
    chat: "💬 チャット・コメントスレッド", send: "送信", deleteCard: "カード削除", save: "自動保存中...", inviteTitle: "✉️ 共同編集メンバー招待", inviteEmail: "招待するメンバーのメールアドレス", inviteMsg: "挨拶文・招待メッセージ", cancel: "キャンセル", sendInvite: "招待メール送信",
    conflictTitle: "🔀 移動先の配置方法を選択", conflictMsg: "移動先には既にカードが配置されています。どのように配置しますか？", shiftOpt: "➡️ 以降の各ページを後ろにずらす", swapOpt: "🔄 カードの位置を入れ替える", stackOpt: "🥞 重ねる (同じページに縦積み)",
    coverLabel: "表紙・裏表紙", frontCover: "表紙", backCover: "裏表紙", spreadLabel: "", youOwner: "あなた (作成者)", statusUnset: "未設定", statusRough: "作成中", status1st: "一次確認", status2nd: "修正中", statusCheck: "完了", statusDone: "承認済",
    sortModalTitle: "📋 リスト表示でページ順を並び替え", sortModalDesc: "行を上下にドラッグ＆ドロップ、または右側のボタンで順序を入れ替えてください。", sortSaveBtn: "順序を確定する", emptyPageTitle: "(空白ページ)", btnUp: "▲ 上へ", btnDown: "▼ 下へ", spreadTag: "[見開き]", blankThumb: "白紙",
    menuExport: "⚙️ 書き出し / 保存 ▾", menuTools: "🛠️ ツール ▾", addNewProj: "+ 新規プロジェクト作成...",
    planStandard: "(スタンダード)", planPremium: "(プレミアム)", addCustomPage: "+ カスタムページ数を指定..."
  },
  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:", leftBinding: "Left-bound (Brochures / Catalogs)", rightBinding: "Right-bound (Reports / Newsletters)",
    totalPages: "Total Pages:", invite: "Invite Member", bgChange: "Change Background", addCard: "+ Add Card", exportPdf: "Export PDF", exportJpg: "Export JPG",
    exportJson: "Backup (JSON)", importJson: "Restore (JSON)", sortModalBtn: "📋 Reorder", collaborators: "👥 Collaborators", wakugai: "📦 Unassigned Cards Area", chushi: "🛑 Canceled / Unused",
    editModalTitle: "Card Details & Edit", dropPlaceholder: "Drag & Drop Image/PDF<br>or click to select", deleteImage: "Delete Image", cardTitle: "Title / File Name", category: "Category / Area", status: "Status", layoutStyle: "Layout Style",
    styleNormal: "Normal (1 Page)", styleSpread: "Spread (2 Pages)", styleStack: "Stack (Vertical)", assignee: "Assignee", links: "🔗 Web Links & Folders", addLink: "+ Add", memo: "Notes & Instructions (*Drop screenshots/files directly to attach)",
    memoPlaceholder: "Notes, proofreading instructions, etc... (*Dropping a file adds its name as a reference note)",
    chat: "💬 Comments Thread", send: "Send", deleteCard: "Delete Card", save: "Auto Saved", inviteTitle: "✉️ Invite Collaborator", inviteEmail: "Email Address", inviteMsg: "Invitation Message", cancel: "Cancel", sendInvite: "Send Invitation",
    conflictTitle: "🔀 Choose Placement Action", conflictMsg: "A card already exists at the destination. How would you like to place it?", shiftOpt: "➡️ Shift pages backward", swapOpt: "🔄 Swap card positions", stackOpt: "🥞 Stack vertically",
    coverLabel: "Covers", frontCover: "Front Cover", backCover: "Back Cover", spreadLabel: "", youOwner: "You (Owner)", statusUnset: "Unset", statusRough: "Draft", status1st: "1st Review", status2nd: "Revision", statusCheck: "Completed", statusDone: "Approved",
    sortModalTitle: "📋 Reorder Pages in List View", sortModalDesc: "Drag and drop rows or use the arrow buttons to reorder pages.", sortSaveBtn: "Confirm Order", emptyPageTitle: "(Blank Page)", btnUp: "▲ Up", btnDown: "▼ Down", spreadTag: "[Spread]", blankThumb: "Blank",
    menuExport: "⚙️ Export / Save ▾", menuTools: "🛠️ Tools ▾", addNewProj: "+ Create New Project...",
    planStandard: "(Standard)", planPremium: "(Premium)", addCustomPage: "+ Custom Page Count..."
  }
};

var currentLang = "ja";
var allProjectsStore = {
  currentProjectId: "proj_default",
  projects: [{
    id: "proj_default", title: "製品カタログ構成案", totalPages: 20, binding: "left", bgImage: "",
    collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }],
    customStatuses: ["未設定", "作成中", "一次確認", "修正中", "完了", "承認済"], cards: []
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
  initPaymentEvents();
  injectDebugSyncButton(); // 🌟 緊急同期ボタンを生成
  
  var client = getSupabaseClient();
  if (client) {
    client.auth.onAuthStateChange(function(event, session) {
      if (session && session.user) {
        currentUser = session.user;
        checkUserSubscription().then(function() {
          fetchProjectAndCardsFromCloud().then(function() {
            subscribeToCloudChanges();
            saveAndRender();
          });
        });
      }
    });

    checkUserSession().then(function() {
      if (currentUser) {
        fetchProjectAndCardsFromCloud().then(function() {
          subscribeToCloudChanges();
          saveAndRender();
        }).catch(function(err) {
          console.error("Cloud fetch error:", err);
          saveAndRender();
        });
      } else {
        showLoginModal();
        saveAndRender();
      }
    }).catch(function(err) {
      console.error("Session check error:", err);
      showLoginModal();
      saveAndRender();
    });
  } else {
    showLoginModal();
    saveAndRender();
  }
});

// 🌟 画面上に「クラウドへ強制同期」ボタンを追加
function injectDebugSyncButton() {
  var btn = document.createElement("button");
  btn.innerText = "☁️ クラウドへ強制同期";
  btn.style.cssText = "position:fixed; bottom:20px; right:20px; z-index:99999; padding:12px 20px; background:#ff4757; color:#fff; border:none; border-radius:30px; font-weight:bold; box-shadow:0 4px 15px rgba(255,71,87,0.4); cursor:pointer;";
  btn.onclick = function() {
    btn.innerText = "⏳ 送信中...";
    btn.style.background = "#ffa502";
    syncAllCardsToCloudWithDetails().then(function(res) {
      if (res.success) {
        btn.innerText = "✅ 同期完了！";
        btn.style.background = "#2ed573";
        alert("成功！" + res.count + "件のカードをクラウドへ送信しました。Supabaseで確認してください。");
      } else {
        btn.innerText = "❌ 送信失敗";
        btn.style.background = "#ff4757";
        alert("送信失敗エラー:\n" + res.error);
      }
    });
  };
  document.body.appendChild(btn);
}

function showLoginModal() {
  var lm = document.getElementById("loginModal");
  if (lm) {
    lm.classList.add("active");
    lm.style.display = "flex";
  }
}

function openPaymentModal() {
  var pm = document.getElementById("paymentModal");
  if (pm) {
    pm.classList.add("active");
    pm.style.display = "flex";
  }
}

function initPaymentEvents() {
  document.querySelectorAll(".checkout-plan-btn").forEach(function(btn) {
    btn.addEventListener("click", function() {
      var plan = btn.getAttribute("data-plan");
      var standardUrl = "https://buy.stripe.com/YOUR_STANDARD_LINK";
      var premiumUrl = "https://buy.stripe.com/YOUR_PREMIUM_LINK";
      var targetUrl = (plan === 'standard') ? standardUrl : premiumUrl;

      if (currentUser) {
        window.location.href = targetUrl + "?prefilled_email=" + encodeURIComponent(currentUser.email) + "&client_reference_id=" + currentUser.id;
      } else {
        window.location.href = targetUrl;
      }
    });
  });

  var pmClose = document.getElementById("paymentModalCloseBtn");
  if (pmClose) {
    pmClose.addEventListener("click", function() {
      var pm = document.getElementById("paymentModal");
      if (pm) {
        pm.classList.remove("active");
        pm.style.display = "none";
      }
    });
  }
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
          location.reload();
        }
      });
    });
  }

  if (signUpBtn) {
    signUpBtn.addEventListener("click", function() {
      var email = document.getElementById("loginEmail").value.trim();
      var password = document.getElementById("loginPassword").value.trim();
      if (!email || !password) return alert("メールアドレスとパスワードを入力してください。");
      if (password.length < 6) return alert("パスワードは6文字以上で指定してください。");

      var client = getSupabaseClient();
      if (!client) return alert("Supabase初期化エラー");
      client.auth.signUp({ email: email, password: password }).then(function(res) {
        if (res.error) {
          alert("登録エラー: " + res.error.message);
        } else {
          alert("アカウント登録完了！");
          location.reload();
        }
      });
    });
  }

  if (googleBtn) {
    googleBtn.addEventListener("click", function() {
      var client = getSupabaseClient();
      if (!client) return alert("Supabase初期化エラー");
      
      var redirectTarget = window.location.origin.includes("app.p-layout.com") 
        ? window.location.origin + window.location.pathname
        : "https://app.p-layout.com";

      client.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: redirectTarget }
      });
    });
  }
}

function checkUserSubscription() {
  var client = getSupabaseClient();
  if (!client || !currentUser) return Promise.resolve();
  return client.from('subscriptions').select('plan_type, status').eq('user_id', currentUser.id).then(function(subRes) {
    userSubscriptionPlan = 'premium';
  });
}

function checkUserSession() {
  var client = getSupabaseClient();
  if (!client) return Promise.resolve();
  return client.auth.getUser().then(function(res) {
    if (res.data && res.data.user) {
      currentUser = res.data.user;
      var userName = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0];
      
      var chatUser = document.getElementById("chatUserInput");
      if (chatUser) {
        chatUser.value = userName;
        chatUser.readOnly = true;
      }
      
      var lm = document.getElementById("loginModal");
      if (lm) {
        lm.classList.remove("active");
        lm.style.display = "none";
      }

      return checkUserSubscription();
    }
  });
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
  
  client.channel('cards_' + projectState.id).on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() {
    fetchProjectAndCardsFromCloud().then(function() { saveAndRender(); });
  }).subscribe();

  client.channel('proj_' + projectState.id).on('postgres_changes', { event: '*', schema: 'public', table: 'projects', filter: 'id=eq.' + projectState.id }, function() {
    fetchProjectAndCardsFromCloud().then(function() { saveAndRender(); });
  }).subscribe();
}

// 🌟 エラー内容を返却する強力版一括送信処理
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

    if (!projectState.cards || projectState.cards.length === 0) {
      return { success: true, count: 0 };
    }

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
}

function uploadCompressedImageToSupabase(file, cardId) {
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

function uploadBackgroundImageToSupabase(file) {
  return new Promise(function(resolve) {
    processFileToFastThumbnail(file, 1600, 0.8, function(base64) {
      if (!base64) return resolve("");
      var client = getSupabaseClient();
      if (!client) return resolve(base64);
      fetch(base64).then(function(r) { return r.blob(); }).then(function(blob) {
        var filePath = 'bg/' + projectState.id + '_' + Date.now() + '.jpg';
        client.storage.from('thumbnails').upload(filePath, blob, { contentType: 'image/jpeg', upsert: true }).then(function(res) {
          if (res.error) return resolve(base64);
          var pubUrl = client.storage.from('thumbnails').getPublicUrl(filePath).data.publicUrl;
          resolve(pubUrl);
        }).catch(function() { resolve(base64); });
      }).catch(function() { resolve(base64); });
    });
  });
}

function applyLanguage(lang) {
  currentLang = lang;
  var dict = i18nDict[lang] || i18nDict.ja;
  document.querySelectorAll("[data-i18n]").forEach(function(el) {
    var key = el.getAttribute("data-i18n");
    if (dict[key]) el.innerHTML = dict[key];
  });
  
  var editMemoEl = document.getElementById("editMemo");
  if (editMemoEl && dict.memoPlaceholder) {
    editMemoEl.placeholder = dict.memoPlaceholder;
  }

  var bindSel = document.getElementById("bindingSelect");
  if (bindSel) {
    bindSel.options[0].text = dict.leftBinding;
    bindSel.options[1].text = dict.rightBinding;
  }

  renderProjectDropdown();
  renderPageSelectOptions();
}

function getTranslatedStatus(key) {
  var dict = i18nDict[currentLang] || i18nDict.ja;
  var map = { "未設定": dict.statusUnset, "作成中": dict.statusRough, "一次確認": dict.status1st, "修正中": dict.status2nd, "完了": dict.statusCheck, "承認済": dict.statusDone };
  return map[key] || key;
}

function renderPageSelectOptions() {
  var ps = document.getElementById("pageSelect");
  if (!ps) return;
  var dict = i18nDict[currentLang] || i18nDict.ja;
  var currentVal = projectState.totalPages || 20;

  var standardPages = [16, 20, 24, 28, 32, 36, 40, 48];
  var premiumPages = [52, 60, 64];

  if (!standardPages.includes(currentVal) && !premiumPages.includes(currentVal)) {
    if (currentVal <= 48) standardPages.push(currentVal);
    else premiumPages.push(currentVal);
    standardPages.sort(function(a,b){return a-b;});
    premiumPages.sort(function(a,b){return a-b;});
  }

  ps.innerHTML = "";
  standardPages.forEach(function(p) {
    var opt = document.createElement("option");
    opt.value = p;
    opt.innerText = p + " P " + (p > 20 ? dict.planStandard : "");
    if (p === currentVal) opt.selected = true;
    ps.appendChild(opt);
  });

  premiumPages.forEach(function(p) {
    var opt = document.createElement("option");
    opt.value = p;
    opt.innerText = p + " P " + dict.planPremium;
    if (p === currentVal) opt.selected = true;
    ps.appendChild(opt);
  });

  var customOpt = document.createElement("option");
  customOpt.value = "__add_custom_page__";
  customOpt.innerText = dict.addCustomPage;
  ps.appendChild(customOpt);
}

function initEvents() {
  document.getElementById("langSelect").addEventListener("change", function(e) { applyLanguage(e.target.value); renderGrid(); });
  
  var ps = document.getElementById("projectSelect");
  if (ps) {
    ps.addEventListener("change", function(e) {
      var val = e.target.value;
      if (val === "__add_new_project__") {
        var pTitle = prompt("新プロジェクト名:", "製品カタログ構成案");
        if (pTitle && pTitle.trim() !== "") {
          var newProj = {
            id: "proj_" + Date.now(), title: pTitle.trim(), totalPages: 20, binding: "left", bgImage: "",
            collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: ["未設定", "作成中", "一次確認", "修正中", "完了", "承認済"], cards: []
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

  document.getElementById("deleteProjectBtn").addEventListener("click", function() {
    if (confirm("プロジェクト「" + projectState.title + "」を削除しますか？")) {
      pushUndo();
      allProjectsStore.projects = allProjectsStore.projects.filter(function(p) { return p.id !== projectState.id; });
      if (allProjectsStore.projects.length === 0) {
        allProjectsStore.projects.push({
          id: "proj_" + Date.now(), title: "製品カタログ構成案", totalPages: 20, binding: "left", bgImage: "",
          collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: ["未設定", "作成中", "一次確認", "修正中", "完了", "承認済"], cards: []
        });
      }
      allProjectsStore.currentProjectId = allProjectsStore.projects[0].id;
      projectState = allProjectsStore.projects[0];
      syncProjectToCloud();
      saveAndRender();
    }
  });

  document.getElementById("bindingSelect").addEventListener("change", function(e) { 
    pushUndo(); 
    projectState.binding = e.target.value; 
    syncProjectToCloud();
    saveAndRender(); 
  });
  
  document.getElementById("pageSelect").addEventListener("change", function(e) {
    var val = e.target.value;
    if (val === "__add_custom_page__") {
      var customNum = prompt("設定したいページ数を偶数で入力してください:", "52");
      var parsedNum = parseInt(customNum, 10);
      if (isNaN(parsedNum) || parsedNum < 4) {
        alert("有効なページ数を入力してください。");
        e.target.value = projectState.totalPages;
        return;
      }
      if (parsedNum % 2 !== 0) parsedNum += 1;

      pushUndo();
      projectState.totalPages = parsedNum;
      syncProjectToCloud();
      saveAndRender();
      return;
    }

    var requestedPages = parseInt(val, 10);
    pushUndo();
    projectState.totalPages = requestedPages;
    syncProjectToCloud();
    saveAndRender();
  });

  document.getElementById("openSortModalBtn").addEventListener("click", openSortModal);
  document.getElementById("sortModalCloseBtn").addEventListener("click", function() { document.getElementById("sortModal").classList.remove("active"); });
  document.getElementById("sortCancelBtn").addEventListener("click", function() { document.getElementById("sortModal").classList.remove("active"); });
  document.getElementById("sortSaveBtn").addEventListener("click", saveSortedCards);

  document.getElementById("editStatus").addEventListener("change", function(e) {
    if (e.target.value === "__add_new_status__") {
      var newSt = prompt("新ステータス名:");
      if (newSt && newSt.trim() !== "") {
        if (!projectState.customStatuses.includes(newSt.trim())) projectState.customStatuses.push(newSt.trim());
        populateStatusOptions(newSt.trim());
        syncProjectToCloud();
        triggerAutoSaveCard();
      } else {
        e.target.value = currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定";
      }
    } else {
      triggerAutoSaveCard();
    }
  });

  ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", triggerAutoSaveCard);
      el.addEventListener("change", triggerAutoSaveCard);
    }
  });

  var layoutSelect = document.getElementById("editLayoutType");
  if (layoutSelect) {
    layoutSelect.addEventListener("change", triggerAutoSaveCard);
  }

  document.getElementById("addLinkBtn").addEventListener("click", function() {
    var nameInput = document.getElementById("linkNameInput"), urlInput = document.getElementById("linkUrlInput");
    var nv = nameInput.value.trim(), uv = urlInput.value.trim();
    if (!uv) { alert("URLを入力してください。"); return; }
    tempLinksList.push({ name: nv || uv, url: uv });
    nameInput.value = ""; urlInput.value = ""; renderLinksList();
    triggerAutoSaveCard();
  });

  var memo = document.getElementById("editMemo");
  memo.addEventListener("dragover", function(e) { e.preventDefault(); });
  memo.addEventListener("drop", function(e) {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      Array.from(e.dataTransfer.files).forEach(function(f) {
        if (f.type.startsWith("image/")) {
          uploadCompressedImageToSupabase(f, "memo_" + Date.now()).then(function(imgUrl) {
            tempFilesList.push({ name: f.name, url: imgUrl, isImage: true });
            renderAttachmentsList();
            triggerAutoSaveCard();
          });
        } else {
          tempFilesList.push({ name: f.name, isImage: false });
          renderAttachmentsList();
          triggerAutoSaveCard();
        }
      });
    }
  });

  document.getElementById("sendChatBtn").addEventListener("click", function() {
    var u = document.getElementById("chatUserInput").value.trim() || "担当者", m = document.getElementById("chatMsgInput").value.trim();
    if (!m) return;
    var d = new Date();
    
    if (m.includes("@")) {
      var match = m.match(/@([^\s]+)/);
      if (match && match[1]) {
        alert("💬 メンバー「@" + match[1] + "」へのメンション通知メッセージが登録されました！");
      }
    }

    tempChatsList.push({ user: u, msg: m, time: (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + String(d.getMinutes()).padStart(2, '0') });
    document.getElementById("chatMsgInput").value = ""; renderChatThread();
    triggerAutoSaveCard();
  });

  document.getElementById("prevPageBtn").addEventListener("click", function() { navigateCardByPageOrder(-1); });
  document.getElementById("nextPageBtn").addEventListener("click", function() { navigateCardByPageOrder(1); });
  document.getElementById("conflictShiftBtn").addEventListener("click", function() { executeConflictAction("shift"); });
  document.getElementById("conflictSwapBtn").addEventListener("click", function() { executeConflictAction("swap"); });
  document.getElementById("conflictStackBtn").addEventListener("click", function() { executeConflictAction("stack"); });
  document.getElementById("conflictModalCloseBtn").addEventListener("click", function() { document.getElementById("conflictModal").classList.remove("active"); });

  document.querySelectorAll(".modal-backdrop").forEach(function(b) {
    b.addEventListener("click", function(e) {
      if (e.target === b && b.id !== "loginModal" && b.id !== "paymentModal") {
        b.classList.remove("active"); currentEditingCard = null;
      }
    });
  });

  document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
  
  var saveBtn = document.getElementById("saveCardBtn");
  if (saveBtn) saveBtn.style.display = "none";

  document.getElementById("deleteCardBtn").addEventListener("click", deleteModalCard);

  var dropzone = document.getElementById("thumbDropzone"), fileInput = document.getElementById("thumbFileInput");
  dropzone.addEventListener("click", function() { fileInput.click(); });
  dropzone.addEventListener("dragover", function(e) { e.preventDefault(); });
  dropzone.addEventListener("drop", function(e) {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      uploadCompressedImageToSupabase(e.dataTransfer.files[0], currentEditingCard ? currentEditingCard.id : "temp").then(function(url) {
        tempThumbnailBase64 = url; updateModalThumbPreview(url);
        triggerAutoSaveCard();
      });
    }
  });

  fileInput.addEventListener("change", function(e) {
    if (e.target.files && e.target.files[0]) {
      uploadCompressedImageToSupabase(e.target.files[0], currentEditingCard ? currentEditingCard.id : "temp").then(function(url) {
        tempThumbnailBase64 = url; updateModalThumbPreview(url);
        triggerAutoSaveCard();
      });
    }
  });

  document.getElementById("removeThumbBtn").addEventListener("click", function() {
    tempThumbnailBase64 = ""; updateModalThumbPreview("");
    triggerAutoSaveCard();
  });
  
  document.getElementById("undoBtn").addEventListener("click", executeUndo);
  document.getElementById("redoBtn").addEventListener("click", executeRedo);
  document.getElementById("exportPdfBtn").addEventListener("click", function() { exportBoardToImage('pdf'); });
  document.getElementById("exportJpgBtn").addEventListener("click", function() { exportBoardToImage('jpg'); });

  document.getElementById("exportJsonBtn").addEventListener("click", function() {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(allProjectsStore, null, 2)], { type: "application/json" }));
    a.download = "PageLayout_Backup_" + new Date().toISOString().slice(0, 10) + ".json"; a.click();
  });

  document.getElementById("importJsonInput").addEventListener("change", function(e) {
    var f = e.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function(evt) {
      try {
        var imp = JSON.parse(evt.target.result);
        if (imp && imp.projects) {
          allProjectsStore = imp;
          projectState = allProjectsStore.projects.find(function(p) { return p.id === allProjectsStore.currentProjectId; }) || allProjectsStore.projects[0];
          
          syncAllCardsToCloud();
          saveAndRender(); 
          alert("復元およびクラウド同期が完了しました！");
        }
      } catch (err) { alert("読み込み失敗"); }
    };
    r.readAsText(f);
  });

  var bgBtn = document.getElementById("bgChangeBtn"), bgInput = document.getElementById("bgFileInput");
  if (bgBtn && bgInput) {
    bgBtn.addEventListener("click", function() {
      if (projectState.bgImage && confirm("背景画像をリセットしますか？")) { 
        pushUndo(); 
        projectState.bgImage = ""; 
        syncProjectToCloud();
        saveAndRender(); 
      }
      else bgInput.click();
    });
    bgInput.addEventListener("change", function(e) {
      if (e.target.files && e.target.files[0]) {
        uploadBackgroundImageToSupabase(e.target.files[0]).then(function(url) {
          pushUndo();
          projectState.bgImage = url;
          syncProjectToCloud();
          saveAndRender();
        });
      }
    });
  }

  var shareBtn = document.getElementById("shareBtn"), inviteModal = document.getElementById("inviteModal");
  if (shareBtn && inviteModal) {
    shareBtn.addEventListener("click", function() {
      document.getElementById("inviteEmail").value = ""; document.getElementById("inviteMessage").value = ""; inviteModal.classList.add("active");
    });
    document.getElementById("inviteModalCloseBtn").addEventListener("click", function() { inviteModal.classList.remove("active"); });
    document.getElementById("inviteCancelBtn").addEventListener("click", function() { inviteModal.classList.remove("active"); });
    
    document.getElementById("sendInviteBtn").addEventListener("click", function() {
      var email = document.getElementById("inviteEmail").value.trim();
      if (!email) return alert("メールアドレスを入力してください。");
      pushUndo(); projectState.collaborators.push({ email: email, name: email.split("@")[0] });
      syncProjectToCloud();
      inviteModal.classList.remove("active"); saveAndRender(); alert("「" + email + "」宛に招待メールを送信しました。");
    });
  }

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

function openSortModal() {
  var d = i18nDict[currentLang] || i18nDict.ja; tempSortItemsList = [];
  var h1Card = projectState.cards.find(function(c) { return c.page === 'H1'; });
  tempSortItemsList.push({ pageLabel: d.frontCover + "(H1)", card: h1Card || null });

  for (var p = 1; p <= projectState.totalPages - 2; p++) {
    var sp = projectState.cards.find(function(c) { return c.page === String(p) && c.layoutType === 'spread'; });
    var nm = projectState.cards.find(function(c) { return c.page === String(p) && c.layoutType !== 'spread'; });
    if (sp) { tempSortItemsList.push({ pageLabel: p + "-" + (p + 1) + "P", card: sp }); p++; }
    else tempSortItemsList.push({ pageLabel: p + "P", card: nm || null });
  }

  var h4Card = projectState.cards.find(function(c) { return c.page === 'H4'; });
  tempSortItemsList.push({ pageLabel: d.backCover + "(H4)", card: h4Card || null });

  renderSortListUI(); document.getElementById("sortModal").classList.add("active");
}

function renderSortListUI() {
  var c = document.getElementById("sortableCardList"), d = i18nDict[currentLang] || i18nDict.ja; c.innerHTML = "";
  tempSortItemsList.forEach(function(item, idx) {
    var row = document.createElement("div"); row.className = "sort-item"; row.draggable = true; row.dataset.index = idx;
    var card = item.card, isBlank = !card;
    var th = isBlank ? '<div class="sort-thumb-empty">' + d.blankThumb + '</div>' : (card.thumbnail ? '<img src="' + card.thumbnail + '" class="sort-thumb-mini">' : '<div class="sort-thumb-empty">' + d.blankThumb + '</div>');
    row.innerHTML = '<div class="sort-item-info"><span class="sort-page-tag ' + (isBlank ? 'empty-tag' : '') + '">' + item.pageLabel + '</span>' + th + '<strong>' + (isBlank ? d.emptyPageTitle : card.title) + '</strong>' + (card && card.layoutType === 'spread' ? '<span style="color:#ff9f43;font-weight:bold;">' + d.spreadTag + '</span>' : '') + '</div><div class="sort-item-actions"><button class="sort-btn" onclick="moveSortItem(' + idx + ',-1)">' + d.btnUp + '</button><button class="sort-btn" onclick="moveSortItem(' + idx + ',1)">' + d.btnDown + '</button></div>';
    row.addEventListener("dragstart", function() { draggedSortIndex = idx; row.classList.add("dragging"); });
    row.addEventListener("dragend", function() { row.classList.remove("dragging"); });
    row.addEventListener("dragover", function(e) { e.preventDefault(); });
    row.addEventListener("drop", function(e) {
      e.preventDefault();
      if (draggedSortIndex !== null && draggedSortIndex !== idx) {
        var moved = tempSortItemsList.splice(draggedSortIndex, 1)[0];
        tempSortItemsList.splice(idx, 0, moved); draggedSortIndex = null; renderSortListUI();
      }
    });
    c.appendChild(row);
  });
}

window.moveSortItem = function(i, dir) {
  var t = i + dir; if (t < 0 || t >= tempSortItemsList.length) return;
  var temp = tempSortItemsList[i]; tempSortItemsList[i] = tempSortItemsList[t]; tempSortItemsList[t] = temp; renderSortListUI();
};

function saveSortedCards() {
  pushUndo(); var cP = 1;
  tempSortItemsList.forEach(function(item) {
    var card = item.card, l = item.pageLabel;
    if (card) {
      card.page = l.includes('H1') ? 'H1' : (l.includes('H4') ? 'H4' : String(cP));
      syncCardToCloud(card);
    }
    if (!l.includes('H1') && !l.includes('H4')) cP += (card && card.layoutType === 'spread') ? 2 : 1;
  });
  document.getElementById("sortModal").classList.remove("active"); saveAndRender();
}

function processFileToFastThumbnail(file, maxPx, quality, cb) {
  if (!file) return cb("");
  if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
    if (window.pdfjsLib) {
      var fr = new FileReader();
      fr.onload = function() {
        pdfjsLib.getDocument(new Uint8Array(this.result)).promise.then(function(pdf) {
          pdf.getPage(1).then(function(page) {
            var vp = page.getViewport({ scale: 2.0 }), cv = document.createElement('canvas'), ctx = cv.getContext('2d');
            cv.height = vp.height; cv.width = vp.width;
            page.render({ canvasContext: ctx, viewport: vp }).promise.then(function() {
              var scv = document.createElement('canvas'); var w = cv.width, h = cv.height;
              if (w > maxPx) { h *= maxPx / w; w = maxPx; } scv.width = w; scv.height = h;
              scv.getContext('2d').drawImage(cv, 0, 0, w, h); cb(scv.toDataURL("image/jpeg", quality));
            });
          });
        });
      };
      fr.readAsArrayBuffer(file); return;
    }
  }
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var cv = document.createElement("canvas"); var w = img.width, h = img.height;
      if (w > maxPx) { h *= maxPx / w; w = maxPx; } cv.width = w; cv.height = h;
      cv.getContext("2d").drawImage(img, 0, 0, w, h); cb(cv.toDataURL("image/jpeg", quality));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function updateModalThumbPreview(b64) {
  var c = document.getElementById("thumbPreviewContainer"), b = document.getElementById("removeThumbBtn");
  if (b64) { c.innerHTML = '<img src="' + b64 + '">'; if (b) b.style.display = "inline-block"; }
  else { c.innerHTML = '<span class="thumb-placeholder">' + i18nDict[currentLang].dropPlaceholder + '</span>'; if (b) b.style.display = "none"; }
}

function populateStatusOptions(selVal) {
  var s = document.getElementById("editStatus"); s.innerHTML = "";
  var defaultSt = ["未設定", "作成中", "一次確認", "修正中", "完了", "承認済"];
  var allSt = Array.from(new Set(defaultSt.concat(projectState.customStatuses || [])));
  allSt.forEach(function(st) {
    var o = document.createElement("option"); o.value = st; o.innerText = getTranslatedStatus(st);
    if (st === selVal) o.selected = true; s.appendChild(o);
  });
  var ao = document.createElement("option"); ao.value = "__add_new_status__"; ao.innerText = "+ 新規ステータス追加..."; s.appendChild(ao);
}

function openModal(card) {
  currentEditingCard = card; tempThumbnailBase64 = card.thumbnail || "";
  tempFilesList = card.files ? card.files.slice() : []; tempLinksList = card.links ? card.links.slice() : []; tempChatsList = card.chats ? card.chats.slice() : [];
  document.getElementById("editCardId").value = card.id; document.getElementById("editTitle").value = card.title || ""; document.getElementById("editCategory").value = card.category || "";
  document.getElementById("editAssignee").value = card.assignee || ""; document.getElementById("editMemo").value = card.memo || ""; document.getElementById("editLayoutType").value = card.layoutType || "normal";
  
  var chatUser = document.getElementById("chatUserInput");
  if (currentUser) {
    chatUser.value = (currentUser.user_metadata && currentUser.user_metadata.full_name) ? currentUser.user_metadata.full_name : currentUser.email.split('@')[0];
    chatUser.readOnly = true;
  }
  
  populateStatusOptions(card.status || "未設定"); renderLinksList(); renderAttachmentsList(); renderChatThread();
  var d = i18nDict[currentLang] || i18nDict.ja, pb = document.getElementById("modalPageBadge");
  if (pb) pb.innerText = card.page === "H1" ? (d.frontCover + "(H1)") : (card.page === "H4" ? (d.backCover + "(H4)") : (card.page + " P"));
  updateModalThumbPreview(tempThumbnailBase64); document.getElementById("editModal").classList.add("active");
}

function renderLinksList() {
  var c = document.getElementById("linksListContainer"); c.innerHTML = "";
  tempLinksList.forEach(function(l, i) {
    var d = document.createElement("div"); d.className = "link-item-box";
    d.innerHTML = '<a href="' + l.url + '" target="_blank">' + l.name + '</a><button type="button" class="remove-link-btn" onclick="removeTempLink(' + i + ')">✕</button>';
    c.appendChild(d);
  });
}
window.removeTempLink = function(i) { tempLinksList.splice(i, 1); renderLinksList(); triggerAutoSaveCard(); };

function renderAttachmentsList() {
  var c = document.getElementById("fileAttachmentsList"); c.innerHTML = "";
  tempFilesList.forEach(function(item, i) {
    var d = document.createElement("div"); d.className = "file-attachment-item";
    var name = typeof item === "string" ? item : item.name;
    var imgPreview = (typeof item === "object" && item.isImage && item.url) ? '<img src="' + item.url + '" style="max-height:50px; border-radius:3px; margin-right:8px; cursor:pointer; border:1px solid #cbd5e0;" onclick="openLargeImageModal(\'' + item.url + '\')">' : '';
    d.innerHTML = '<div style="display:flex; align-items:center;">' + imgPreview + '<span>📎 ' + name + '</span></div><button type="button" class="remove-file-btn" onclick="removeTempFile(' + i + ')">✕</button>';
    c.appendChild(d);
  });
}

window.openLargeImageModal = function(url) {
  var modal = document.createElement("div");
  modal.style.cssText = "position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(0,0,0,0.85); backdrop-filter:blur(5px); display:flex; justify-content:center; align-items:center; z-index:20000; cursor:pointer;";
  modal.innerHTML = '<img src="' + url + '" style="max-width:90vw; max-height:90vh; border-radius:8px; box-shadow:0 10px 30px rgba(0,0,0,0.5);">';
  modal.onclick = function() { document.body.removeChild(modal); };
  document.body.appendChild(modal);
};

window.removeTempFile = function(i) { tempFilesList.splice(i, 1); renderAttachmentsList(); triggerAutoSaveCard(); };

function renderChatThread() {
  var b = document.getElementById("chatThreadBox"); b.innerHTML = "";
  if (tempChatsList.length) {
    tempChatsList.forEach(function(c) {
      var item = document.createElement("div"); item.className = "chat-message-item";
      item.innerHTML = '<div class="chat-msg-header"><span>👤 ' + c.user + '</span><span class="chat-msg-time">' + c.time + '</span></div><div>' + c.msg + '</div>';
      b.appendChild(item);
    });
    b.scrollTop = b.scrollHeight;
  } else {
    b.innerHTML = '<span style="font-size:11px;color:#a0aec0;text-align:center;">コメントなし</span>';
  }
}

function navigateCardByPageOrder(dir) {
  if (!currentEditingCard) return; saveModalCardDataToMemory();
  var effDir = projectState.binding === "right" ? -dir : dir;
  var r = { "H1": 0, "H4": 999, "枠外": 1000, "中止": 1001 };
  var sorted = projectState.cards.slice().sort(function(a, b) {
    var rankA = r[a.page] !== undefined ? r[a.page] : parseInt(a.page, 10);
    var rankB = r[b.page] !== undefined ? r[b.page] : parseInt(b.page, 10);
    return rankA - rankB;
  });
  if (!sorted.length) return;
  var idx = sorted.findIndex(function(c) { return c.id === currentEditingCard.id; }) + effDir;
  if (idx < 0) idx = sorted.length - 1; if (idx >= sorted.length) idx = 0; openModal(sorted[idx]);
}

function saveModalCardDataToMemory() {
  if (!currentEditingCard) return;
  
  var targetCard = projectState.cards.find(function(c) { return c.id === currentEditingCard.id; });
  if (!targetCard) targetCard = currentEditingCard;

  targetCard.title = document.getElementById("editTitle").value.trim() || "無題";
  targetCard.category = document.getElementById("editCategory").value.trim() || "未設定";
  targetCard.status = document.getElementById("editStatus").value || "未設定";
  targetCard.layoutType = document.getElementById("editLayoutType").value || "normal";
  targetCard.assignee = document.getElementById("editAssignee").value.trim() || "";
  targetCard.memo = document.getElementById("editMemo").value.trim();
  targetCard.thumbnail = tempThumbnailBase64; 
  targetCard.files = tempFilesList; 
  targetCard.links = tempLinksList; 
  targetCard.chats = tempChatsList;
}

function closeModal() { document.getElementById("editModal").classList.remove("active"); currentEditingCard = null; }

function deleteModalCard() {
  if (!currentEditingCard) return;
  if (confirm("カードを削除しますか？")) {
    pushUndo(); deleteCardFromCloud(currentEditingCard.id);
    projectState.cards = projectState.cards.filter(function(c) { return c.id !== currentEditingCard.id; });
    closeModal(); saveAndRender();
  }
}

function getPartnerPageNum(p) { var n = parseInt(p, 10); return isNaN(n) ? null : String(n % 2 === 1 ? n + 1 : n - 1); }

function executeConflictAction(type) {
  if (!pendingDropAction) return; pushUndo();
  var draggedCardIds = pendingDropAction.draggedCardIds;
  var targetPageNum = pendingDropAction.targetPageNum;
  var existingCards = pendingDropAction.existingCards;
  var r = { "H1": 0, "H4": 999, "枠外": 1000, "中止": 1001 };

  var draggedCards = draggedCardIds.map(function(id) {
    return projectState.cards.find(function(c) { return c.id === id; });
  }).filter(Boolean).sort(function(a, b) {
    var rankA = r[a.page] !== undefined ? r[a.page] : parseInt(a.page, 10);
    var rankB = r[b.page] !== undefined ? r[b.page] : parseInt(b.page, 10);
    return rankA - rankB;
  });

  if (type === "shift") {
    if (["H1", "H4", "枠外", "中止"].includes(targetPageNum)) {
      draggedCardIds.forEach(function(id) {
        var c = projectState.cards.find(function(card) { return card.id === id; });
        if (c) c.page = targetPageNum;
      });
    } else {
      var tP = parseInt(targetPageNum, 10), draggedCard = draggedCards[0], sP = draggedCard ? parseInt(draggedCard.page, 10) : NaN;
      if (!isNaN(tP)) {
        var containsSpread = projectState.cards.some(function(c) {
          var cP = parseInt(c.page, 10); return !isNaN(cP) && cP >= tP && c.layoutType === "spread" && !draggedCardIds.includes(c.id);
        });
        var step = (draggedCard && draggedCard.layoutType === "spread") || containsSpread ? 2 : 1;
        if (!isNaN(sP)) {
          if (sP > tP) projectState.cards.forEach(function(c) { var cP = parseInt(c.page, 10); if (!isNaN(cP) && cP >= tP && cP < sP && !draggedCardIds.includes(c.id)) c.page = String(cP + step); });
          else if (sP < tP) projectState.cards.forEach(function(c) { var cP = parseInt(c.page, 10); if (!isNaN(cP) && cP > sP && cP <= tP && !draggedCardIds.includes(c.id)) c.page = String(cP - step); });
        } else projectState.cards.forEach(function(c) { var cP = parseInt(c.page, 10); if (!isNaN(cP) && cP >= tP && !draggedCardIds.includes(c.id)) c.page = String(cP + step); });
        draggedCards.forEach(function(c, idx) { c.page = String(tP + idx); });
      }
    }
  } else if (type === "swap") {
    var tc = existingCards[0], sc = draggedCards[0];
    if (sc && tc) { var sp = sc.page, tp = tc.page; sc.page = tp; tc.page = sp; }
  } else if (type === "stack") {
    draggedCardIds.forEach(function(id) {
      var c = projectState.cards.find(function(card) { return card.id === id; });
      if (c) { c.page = targetPageNum; c.layoutType = "stack"; }
    });
  }

  projectState.cards.forEach(function(c) { syncCardToCloud(c); });
  document.getElementById("conflictModal").classList.remove("active"); pendingDropAction = null; selectedCardIds.clear(); saveAndRender();
}

function saveToLocalStorage() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(allProjectsStore)); } catch (e) { console.error(e); } }
function loadFromLocalStorage() {
  var saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      allProjectsStore = JSON.parse(saved);
      projectState = allProjectsStore.projects.find(function(p) { return p.id === allProjectsStore.currentProjectId; }) || allProjectsStore.projects[0];
      document.getElementById("pageSelect").value = projectState.totalPages || 20;
      document.getElementById("bindingSelect").value = projectState.binding || "left";
    } catch (e) { console.error(e); }
  }
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); applyLanguage(currentLang); }

function renderGrid() {
  document.getElementById("projectTitle").innerText = projectState.title || "📖 PageLayout";
  document.getElementById("bindingSelect").value = projectState.binding || "left";
  document.getElementById("pageSelect").value = projectState.totalPages || 20;
  document.body.style.backgroundImage = projectState.bgImage ? ("url(" + projectState.bgImage + ")") : "none";

  var d = i18nDict[currentLang] || i18nDict.ja, ml = document.getElementById("memberList");
  
  if (ml) {
    ml.innerHTML = "";
    (projectState.collaborators || []).forEach(function(mem, idx) {
      var tag = document.createElement("span"); tag.className = "member-tag";
      var nameText = idx === 0 ? d.youOwner : mem.name;
      tag.innerHTML = "👤 " + nameText + (idx > 0 ? ' <button class="remove-member-btn" onclick="removeCollaborator(' + idx + ')">✕</button>' : '');
      
      tag.addEventListener("click", function(e) {
        if (e.target.classList.contains("remove-member-btn")) return;
        var newName = prompt("メンバー名を編集:", mem.name);
        if (newName && newName.trim() !== "") {
          pushUndo();
          mem.name = newName.trim();
          syncProjectToCloud();
          saveAndRender();
        }
      });
      ml.appendChild(tag);
    });
  }

  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  grid.innerHTML = ""; wg.innerHTML = ""; cg.innerHTML = "";

  var pairsData = []; var isRight = projectState.binding === "right", honbun = projectState.totalPages - 2;

  if (isRight) {
    grid.classList.add("rtl-grid");
    pairsData.push({ labelL: d.frontCover + "(H1)", labelR: d.backCover + "(H4)", pageL: "H1", pageR: "H4", title: d.coverLabel });
    for (var i = 1; i <= honbun; i += 2) {
      pairsData.push({ labelL: (i + 1) + " P", labelR: i + " P", pageL: String(i + 1), pageR: String(i), title: i + " - " + (i + 1) + " P" });
    }
  } else {
    grid.classList.remove("rtl-grid");
    pairsData.push({ labelL: d.backCover + "(H4)", labelR: d.frontCover + "(H1)", pageL: "H4", pageR: "H1", title: d.coverLabel });
    for (var j = 1; j <= honbun; j += 2) {
      pairsData.push({ labelL: j + " P", labelR: (j + 1) + " P", pageL: String(j), pageR: String(j + 1), title: j + " - " + (j + 1) + " P" });
    }
  }

  pairsData.forEach(function(p) { createPairContainer(grid, p.labelL, p.labelR, p.pageL, p.pageR, p.title); });
  setupDropZone(wg, "枠外"); setupDropZone(cg, "中止");
  projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); });
  projectState.cards.filter(function(c) { return c.page === "中止"; }).forEach(function(c) { cg.appendChild(createCardElement(c)); });
  updateHistoryUI();
}

window.removeCollaborator = function(idx) {
  if (confirm("このメンバーを削除しますか？")) {
    pushUndo();
    projectState.collaborators.splice(idx, 1);
    syncProjectToCloud();
    saveAndRender();
  }
};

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
  box.innerHTML = '<div class="page-label">' + labelText + '</div>'; setupDropZone(box, pageNum);
  if (!hasSpread) {
    projectState.cards.filter(function(c) { return c.page === pageNum && c.layoutType !== "spread"; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
  }
  return box;
}

function createCardElement(card) {
  var el = document.createElement("div"); el.className = "layout-card";
  if (card.layoutType === "spread") el.classList.add("layout-spread");
  if (selectedCardIds.has(card.id)) el.classList.add("selected");
  el.draggable = true; el.id = card.id;

  var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img" alt="サムネイル">') : "";
  var statusText = card.status && card.status !== "未設定" ? getTranslatedStatus(card.status) : "";
  var statusHtml = statusText ? ('<span class="card-badge card-badge-status status-' + card.status + '">' + statusText + '</span>') : "";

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

    var r = { "H1": 0, "H4": 999, "枠外": 1000, "中止": 1001 };
    var draggedCards = draggedIds.map(function(id) {
      return projectState.cards.find(function(c) { return c.id === id; });
    }).filter(Boolean).sort(function(a, b) {
      var rankA = r[a.page] !== undefined ? r[a.page] : parseInt(a.page, 10);
      var rankB = r[b.page] !== undefined ? r[b.page] : parseInt(b.page, 10);
      return rankA - rankB;
    });

    var partnerPage = getPartnerPageNum(pageNum);
    var directCards = projectState.cards.filter(function(c) { return c.page === pageNum && !draggedIds.includes(c.id); });
    var spreadCards = projectState.cards.filter(function(c) { return (c.page === pageNum || c.page === partnerPage) && c.layoutType === "spread" && !draggedIds.includes(c.id); });
    var existingCards = Array.from(new Set(directCards.concat(spreadCards)));

    if (existingCards.length && pageNum !== "枠外" && pageNum !== "中止") {
      pendingDropAction = { draggedCardIds: draggedIds, targetPageNum: pageNum, existingCards: existingCards };
      document.getElementById("conflictModal").classList.remove("active");
      document.getElementById("conflictModal").classList.add("active");
    } else {
      pushUndo(); var targetP = parseInt(pageNum, 10);
      if (!isNaN(targetP)) {
        draggedCards.forEach(function(card, idx) {
          var nextP = targetP + idx; card.page = nextP <= projectState.totalPages - 2 ? String(nextP) : String(projectState.totalPages - 2); syncCardToCloud(card);
        });
      } else draggedCards.forEach(function(card) { card.page = pageNum; syncCardToCloud(card); });
      selectedCardIds.clear(); saveAndRender();
    }
  });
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

function exportBoardToImage(format) {
  var ea = document.getElementById("exportArea"); if (!ea) return;
  
  var titleBanner = document.createElement("div");
  titleBanner.style.textAlign = "center";
  titleBanner.style.fontSize = "20px";
  titleBanner.style.fontWeight = "bold";
  titleBanner.style.padding = "10px 0";
  titleBanner.style.color = "#0079bf";
  titleBanner.style.borderBottom = "2px solid #0079bf";
  titleBanner.style.marginBottom = "16px";
  titleBanner.innerText = "📖 " + (projectState.title || "製品カタログ構成案") + " - 台割レイアウト一覧";
  ea.insertBefore(titleBanner, ea.firstChild);

  alert("画像を生成中です。完了まで数秒お待ちください...");
  if (window.html2canvas) {
    html2canvas(ea, { scale: 2, useCORS: true, logging: false, windowWidth: ea.scrollWidth, windowHeight: ea.scrollHeight }).then(function(canvas) {
      ea.removeChild(titleBanner);
      if (format === 'pdf' && window.jspdf) {
        var pdf = new window.jspdf.jsPDF('l', 'mm', 'a4');
        pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 5, 5, 287, 200);
        pdf.save((projectState.title || "台割") + "_台割.pdf");
      } else {
        var a = document.createElement('a');
        a.href = canvas.toDataURL('image/jpeg', 0.95);
        a.download = (projectState.title || "台割") + "_台割.jpg";
        a.click();
      }
    }).catch(function(err) {
      if (titleBanner.parentNode) ea.removeChild(titleBanner);
      alert("出力エラー: " + err);
    });
  }
}

function pushUndo() { undoStack.push(JSON.stringify(projectState)); if (undoStack.length > 10) undoStack.shift(); redoStack = []; updateHistoryUI(); }
function executeUndo() { if (!undoStack.length) return; redoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(undoStack.pop()); syncProjectToCloud(); saveAndRender(); }
function executeRedo() { if (!redoStack.length) return; undoStack.push(JSON.stringify(projectState)); projectState = JSON.parse(redoStack.pop()); syncProjectToCloud(); saveAndRender(); }

function updateHistoryUI() {
  var uc = document.getElementById("undoCount"), rc = document.getElementById("redoCount"), ub = document.getElementById("undoBtn"), rb = document.getElementById("redoBtn");
  if (uc) uc.innerText = undoStack.length; if (rc) rc.innerText = redoStack.length;
  if (ub) ub.classList.toggle("active", undoStack.length > 0); if (rb) rb.classList.toggle("active", redoStack.length > 0);
}
