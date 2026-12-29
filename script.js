/* Copyright (c) 2026 PageLayout. All rights reserved. */
if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

var SUPABASE_URL = 'https://ljkdezzgexmcjkfqydvh.supabase.co';
var SUPABASE_KEY = 'sb_publishable_ae2OJ-oienvWuEAcC6hPsQ_rjf9gi9V';
var supabaseClient = null;
var _cloudInitStarted = false; // 二重初期化・多重バインド防止フラグ
var _isSubscribing = false; // 二重チャンネル登録防止フラグ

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
var currentUserPlan = 'free'; // 'free' | 'premium' 等。subscriptionsテーブルと連動

var i18nDict = {
  ja: {
    undo: "戻る", redo: "進む", binding: "綴じ方向:",
    leftBinding: "左開き (カタログ・パンフ・提案資料)", 
    rightBinding: "右開き (縦書き・書籍・報告書)",
    bindingRightShort: "右開き", bindingLeftShort: "左開き",
    totalPages: "総ページ数:", collaboratorsShort: "共同編集メンバー",
    invite: "メンバー招待", bgChange: "背景変更",
    addCard: "+ 新規カード追加", exportPdf: "PDF出力", exportInstructionPdf: "台割指示書PDF",
    exportJson: "保存(JSON)", importJson: "復元(JSON)", sortModalBtn: "📋 順序変更",
    collaborators: "👥 共同編集メンバー", wakugai: "📦 枠外・未配置カード置き場",
    chushi: "🛑 中止コース / 未使用", editModalTitle: "カードの詳細編集",
    dropPlaceholder: "画像・PDFをドラッグ＆ドロップ<br>またはクリックして選択",
    deleteImage: "画像を削除", cardTitle: "タイトル・ファイル名",
    category: "カテゴリ / エリア", status: "ステータス (進行状況)",
    layoutStyle: "配置スタイル (重ね/見開き)", styleNormal: "通常 (1P 全幅)",
    styleSpread: "見開き (2Pにまたがる)", styleStack: "重ねる (縦積み)",
    cardPrintColor: "印刷カラー", colorAuto: "（自動：表紙4c/本文1c）",
    colorFull: "4c（フルカラー）", colorMono: "1c（モノクロ）", colorNone: "0c（印刷なし）",
    cardPaperType: "用紙指定", cardFileName: "入稿ファイル名",
    assignee: "担当者", links: "🔗 関連Webリンク・データフォルダ", addLink: "+ 追加",
    memo: "詳細メモ・指示事項", memoPlaceholder: "注意事項や文字校正などのメモ...",
    chat: "💬 チャット・コメントスレッド", send: "送信", deleteCard: "カード削除",
    save: "自動保存中...", cancel: "キャンセル", sendInvite: "招待メール送信",
    frontCover: "表紙", backCover: "裏表紙", spreadLabel: "", youOwner: "あなた (作成者)",
    statusUnset: "未設定",
    sortModalTitle: "📋 リスト表示でページ順を並び替え",
    sortModalDesc: "行を上下にドラッグ＆ドロップして順序を入れ替えてください。(空白ページも含みます)",
    sortSaveBtn: "順序を確定する", emptyPageTitle: "(空白ページ)",
    menuExport: "⚙️ 書き出し / 保存 ▾", menuTools: "🛠️ ツール ▾",
    addNewProj: "+ 新規プロジェクト作成...", planStandard: "(スタンダード)",
    planPremium: "(プレミアム)", addCustomPage: "+ カスタムページ数を指定...",
    addCardPrompt: "カード名を入力してください:", addCardDefault: "新規カード",
    newProjectPrompt: "新プロジェクト名を入力してください:", newProjectDefault: "新規プロジェクト",
    renameProjectPrompt: "プロジェクト名を変更:", confirmDeleteCard: "このカードを削除しますか？",
    conflictTitle: "🔀 移動先の配置方法を選択",
    conflictMsg: "移動先には既にカードが配置されています。どのように配置しますか？",
    shiftOpt: "➡️ 以降の各ページを後ろにずらす", swapOpt: "🔄 カードの位置を入れ替える",
    stackOpt: "🥞 重ねる (同じページに縦積み)",
    bulkNoChange: "変更しない", bulkApply: "適用", bulkSelectedCount: "件選択中",
    bulkSelectAll: "すべて選択", bulkPaperPlaceholder: "用紙指定（例: 上質90kg）",
    bulkColorLabel: "印刷カラー", bulkPaperLabel: "用紙指定",
    logout: "ログアウト"
  },
  en: {
    undo: "Undo", redo: "Redo", binding: "Binding:",
    leftBinding: "Left-to-Right (Catalogs, Pamphlets)", 
    rightBinding: "Right-to-Left (Vertical, Books, Reports)",
    bindingRightShort: "Right-to-Left", bindingLeftShort: "Left-to-Right",
    totalPages: "Total Pages:", collaboratorsShort: "Collaborators",
    invite: "Invite Members", bgChange: "Change BG",
    addCard: "+ Add Card", exportPdf: "Export PDF", exportInstructionPdf: "Print Instructions PDF",
    exportJson: "Save (JSON)", importJson: "Load (JSON)", sortModalBtn: "Sort Pages",
    collaborators: "Collaborators", wakugai: "Unplaced Cards",
    chushi: "Unused Cards", editModalTitle: "Card Details",
    dropPlaceholder: "Drag & Drop Image/PDF<br>or Click to Select",
    deleteImage: "Delete Image", cardTitle: "Title / Filename",
    category: "Category", status: "Status",
    layoutStyle: "Layout Style", styleNormal: "Normal (1P)",
    styleSpread: "Spread (2P)", styleStack: "Stack",
    cardPrintColor: "Print Color", colorAuto: "(Auto: 4c cover / 1c body)",
    colorFull: "4c (Full Color)", colorMono: "1c (Monochrome)", colorNone: "0c (No Print)",
    cardPaperType: "Paper Type", cardFileName: "Submission File Name",
    assignee: "Assignee", links: "Links", addLink: "+ Add",
    memo: "Memo / Instructions", memoPlaceholder: "Notes, corrections...",
    chat: "Chat / Comments", send: "Send", deleteCard: "Delete Card",
    save: "Saving...", cancel: "Cancel", sendInvite: "Send Invite",
    frontCover: "Front Cover", backCover: "Back Cover", spreadLabel: "", youOwner: "You (Owner)",
    statusUnset: "Unset",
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
    bulkNoChange: "No change", bulkApply: "Apply", bulkSelectedCount: "selected",
    bulkSelectAll: "Select All", bulkPaperPlaceholder: "Paper type (e.g. 90kg matte)",
    bulkColorLabel: "Print Color", bulkPaperLabel: "Paper Type",
    logout: "Log out"
  }
};

var currentLang = "ja";

/* B2B / 出版実務向け初期ステータスの定義 */
var defaultCustomStatuses = [
  { name: "ラフ", color: "#f1c40f" },
  { name: "初校", color: "#3498db" },
  { name: "再校", color: "#9b59b6" },
  { name: "責了", color: "#e74c3c" },
  { name: "校了", color: "#2ecc71" }
];

function generateUniqueLocalId() {
  return "proj_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
}

var _defaultLocalProjectId = generateUniqueLocalId();
var allProjectsStore = {
  currentProjectId: _defaultLocalProjectId,
  projects: [{
    id: _defaultLocalProjectId, title: "新規プロジェクト", totalPages: 20, binding: "right", bgImage: "", bgColor: "",
    collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }],
    customStatuses: defaultCustomStatuses, cards: []
  }]
};

var projectState = allProjectsStore.projects[0];
var undoStack = []; var redoStack = [];
var currentEditingCard = null;
var tempThumbnailBase64 = ""; var tempFilesList = []; var tempLinksList = []; var tempChatsList = [];
var selectedCardIds = new Set(); 
var tempSortItemsList = []; var draggedSortIndex = null; var sortBulkSelectedIds = {};
var hasZeroCloudProjects = false;
var lastLocalWriteAt = 0;

document.addEventListener("DOMContentLoaded", function() {
  loadFromLocalStorage();
  
  document.querySelectorAll(".dropdown-menu").forEach(function(m) { m.remove(); });
  document.querySelectorAll("span, i, a, div").forEach(function(e) {
    if (e.innerText && e.innerText.trim() === "✏️") e.remove();
  });

  initEvents(); 
  initAuthEvents();
  initModalBackdropEvents();
  setupBgModalEvents();
  updateUndoRedoButtons(); 
  renderPlanBadge();
  relocateLangAndPlanToHeader();

  var sidebarEl = document.getElementById("appSidebar");
  var collapseBtn = document.getElementById("sidebarCollapseBtn");
  if (sidebarEl && collapseBtn) {
    collapseBtn.addEventListener("click", function() {
      sidebarEl.classList.toggle("collapsed");
      collapseBtn.textContent = sidebarEl.classList.contains("collapsed") ? "›" : "‹";
    });
  }
  var sidebarInviteLink = document.getElementById("sidebarInviteLink");
  if (sidebarInviteLink) {
    sidebarInviteLink.addEventListener("click", function() {
      if (PageLayoutSolo.isSolo(projectState)) return alert("共同編集は有料チームプランでご利用いただけます。");
      var im = document.getElementById("inviteModal");
      if (im) { im.classList.add("active"); im.style.display = "flex"; }
    });
  }
  var logoutLink = document.getElementById("logoutLink");
  if (logoutLink) {
    logoutLink.addEventListener("click", function() {
      if (!confirm("ログアウトしますか？")) return;
      var client = getSupabaseClient();
      if (client) { client.auth.signOut(); } else { clearLocalProjectStore(); currentUser = null; showLoginModal(); saveAndRender(); }
    });
  }
  var topbarBgBtn = document.getElementById("topbarBgBtn");
  if (topbarBgBtn) {
    topbarBgBtn.addEventListener("click", function() {
      var bgM = document.getElementById("bgModal");
      if (bgM) { bgM.classList.add("active"); bgM.style.display = "flex"; }
    });
  }

  var client = getSupabaseClient();
  if (client) {
    client.auth.onAuthStateChange(function(event, session) {
      if (session && session.user) {
        currentUser = session.user; hideLoginModal();
        if (!_cloudInitStarted) {
          _cloudInitStarted = true;
          fetchUserSubscription().then(function() {
            return fetchProjectAndCardsFromCloud();
          }).then(function() {
            subscribeToCloudChanges();
            saveAndRender();
            checkUrlAndOpenCard();
            checkPendingCheckoutRedirect();
          }).catch(function(err) {
            console.error("[Cloud Init Error]", err);
            saveAndRender();
          });
        }
      } else if (event === 'SIGNED_OUT') {
        _cloudInitStarted = false;
        currentUserPlan = 'free';
        PageLayoutSolo.reset();
        currentUser=null;
        clearLocalProjectStore();
        showLoginModal(); saveAndRender();
      } else if (!session && !window.location.hash.includes('access_token')) {
        _cloudInitStarted = false;
        currentUserPlan = 'free';
        showLoginModal(); saveAndRender();
      }
    });
    client.auth.getSession().then(function(res) {
      if (res.data && res.data.session) {
        currentUser = res.data.session.user; hideLoginModal();
        if (!_cloudInitStarted) {
          _cloudInitStarted = true;
          fetchUserSubscription().then(function() {
            return fetchProjectAndCardsFromCloud();
          }).then(function() {
            subscribeToCloudChanges();
            saveAndRender();
            checkUrlAndOpenCard();
            checkPendingCheckoutRedirect();
          }).catch(function(err) {
            console.error("[Cloud Init Error]", err);
            saveAndRender();
          });
        }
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

function checkPendingCheckoutRedirect() {
  if (!currentUser) return;
  var urlParams = new URLSearchParams(window.location.search);
  var baseUrl = urlParams.get('pending_checkout');
  if (!baseUrl) return;

  var checkoutUrl = baseUrl
    + "?client_reference_id=" + encodeURIComponent(currentUser.id)
    + (currentUser.email ? ("&prefilled_email=" + encodeURIComponent(currentUser.email)) : "");

  urlParams.delete('pending_checkout');
  var newSearch = urlParams.toString();
  window.history.replaceState({}, document.title, window.location.pathname + (newSearch ? "?" + newSearch : ""));

  window.location.href = checkoutUrl;
}

function initModalBackdropEvents() {
  document.addEventListener("click", function(e) {
    if (e.target.id !== "loginModal" && (e.target.classList.contains("modal-backdrop") || e.target.classList.contains("modal-overlay") || e.target.id === "inviteModal" || e.target.id === "sortModal" || e.target.id === "editModal" || e.target.id === "imageViewerModal" || e.target.id === "conflictModal" || e.target.id === "bgModal")) {
      e.target.classList.remove("active"); e.target.style.display = "none";
      if(e.target.id === "editModal") currentEditingCard = null;
    }
    if (e.target.closest(".close-btn") || e.target.closest(".modal-close") || e.target.innerText === "×" || e.target.innerText === "✖") {
      var closeSource = e.target.closest(".close-btn, .modal-close") || e.target;
      var modal = closeSource.parentElement ? closeSource.parentElement.closest(".modal-backdrop, .modal-overlay") : null;
      if (modal) { modal.classList.remove("active"); modal.style.display = "none"; if(modal.id === "editModal") currentEditingCard = null; }
    }
    if (e.target.innerText && e.target.innerText.includes("キャンセル")) {
      var m = e.target.parentElement ? e.target.parentElement.closest(".modal-backdrop, .modal-overlay") : null;
      if (m) { m.classList.remove("active"); m.style.display = "none"; }
    }
  });
}

function showLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.add("active"); lm.style.display = "flex"; } }
function hideLoginModal() { var lm = document.getElementById("loginModal"); if (lm) { lm.classList.remove("active"); lm.style.display = "none"; } }
function getCurrentUserDisplayName() {
  if (!currentUser) return "担当者";
  if (currentUser.user_metadata && currentUser.user_metadata.full_name) return currentUser.user_metadata.full_name;
  return currentUser.email ? currentUser.email.split('@')[0] : "担当者";
}

function initAuthEvents() {
  var googleBtn = document.getElementById("googleLoginBtn");
  if (googleBtn) {
    googleBtn.addEventListener("click", function() {
      var client = getSupabaseClient();
      if (!client) return alert("Supabaseクライアントが初期化されていません。");
      client.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin + window.location.pathname }
      }).then(function(res) {
        if (res.error) alert("Googleログインエラー: " + res.error.message);
      });
    });
  }

  var emailSignInBtn = document.getElementById("emailSignInBtn");
  if (emailSignInBtn) {
    emailSignInBtn.addEventListener("click", function() {
      var email = document.getElementById("loginEmail").value.trim();
      var password = document.getElementById("loginPassword").value.trim();
      if (!email || !password) return alert("メールアドレスとパスワードを入力してください。");
      var client = getSupabaseClient();
      if (!client) return;
      client.auth.signInWithPassword({ email: email, password: password }).then(function(res) {
        if (res.error) alert("ログインエラー: " + res.error.message);
      });
    });
  }

  var emailSignUpBtn = document.getElementById("emailSignUpBtn");
  if (emailSignUpBtn) {
    emailSignUpBtn.addEventListener("click", function() {
      var email = document.getElementById("loginEmail").value.trim();
      var password = document.getElementById("loginPassword").value.trim();
      if (!email || !password) return alert("メールアドレスとパスワードを入力してください。");
      var client = getSupabaseClient();
      if (!client) return;
      client.auth.signUp({ email: email, password: password }).then(function(res) {
        if (res.error) alert("新規登録エラー: " + res.error.message);
        else alert("確認メールを送信しました。メールフォルダをご確認ください。");
      });
    });
  }
}

function fetchUserSubscription() {
  var client = getSupabaseClient();
  if (!client || !currentUser) { currentUserPlan = 'free'; renderPageSelectOptions(); return Promise.resolve(); }
  return client.from('subscriptions').select('*').eq('user_id', currentUser.id).then(function(res) {
    if (res.error) console.error("[Subscription Fetch Error]", res.error);
    applySubscriptionRow((res.data && res.data[0]) || null);
  }).catch(function(err) {
    console.error("[Subscription Fetch Error]", err);
    currentUserPlan = 'free';
    renderPageSelectOptions();
  });
}

function applySubscriptionRow(row) {
  if (row) {
    console.log("[Subscription] row found:", row);
  } else {
    console.log("[Subscription] no matching row found for current user (user_id)");
  }
  if (row && (row.status === 'active' || row.status === 'trialing') && row.plan_type && row.plan_type !== 'free') {
    currentUserPlan = row.plan_type;
  } else {
    currentUserPlan = 'free';
  }
  renderPageSelectOptions();
  renderPlanBadge();
}

function openBillingPortal() {
  var client = getSupabaseClient();
  if (!client) return;
  client.auth.getSession().then(function(res) {
    var session = res.data && res.data.session;
    if (!session) { alert("ログインが必要です。"); return; }
    fetch("https://ljkdezzgexmcjkfqydvh.supabase.co/functions/v1/create-portal-session", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + session.access_token,
        "Content-Type": "application/json"
      }
    }).then(function(res) { return res.json(); }).then(function(data) {
      if (data.url) { window.location.href = data.url; }
      else { alert(data.error || "契約管理画面を開けませんでした。"); }
    }).catch(function(err) {
      console.error("[Billing Portal Error]", err);
      alert("契約管理画面を開けませんでした。時間をおいて再度お試しください。");
    });
  });
}

var PRICING_PAGE_URL = "https://p-layout.com";
function renderPlanBadge() {
  var badge = document.getElementById("planBadgeWidget");
  if (!badge) {
    badge = document.createElement("div");
    badge.id = "planBadgeWidget";
    var anchor = document.getElementById("langSelectPlanAnchor") || document.getElementById("langSelect");
    if (anchor) { (anchor.appendChild ? anchor : anchor.parentElement).appendChild(badge); }
    else { document.body.appendChild(badge); }
  }
  badge.style.cssText = "display:flex; flex-direction:column; align-items:stretch; gap:6px; background:rgba(56,189,248,.12); border:1px solid rgba(56,189,248,.35); border-radius:4px; padding:10px 12px; font-size:12px; font-family:inherit;";
  var planInfo = { free: ["個人無料（広告付き）", "#8fd3fb"], standard: ["スタンダード", "#8fd3fb"], premium: ["プレミアム", "#8fd3fb"] };
  var info = planInfo[currentUserPlan] || planInfo.free;
  var upgradeHtml =
    '<button id="planUpgradeBtn" style="background:#0079bf; color:#fff; border:none; border-radius:4px; padding:7px 10px; font-size:12px; font-weight:bold; cursor:pointer; white-space:nowrap;">プラン変更</button>';
  var portalHtml = (currentUserPlan !== 'free')
    ? '<button id="billingPortalBtn" style="background:none; border:none; color:#5eb8f5; font-size:11px; text-decoration:underline; cursor:pointer; padding:2px 0;">契約管理・解約</button>'
    : "";
  badge.innerHTML = '<span style="color:' + info[1] + '; font-weight:bold; white-space:nowrap;">現在: ' + info[0] + 'プラン</span>' + upgradeHtml + portalHtml;

  var logoutBtn = document.getElementById("logoutBtn");
  if (!logoutBtn) {
    logoutBtn = document.createElement("button");
    logoutBtn.id = "logoutBtn";
    logoutBtn.innerText = "ログアウト";
    logoutBtn.style.cssText = "margin-top:6px; background:none; border:1px solid rgba(255,255,255,.15); color:#cfcdc4; font-size:11px; padding:6px 10px; border-radius:4px; cursor:pointer; width:100%;";
    logoutBtn.onmouseover = function() { logoutBtn.style.borderColor = "rgba(255,107,107,.5)"; logoutBtn.style.color = "#ff8a8a"; };
    logoutBtn.onmouseout = function() { logoutBtn.style.borderColor = "rgba(255,255,255,.15)"; logoutBtn.style.color = "#cfcdc4"; };
    logoutBtn.onclick = function() {
      if (!confirm("ログアウトしますか？")) return;
      var client = getSupabaseClient();
      if (client) { client.auth.signOut(); } else { clearLocalProjectStore(); showLoginModal(); saveAndRender(); }
    };
    if (badge.parentElement) badge.parentElement.insertBefore(logoutBtn, badge.nextSibling);
  }

  var upgradeBtn = document.getElementById("planUpgradeBtn");
  if (upgradeBtn) {
    upgradeBtn.onclick = function() {
      if (currentUserPlan !== 'free') { openBillingPortal(); }
      else { window.open(PRICING_PAGE_URL, '_blank'); }
    };
  }
  var portalBtn = document.getElementById("billingPortalBtn");
  if (portalBtn) { portalBtn.onclick = openBillingPortal; }
}

function relocateLangAndPlanToHeader() {
  var langSel = document.getElementById("langSelect");
  var headerArea = document.querySelector(".header-area");
  if (!langSel || !headerArea) return;
  var group = langSel.closest(".control-item") || langSel.parentElement;
  if (group && group.parentElement !== headerArea) {
    group.style.marginLeft = "auto";
    headerArea.appendChild(group);
  }
}

function fetchProjectAndCardsFromCloud() {
  var client = getSupabaseClient();
  if (!client || !currentUser) return Promise.resolve();

  return Promise.all([
      client.from('projects').select('*').order('updated_at', { ascending: false }),
      PageLayoutSolo.load(client, currentUser.id).catch(function(err) { console.warn('[Solo load]', err.message); return []; })
    ]).then(function(both) {
    var pRes = both[0], personal = PageLayoutSolo.projects();
    if (pRes.error) throw pRes.error;
    hasZeroCloudProjects = !((pRes.data && pRes.data.length) || personal.length);
    if ((pRes.data && pRes.data.length > 0) || personal.length > 0) {
      var preferredId = allProjectsStore.currentProjectId;
      var cloudIds = (pRes.data || []).map(function(p) { return p.id; }).concat(personal.map(function(p){return p.id;}));
      var cloudProjects = (pRes.data || []).map(function(p) {
        var existing = allProjectsStore.projects.find(function(lp) { return lp.id === p.id; }) || {};
        var collabsResult = Array.isArray(existing.collaborators) ? existing.collaborators : [{ name: "あなた (作成者)", email: "owner@co.com" }];
        if (p.collaborators) {
          try { collabsResult = typeof p.collaborators === 'string' ? JSON.parse(p.collaborators) : p.collaborators; } catch(e){}
        }
        var statusesResult = defaultCustomStatuses;
        if (p.custom_statuses) {
          try {
            var loadedStatuses = typeof p.custom_statuses === 'string' ? JSON.parse(p.custom_statuses) : p.custom_statuses;
            if (Array.isArray(loadedStatuses) && loadedStatuses.length > 3) statusesResult = loadedStatuses;
          } catch(e){}
        }
        return {
          id: p.id, title: p.title || existing.title || "無題",
          totalPages: p.total_pages || existing.totalPages || 20,
          binding: p.binding || existing.binding || "right",
          bgImage: p.bg_image || existing.bgImage || "",
          bgColor: p.bg_color || existing.bgColor || "",
          collaborators: collabsResult, customStatuses: statusesResult,
          ownerId: p.user_id || existing.ownerId || null,
          ownerPlanActive: p.owner_plan_active !== false,
          existsInCloud: true,
          cards: existing.cards || []
        };
      });
      var localOnlyProjects = allProjectsStore.projects.filter(function(lp) { return cloudIds.indexOf(lp.id) === -1 && !lp.existsInCloud && (currentUserPlan!=='free' || (lp.cards && lp.cards.length)); });
      if(currentUserPlan==='free'&&!PageLayoutSolo.canCreate())localOnlyProjects=localOnlyProjects.filter(function(p){return p.cards&&p.cards.length;});
      allProjectsStore.projects = cloudProjects.concat(personal,localOnlyProjects);

      var stillExists = allProjectsStore.projects.find(function(p) { return p.id === preferredId && (p.existsInCloud || (p.cards&&p.cards.length)); });
      allProjectsStore.currentProjectId = stillExists ? preferredId : allProjectsStore.projects[0].id;
      projectState = allProjectsStore.projects.find(function(p) { return p.id === allProjectsStore.currentProjectId; }) || allProjectsStore.projects[0];
    }
    if (PageLayoutSolo.isSolo(projectState)) { PageLayoutSolo.prepare(projectState); return; }
    return client.from('cards').select('*').eq('project_id', projectState.id).then(function(cRes) {
      if (cRes.data) {
        var localCards = projectState.cards || [];
        projectState.cards = cRes.data.map(function(c) {
          var existing = localCards.find(function(lc) { return lc.id === c.id; }) || {};
          
          var parsedFiles = c.files || [];
          var parsedLinks = c.links || [];
          var parsedChats = c.chats || [];
          var parsedExtraStatuses = c.extra_statuses || existing.extraStatuses || [];
          if (typeof c.files === 'string') try { parsedFiles = JSON.parse(c.files); } catch(e){}
          if (typeof c.links === 'string') try { parsedLinks = JSON.parse(c.links); } catch(e){}
          if (typeof c.chats === 'string') try { parsedChats = JSON.parse(c.chats); } catch(e){}
          if (typeof c.extra_statuses === 'string') try { parsedExtraStatuses = JSON.parse(c.extra_statuses); } catch(e){}

          return {
            id: c.id, title: c.title || existing.title || "無題", page: c.page || existing.page || "枠外", 
            category: c.category || existing.category || "未設定", status: c.status || existing.status || "未設定",
            layoutType: c.layout_type || existing.layoutType || "normal", assignee: c.assignee || existing.assignee || "", 
            memo: c.memo || existing.memo || "", thumbnail: c.thumbnail_url || existing.thumbnail || "",
            files: Array.isArray(parsedFiles) ? parsedFiles : [],
            links: Array.isArray(parsedLinks) ? parsedLinks : [],
            chats: Array.isArray(parsedChats) ? parsedChats : [],
            extraStatuses: Array.isArray(parsedExtraStatuses) ? parsedExtraStatuses : []
          };
        });
      }
    });
  }).catch(function(err){ console.warn("Cloud Fetch Warn:", err); });
}

function subscribeToCloudChanges() {
  if (PageLayoutSolo.isSolo(projectState)) return;
  var client = getSupabaseClient(); if (!client) return;
  setTimeout(function() { doSubscribeToCloudChanges(); }, 2500);
}

async function doSubscribeToCloudChanges() {
  if (PageLayoutSolo.isSolo(projectState)) return;
  if (_isSubscribing) {
    console.warn("doSubscribeToCloudChanges: already subscribing, skip");
    return;
  }
  _isSubscribing = true;
  var client = getSupabaseClient(); 
  if (!client) { 
    _isSubscribing = false; 
    return; 
  }
  
  await client.removeAllChannels();
  
  client.channel('realtime_cards_' + projectState.id)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() { 
      if (Date.now() - lastLocalWriteAt < 4000) { console.log("[Realtime] cards変更を受信（自分自身の変更のためスキップ）"); return; }
      console.log("[Realtime] cards変更を受信しました。再取得します。");
      setTimeout(function() {
      fetchProjectAndCardsFromCloud().then(function() { 
        saveAndRender(); 
        if (currentEditingCard) {
          var updatedCard = projectState.cards.find(function(c) { return c.id === currentEditingCard.id; });
          if (updatedCard) {
            tempFilesList = updatedCard.files || [];
            tempLinksList = updatedCard.links || [];
            tempChatsList = updatedCard.chats || [];
            renderMemoImagePreviews();
            renderChatThread();
          }
        }
      }); 
      }, 700);
    }).subscribe(function(status, err) {
      if (status === 'SUBSCRIBED') { console.log("[Realtime cards channel] ✅ SUBSCRIBED"); }
      else { console.warn("[Realtime cards channel] status:", status, "error:", err); }
      _isSubscribing = false;
    });

  client.channel('realtime_projects_' + projectState.id)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'projects', filter: 'id=eq.' + projectState.id }, function() {
      if (Date.now() - lastLocalWriteAt < 4000) { console.log("[Realtime] projects変更を受信（自分自身の変更のためスキップ）"); return; }
      console.log("[Realtime] projects変更を受信しました。再取得します。");
      setTimeout(function() {
      fetchProjectAndCardsFromCloud().then(function() {
        saveAndRender();
      });
      }, 700);
    }).subscribe(function(status, err) {
      if (status === 'SUBSCRIBED') { console.log("[Realtime projects channel] ✅ SUBSCRIBED"); }
      else { console.warn("[Realtime projects channel] status:", status, "error:", err); }
      _isSubscribing = false;
    });
}

function isProjectReadOnly() {
  return projectState.ownerPlanActive === false || (PageLayoutSolo.isSolo(projectState) && !PageLayoutSolo.status());
}

function syncAllCardsToCloudWithDetails() {
  var client = getSupabaseClient(); if (!client || !currentUser) return Promise.resolve({ success: false });
  if (PageLayoutSolo.isSolo(projectState)) return PageLayoutSolo.save(client,projectState);
  if (isProjectReadOnly()) { console.warn("[ReadOnly] オーナーの契約が無効のため、保存をスキップしました。"); return Promise.resolve({ success: false, readOnly: true }); }
  lastLocalWriteAt = Date.now();
  var ownerUId = projectState.ownerId || currentUser.id;

  var collabsData = Array.isArray(projectState.collaborators) ? projectState.collaborators : [{ name: "あなた (作成者)", email: "owner@co.com" }];
  var statusesData = Array.isArray(projectState.customStatuses) && projectState.customStatuses.length > 3 ? projectState.customStatuses : defaultCustomStatuses;

  var projectPayload = JSON.parse(JSON.stringify({ 
    id: projectState.id, 
    user_id: ownerUId, 
    title: projectState.title, 
    total_pages: projectState.totalPages, 
    binding: projectState.binding, 
    bg_image: projectState.bgImage, 
    bg_color: projectState.bgColor || "",
    collaborators: collabsData,
    custom_statuses: statusesData
  }));

  var projectWriteOp = projectState.existsInCloud
    ? client.from('projects').update(projectPayload).eq('id', projectState.id)
    : client.from('projects').upsert(projectPayload);

  return projectWriteOp.then(function(pRes) {
    if (pRes.error) { console.warn("Project Sync Error:", pRes.error.message); return { success: false, error: pRes.error }; }
    projectState.existsInCloud = true; projectState.ownerId = ownerUId;
    if (!projectState.cards || projectState.cards.length === 0) return { success: true };

    var authorizedEmails = collabsData
      .map(function(c) { return (c.email || "").toLowerCase().trim(); })
      .filter(function(e) { return e && e !== "owner@co.com"; });

    var cardRecords = projectState.cards.map(function(c) { 
      return { 
        id: c.id, 
        project_id: projectState.id, 
        owner_id: ownerUId,
        authorized_emails: authorizedEmails,
        title: c.title || "無題", 
        page: String(c.page || "枠外"), 
        category: c.category || "未設定",
        status: c.status || "未設定",
        layout_type: c.layoutType || "normal",
        assignee: c.assignee || "",
        memo: c.memo || "", 
        thumbnail_url: c.thumbnail || "",
        files: Array.isArray(c.files) ? c.files : [],
        links: Array.isArray(c.links) ? c.links : [],
        chats: Array.isArray(c.chats) ? c.chats : [],
        extra_statuses: Array.isArray(c.extraStatuses) ? c.extraStatuses : []
      }; 
    });

    var cleanCardRecords = JSON.parse(JSON.stringify(cardRecords));

    return client.from('cards').upsert(cleanCardRecords).then(function(cRes) {
      if (cRes.error) console.warn("Cards Sync Error:", cRes.error.message);
      return { success: true }; 
    }).catch(function(err){ console.warn("Cards Sync Exception:", err); });
  }).catch(function(err){ console.warn("Projects Sync Exception:", err); });
}

function syncProjectToCloud() { return syncAllCardsToCloudWithDetails(); }
function syncCardToCloud(c) { return syncAllCardsToCloudWithDetails(); }
function deleteCardFromCloud(id) {
  if (PageLayoutSolo.isSolo(projectState)) return;
  var client = getSupabaseClient(); if (!client) return;
  client.from('cards').delete().eq('id', id).then(function(res) {
    if (res && res.error) console.error("[Delete Card Error]", res.error);
  });
}

function processFileToFastThumbnail(file, maxPx, quality, cb) {
  if (!file) return cb("");
  var isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (isPdf) {
    if (!window.pdfjsLib) { cb(""); return; }
    var pdfReader = new FileReader();
    pdfReader.onload = function(e) {
      var typedArray = new Uint8Array(e.target.result);
      pdfjsLib.getDocument({
        data: typedArray,
        cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/',
        cMapPacked: true,
        standardFontDataUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/standard_fonts/'
      }).promise.then(function(pdf) {
        return pdf.getPage(1);
      }).then(function(page) {
        var baseViewport = page.getViewport({ scale: 1 });
        var scale = Math.min(maxPx / baseViewport.width, maxPx / baseViewport.height);
        var viewport = page.getViewport({ scale: scale });
        var cv = document.createElement("canvas");
        cv.width = viewport.width; cv.height = viewport.height;
        var ctx = cv.getContext("2d");
        return page.render({ canvasContext: ctx, viewport: viewport }).promise.then(function() {
          cb(cv.toDataURL("image/jpeg", quality));
        });
      }).catch(function(err) { console.error("[PDF Thumbnail Error]", err); cb(""); });
    };
    pdfReader.onerror = function() { cb(""); };
    pdfReader.readAsArrayBuffer(file);
    return;
  }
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
  if (PageLayoutSolo.isSolo(projectState)) return PageLayoutSolo.localImage(file);
  var client = getSupabaseClient();
  return new Promise(function(resolve) {
    processFileToFastThumbnail(file, 2000, 0.85, function(base64) {
      if (!base64) { resolve(""); return; }
      if (!client) { resolve(base64); return; }
      fetch(base64).then(function(r) { return r.blob(); }).then(function(blob) {
        var ownerId = currentUser ? currentUser.id : "anon";
        var path = ownerId + "/" + (projectState.id || "proj") + "/" + cardId + "_" + Date.now() + ".jpg";
        return client.storage.from('thumbnails').upload(path, blob, { contentType: 'image/jpeg', upsert: true }).then(function(res) {
          if (res.error) { console.error("[Storage Upload Error]", res.error); resolve(base64); return; }
          var pub = client.storage.from('thumbnails').getPublicUrl(res.data.path);
          resolve((pub.data && pub.data.publicUrl) || base64);
        });
      }).catch(function(err) { console.error("[Storage Upload Exception]", err); resolve(base64); });
    });
  });
}

function getStatusList() {
  var list = projectState.customStatuses;
  if (!Array.isArray(list) || list.length <= 3) {
    projectState.customStatuses = defaultCustomStatuses;
    list = defaultCustomStatuses;
  }
  return list;
}

function getStatusColor(statusName) {
  var list = getStatusList();
  var found = list.find(function(s) { return (typeof s === 'object') ? (s.name === statusName) : (s === statusName); });
  if (found && typeof found === 'object' && found.color) return found.color;
  return "#718096";
}

function hideLegacyStatusSelect() {
  var s = document.getElementById("editStatus");
  if (!s) return;
  var group = s.closest(".form-group") || s.parentElement;
  if (group) group.style.display = "none";
  var wrapper = document.getElementById("editStatusWrapper");
  if (wrapper) wrapper.style.display = "none";
  var palette = document.getElementById("miniColorPalette");
  if (palette) palette.style.display = "none";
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
  s.style.flex = "1";
  /* 右側にペンマークを配置するため select をラップする */
  var wrapper = document.getElementById("editStatusWrapper");
  if (!wrapper) {
    wrapper = document.createElement("div");
    wrapper.id = "editStatusWrapper";
    wrapper.style.cssText = "display:flex; align-items:center; gap:6px;";
    s.parentNode.insertBefore(wrapper, s);
    wrapper.appendChild(s);
  }
  var editPencil = document.getElementById("editStatusPencilBtn");
  if (!editPencil) {
    editPencil = document.createElement("button");
    editPencil.type = "button";
    editPencil.id = "editStatusPencilBtn";
    editPencil.innerText = "✎";
    editPencil.title = "色・名前を編集";
    editPencil.style.cssText = "background:#f4f5f7; border:1px solid #cbd5e0; border-radius:4px; cursor:pointer; font-size:12px; padding:6px 8px; flex-shrink:0;";
    wrapper.appendChild(editPencil);
  }
  editPencil.style.display = (selVal === "未設定") ? "none" : "inline-block";
  editPencil.onclick = function(e) { e.preventDefault(); showStatusEditorModal(selVal); };
  /* クイックカラーパレット：1列(横一列)に収める */
  var existingPalette = document.getElementById("miniColorPalette");
  if (existingPalette) existingPalette.remove();
  var palette = document.createElement("div");
  palette.id = "miniColorPalette";
  palette.style.cssText = "display:flex; flex-wrap:nowrap; gap:4px; margin-top:8px; overflow-x:auto;";
  var colors = ["#2ecc71", "#f1c40f", "#f39c12", "#ff6b81", "#a29bfe", "#54a0ff", "#48dbfb", "#8dc63f", "#e056fd", "#7f8c8d"];
  colors.forEach(function(c) {
    var dot = document.createElement("div");
    dot.style.cssText = "flex-shrink:0; width:22px; height:20px; border-radius:4px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:white; font-size:11px; font-weight:bold; background-color:" + c + "; transition:transform 0.1s;";
    if (c === currentColor && selVal !== "未設定") {
      dot.innerHTML = "✓";
      dot.style.boxShadow = "0 0 0 2px #fff, 0 0 0 2px " + c;
    }
    dot.onclick = function(e) {
      e.stopPropagation();
      if (selVal === "未設定") return;
      var stList = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
      var st = stList.find(function(x) { return x.name === selVal; });
      if (st) { st.color = c; }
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
  wrapper.parentNode.appendChild(palette);
}

function renderExtraStatusChecklist(card) {
  var editSt = document.getElementById("editStatus");
  if (!editSt || !editSt.parentElement) return;
  var wrapper = document.getElementById("editStatusWrapper") || editSt.parentElement;
  var container = document.getElementById("extraStatusContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "extraStatusContainer";
    container.style.cssText = "position:relative; display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin-top:8px;";
    wrapper.parentElement.insertBefore(container, wrapper.nextSibling);
  }
  var list = getStatusList();
  var d = i18nDict[currentLang] || i18nDict.ja;
  var extra = Array.isArray(card.extraStatuses) ? card.extraStatuses : [];
  var wasOpen = document.getElementById("extraStatusPopover") ? document.getElementById("extraStatusPopover").style.display === "block" : false;
  container.innerHTML = "";
  extra.forEach(function(name) {
    var color = getStatusColor(name);
    var chip = document.createElement("span");
    chip.style.cssText = "display:inline-flex; align-items:center; gap:4px; background:" + color + "; color:#fff; border-radius:5px; padding:3px 6px 3px 10px; font-size:11px; font-weight:bold;";
    chip.innerHTML = (d[name] || name) + ' <span style="cursor:pointer; opacity:0.85;">&times;</span>';
    chip.querySelector("span").addEventListener("click", function(e) {
      e.stopPropagation();
      if (!currentEditingCard) return;
      currentEditingCard.extraStatuses = (currentEditingCard.extraStatuses || []).filter(function(n) { return n !== name; });
      triggerAutoSaveCard(); saveAndRender();
      renderExtraStatusChecklist(currentEditingCard);
    });
    container.appendChild(chip);
  });
  var addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.innerText = "+ ラベル追加 ▾";
  addBtn.style.cssText = "background:#f4f5f7; border:1px solid #cbd5e0; border-radius:5px; padding:4px 10px; font-size:11px; font-weight:bold; color:#4a5568; cursor:pointer;";
  container.appendChild(addBtn);
  var popover = document.createElement("div");
  popover.id = "extraStatusPopover";
  popover.style.cssText = "display:" + (wasOpen ? "block" : "none") + "; position:absolute; top:100%; left:0; margin-top:4px; background:#fff; border:1px solid #cbd5e0; border-radius:8px; box-shadow:0 6px 16px rgba(0,0,0,0.18); padding:8px; z-index:2000; min-width:220px; max-height:260px; overflow-y:auto;";
  list.forEach(function(stObj) {
    var name = typeof stObj === 'object' ? stObj.name : stObj;
    var color = getStatusColor(name);
    var checked = extra.indexOf(name) !== -1;
    var row = document.createElement("div");
    row.style.cssText = "display:flex; align-items:center; gap:6px; padding:4px 2px;";
    var label = document.createElement("label");
    label.style.cssText = "flex:1; display:flex; align-items:center; gap:6px; cursor:pointer; font-size:12px;";
    label.innerHTML = '<input type="checkbox" style="margin:0;"' + (checked ? " checked" : "") + '><span style="flex:1; background:' + color + '; color:#fff; border-radius:4px; padding:3px 8px; font-weight:bold;">' + (d[name] || name) + '</span>';
    label.querySelector("input").addEventListener("change", function(e) {
      if (!currentEditingCard) return;
      var cur = Array.isArray(currentEditingCard.extraStatuses) ? currentEditingCard.extraStatuses.slice() : [];
      if (e.target.checked) { if (cur.indexOf(name) === -1) cur.push(name); }
      else { cur = cur.filter(function(n) { return n !== name; }); }
      currentEditingCard.extraStatuses = cur;
      triggerAutoSaveCard(); saveAndRender();
      renderExtraStatusChecklist(currentEditingCard);
      var pop = document.getElementById("extraStatusPopover");
      if (pop) pop.style.display = "block";
    });
    var editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.innerText = "✎";
    editBtn.title = "色を変更";
    editBtn.style.cssText = "background:#f4f5f7; border:1px solid #cbd5e0; color:#4a5568; cursor:pointer; font-size:11px; border-radius:50%; width:20px; height:20px; line-height:1; padding:0; flex-shrink:0;";
    editBtn.addEventListener("click", function(e) {
      e.preventDefault(); e.stopPropagation();
      showStatusEditorModal(name);
    });
    row.appendChild(label);
    row.appendChild(editBtn);
    popover.appendChild(row);
  });
  var createNewBtn = document.createElement("button");
  createNewBtn.type = "button";
  createNewBtn.innerText = "+ 新規ラベルを作成";
  createNewBtn.style.cssText = "width:100%; margin-top:6px; padding:6px; background:#f4f5f7; border:1px dashed #cbd5e0; border-radius:6px; font-size:12px; font-weight:bold; color:#4a5568; cursor:pointer;";
  createNewBtn.addEventListener("click", function(e) {
    e.preventDefault(); e.stopPropagation();
    popover.style.display = "none";
    showStatusEditorModal(null);
  });
  popover.appendChild(createNewBtn);
  container.appendChild(popover);
  addBtn.addEventListener("click", function(e) {
    e.stopPropagation();
    popover.style.display = (popover.style.display === "none") ? "block" : "none";
  });
  if (!window._extraStatusPopoverListenerAdded) {
    window._extraStatusPopoverListenerAdded = true;
    document.addEventListener("click", function(e) {
      var pop = document.getElementById("extraStatusPopover");
      var cont = document.getElementById("extraStatusContainer");
      if (pop && cont && !cont.contains(e.target)) { pop.style.display = "none"; }
    });
  }
}

function showStatusEditorModal(existingName) {
  var isEdit = !!existingName;
  var existingObj = isEdit ? getStatusList().find(function(s) { return (typeof s === 'object' ? s.name : s) === existingName; }) : null;
  var initialColor = (existingObj && typeof existingObj === 'object' && existingObj.color) ? existingObj.color : "#0079bf";
  var initialName = isEdit ? existingName : "";
  var overlay = document.createElement("div");
  overlay.className = "modal-backdrop active";
  overlay.id = "statusEditorModal";
  var palette = ["#61bd4f","#4bce97","#00c2e0","#0079bf","#026aa7","#f2d600","#ff9f1a","#eb5a46","#c9372c","#c377e0","#8b46ff","#344563","#94c2e8","#79e2f2","#ffea80","#ffc98a","#ff9898","#e6a0e0","#a4d65e","#7a869a"];
  var selectedColor = initialColor;
  overlay.innerHTML =
    '<div class="modal-content modal-small" style="width:360px;">' +
      '<div class="modal-header">' +
        '<h3>🏷️ ' + (isEdit ? "ラベルを編集" : "ラベルを作成") + '</h3>' +
        '<button class="modal-close" id="statusEditorCloseBtn">&times;</button>' +
      '</div>' +
      '<div class="modal-body-padding">' +
        '<div class="status-preview-bar" id="statusPreviewBar" style="background:' + selectedColor + ';"></div>' +
        '<div class="form-group">' +
          '<label>タイトル</label>' +
          '<input type="text" id="statusNameInput" value="' + initialName.replace(/"/g,"&quot;") + '" placeholder="ステータス名を入力">' +
        '</div>' +
        '<div class="form-group">' +
          '<label>色を選択</label>' +
          '<div id="statusColorGrid" class="status-color-grid"></div>' +
        '</div>' +
      '</div>' +
      '<div class="modal-footer">' +
        (isEdit ? '<button class="danger-text" id="statusDeleteBtn">🗑 削除</button>' : '<span></span>') +
        '<button class="btn-primary" id="statusSaveBtn">' + (isEdit ? "保存" : "作成") + '</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(overlay);
  var grid = overlay.querySelector("#statusColorGrid");
  palette.forEach(function(c) {
    var sw = document.createElement("div");
    sw.className = "status-color-swatch";
    sw.style.backgroundColor = c;
    if (c === selectedColor) sw.classList.add("selected");
    sw.onclick = function() {
      selectedColor = c;
      grid.querySelectorAll(".status-color-swatch").forEach(function(s) { s.classList.remove("selected"); });
      sw.classList.add("selected");
      overlay.querySelector("#statusPreviewBar").style.background = c;
    };
    grid.appendChild(sw);
  });
  function closeAndReset() {
    overlay.remove();
    populateStatusOptions(currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定");
    if (currentEditingCard) renderExtraStatusChecklist(currentEditingCard);
  }
  overlay.querySelector("#statusEditorCloseBtn").onclick = closeAndReset;
  overlay.addEventListener("click", function(e) { if (e.target === overlay) closeAndReset(); });
  var deleteBtn = overlay.querySelector("#statusDeleteBtn");
  if (deleteBtn) {
    deleteBtn.onclick = function() {
      if (!confirm("このステータスを削除しますか？")) return;
      var list = getStatusList().filter(function(x) { return (typeof x === 'object' ? x.name : x) !== existingName; });
      projectState.customStatuses = list;
      syncProjectToCloud();
      overlay.remove();
      populateStatusOptions(currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定");
      if (currentEditingCard) renderExtraStatusChecklist(currentEditingCard);
      saveAndRender();
    };
  }
  overlay.querySelector("#statusSaveBtn").onclick = function() {
    var nameInput = overlay.querySelector("#statusNameInput");
    var name = nameInput.value.trim();
    if (!name) { nameInput.focus(); return; }
    var list = getStatusList().map(function(x) { return typeof x === 'string' ? { name: x, color: "#718096" } : Object.assign({}, x); });
    if (isEdit) {
      var target = list.find(function(x) { return x.name === existingName; });
      if (target) { target.name = name; target.color = selectedColor; }
      if (currentEditingCard && currentEditingCard.status === existingName) currentEditingCard.status = name;
      if (currentEditingCard && Array.isArray(currentEditingCard.extraStatuses)) {
        currentEditingCard.extraStatuses = currentEditingCard.extraStatuses.map(function(n) { return n === existingName ? name : n; });
      }
    } else {
      list.push({ name: name, color: selectedColor });
      if (currentEditingCard) currentEditingCard.status = name;
    }
    projectState.customStatuses = list;
    syncProjectToCloud();
    overlay.remove();
    populateStatusOptions(currentEditingCard ? currentEditingCard.status : name);
    if (currentEditingCard) { triggerAutoSaveCard(); renderExtraStatusChecklist(currentEditingCard); }
    saveAndRender();
  };
}

function pushUndo() { undoStack.push(JSON.stringify(projectState)); redoStack = []; updateUndoRedoButtons(); }
function performUndo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(projectState)); 
  projectState = JSON.parse(undoStack.pop());
  if(PageLayoutSolo.isSolo(projectState)){var ix=allProjectsStore.projects.findIndex(function(p){return p.id===projectState.id;});if(ix>=0)allProjectsStore.projects[ix]=projectState;}
  updateUndoRedoButtons(); 
  syncProjectToCloud(); 
  saveAndRender();
}
function performRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(projectState));
  projectState = JSON.parse(redoStack.pop());
  if(PageLayoutSolo.isSolo(projectState)){var ix=allProjectsStore.projects.findIndex(function(p){return p.id===projectState.id;});if(ix>=0)allProjectsStore.projects[ix]=projectState;}
  updateUndoRedoButtons(); 
  syncProjectToCloud(); 
  saveAndRender();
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

function escapeHtmlText(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function exportToInstructionPdf() {
  var jsPDFCtor = window.jspdf && window.jspdf.jsPDF;
  if (!jsPDFCtor || !window.html2canvas) { window.print(); return; }

  var d = i18nDict[currentLang] || i18nDict.ja;
  var isRight = projectState.binding === "right";
  var honbun = Math.max(0, (projectState.totalPages || 0) - 2);
  var bindingLabel = isRight ? "右綴じ（縦書き）" : "左綴じ（横書き）";
  var todayStr = (function() {
    var t = new Date();
    return t.getFullYear() + "/" + (t.getMonth() + 1) + "/" + t.getDate();
  })();

  function findCards(pageVal) {
    return (projectState.cards || []).filter(function(c) { return String(c.page) === String(pageVal); });
  }
  function colorLabel(v) {
    if (v === "4c") return d.colorFull;
    if (v === "1c") return d.colorMono;
    if (v === "0c") return d.colorNone;
    return v || "";
  }

  var pageSlots = ["H1"];
  for (var i = 1; i <= honbun; i++) pageSlots.push(String(i));
  pageSlots.push("H4");

  var rows = [];
  var seq = 0;
  pageSlots.forEach(function(pv) {
    seq++;
    var cards = findCards(pv);
    var nombreLabel = (pv === "H1") ? "表1" : (pv === "H4") ? "表4" : ("P." + pv);
    if (cards.length === 0) {
      rows.push({ seq: seq, nombre: nombreLabel, content: d.emptyPageTitle || "（空白ページ）", color: "", paper: "", file: "", memo: "" });
    } else {
      cards.forEach(function(c, idx) {
        var defaultColor = (pv === "H1" || pv === "H4") ? "4c" : "1c";
        var defaultPaper = (pv === "H1" || pv === "H4") ? "表紙用紙" : "本文用紙";
        rows.push({
          seq: idx === 0 ? seq : "",
          nombre: idx === 0 ? nombreLabel : "",
          content: c.title || "",
          color: colorLabel(c.printColor || defaultColor),
          paper: c.paperType || defaultPaper,
          file: c.fileName || c.title || "",
          memo: (c.memo || "").split("\n")[0].slice(0, 30)
        });
      });
    }
  });

  var thStyle = "border:1px solid #8a95a6; padding:6px 4px; text-align:center; font-weight:700; background:#e3ebee;";
  var tdCenter = "border:1px solid #ccc; padding:5px 4px; text-align:center; vertical-align:top;";
  var tdLeft = "border:1px solid #ccc; padding:5px 4px; text-align:left; vertical-align:top; word-break:break-word;";

  var tableRowsHtml = rows.map(function(r) {
    return '<tr>' +
      '<td style="' + tdCenter + '">' + escapeHtmlText(r.seq) + '</td>' +
      '<td style="' + tdCenter + '">' + escapeHtmlText(r.nombre) + '</td>' +
      '<td style="' + tdLeft + '">' + escapeHtmlText(r.content) + '</td>' +
      '<td style="' + tdCenter + '">' + escapeHtmlText(r.color) + '</td>' +
      '<td style="' + tdCenter + '">' + escapeHtmlText(r.paper) + '</td>' +
      '<td style="' + tdLeft + '">' + escapeHtmlText(r.file) + '</td>' +
      '<td style="' + tdLeft + '">' + escapeHtmlText(r.memo) + '</td>' +
    '</tr>';
  }).join('');

  var container = document.createElement('div');
  container.style.cssText = "position:fixed; left:-9999px; top:0; width:794px; background:#fff; padding:32px; font-family:'Noto Sans JP', sans-serif; color:#1c1d21; box-sizing:border-box;";
  container.innerHTML =
    '<div style="font-size:20px; font-weight:700; margin-bottom:4px;">' + escapeHtmlText(projectState.title || '新規プロジェクト') + ' - 台割指示書</div>' +
    '<div style="font-size:12px; color:#555; margin-bottom:16px;">綴じ方向: ' + bindingLabel + ' ／ 総ページ数: ' + (projectState.totalPages || 0) + 'P ／ 作成日: ' + todayStr + '</div>' +
    '<table style="width:100%; border-collapse:collapse; font-size:11px;">' +
      '<thead><tr>' +
        '<th style="' + thStyle + ' width:6%;">通し</th>' +
        '<th style="' + thStyle + ' width:8%;">ノンブル</th>' +
        '<th style="' + thStyle + ' width:26%;">ページ内容</th>' +
        '<th style="' + thStyle + ' width:13%;">印刷カラー</th>' +
        '<th style="' + thStyle + ' width:16%;">用紙指定</th>' +
        '<th style="' + thStyle + ' width:16%;">ファイル名</th>' +
        '<th style="' + thStyle + ' width:15%;">備考</th>' +
      '</tr></thead>' +
      '<tbody>' + tableRowsHtml + '</tbody>' +
    '</table>' +
    '<div style="margin-top:20px; font-size:11px; color:#333; line-height:1.7;">' +
      '<div style="font-weight:700; margin-bottom:6px;">印刷所提出前 チェックリスト</div>' +
      '<div>・ページ数の計算: 無線綴じ(2の倍数) / 中綴じ(4の倍数)になっているか</div>' +
      '<div>・カラー / モノクロ混在: 通しNo.とページ数が正確か</div>' +
      '<div>・ファイル名の一致: 入稿データ名と台割内のファイル名が一致しているか</div>' +
      '<div>・白ページ / ノンブル指定: 隠しノンブルや白紙指定が明記されているか</div>' +
      '<div>・綴じ方向: 縦書き＝右綴じ(1P目が右)、横書き＝左綴じ(1P目が左)</div>' +
    '</div>';
  document.body.appendChild(container);

  var waitFonts = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  waitFonts.then(function() {
    return html2canvas(container, { scale: 2, backgroundColor: '#ffffff' });
  }).then(function(canvas) {
    container.remove();
    var pdf = new jsPDFCtor({ unit: 'mm', format: 'a4', orientation: 'portrait' });
    var pageWidthMm = 210, pageHeightMm = 297;
    var canvasPageHeightPx = canvas.width * (pageHeightMm / pageWidthMm);
    var totalPages = Math.max(1, Math.ceil(canvas.height / canvasPageHeightPx));

    for (var p = 0; p < totalPages; p++) {
      if (p > 0) pdf.addPage();
      var sliceHeightPx = Math.min(canvasPageHeightPx, canvas.height - p * canvasPageHeightPx);
      var sliceCanvas = document.createElement('canvas');
      sliceCanvas.width = canvas.width;
      sliceCanvas.height = sliceHeightPx;
      var ctx = sliceCanvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      ctx.drawImage(canvas, 0, p * canvasPageHeightPx, canvas.width, sliceHeightPx, 0, 0, canvas.width, sliceHeightPx);
      var imgData = sliceCanvas.toDataURL('image/jpeg', 0.95);
      var renderHeightMm = sliceHeightPx * (pageWidthMm / canvas.width);
      pdf.addImage(imgData, 'JPEG', 0, 0, pageWidthMm, renderHeightMm);
    }
    pdf.save((projectState.title || 'PageLayout') + '_台割指示書.pdf');
  }).catch(function(err) {
    console.error('[Instruction PDF Error]', err);
    if (container.parentElement) container.remove();
    alert('指示書PDFの生成に失敗しました。');
  });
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
  var items = [];

  if (menuType === "export") {
    items = [
      { label: "📄 " + d.exportPdf, action: exportToPdf },
      { label: "🖨️ " + d.exportInstructionPdf, action: exportToInstructionPdf },
      { label: "💾 " + d.exportJson, action: exportProjectJson },
      { label: "📂 " + d.importJson, action: importProjectJson }
    ];
  } else if (menuType === "tools") {
    items = [
      { label: "✉️ " + d.invite, action: function() {
        var im = document.getElementById("inviteModal");
        if (im) { im.classList.add("active"); im.style.display = "flex"; }
      }},
      { label: "🖼️ " + d.bgChange, action: function() {
        var bgM = document.getElementById("bgModal");
        if (bgM) { bgM.classList.add("active"); bgM.style.display = "flex"; }
      }}
    ];
  } else if (menuType === "projectEdit") {
    items = [
      { label: "✏️ プロジェクト名を変更", action: renameCurrentProject },
      { label: "🗑️ このプロジェクトを削除", action: deleteCurrentProject }
    ];
  }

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

function setupBgModalEvents() {
  var selectImgBtn = document.getElementById("selectBgImageBtn");
  if (selectImgBtn) {
    selectImgBtn.onclick = function() {
      var bgFileInput = document.getElementById("bgFileInput");
      if (bgFileInput) bgFileInput.click();
    };
  }

  var colorPicker = document.getElementById("bgColorPicker");
  if (colorPicker) {
    colorPicker.oninput = function(e) {
      projectState.bgColor = e.target.value;
      projectState.bgImage = "";
      syncProjectToCloud();
      saveAndRender();
    };
  }

  var presetBtns = document.querySelectorAll("#bgColorPresets .preset-color-btn");
  presetBtns.forEach(function(btn) {
    btn.onclick = function() {
      var color = btn.getAttribute("data-color");
      if (color) {
        projectState.bgColor = color;
        projectState.bgImage = "";
        if (colorPicker) colorPicker.value = color;
        syncProjectToCloud();
        saveAndRender();
      }
    };
  });

  var resetBtn = document.getElementById("resetBgBtn");
  if (resetBtn) {
    resetBtn.onclick = function() {
      projectState.bgColor = "";
      projectState.bgImage = "";
      syncProjectToCloud();
      saveAndRender();
    };
  }

  var bgModalCloseBtn = document.getElementById("bgModalCloseBtn");
  var bgModalSaveBtn = document.getElementById("bgModalSaveBtn");
  var closeBgModal = function() {
    var bgM = document.getElementById("bgModal");
    if (bgM) { bgM.classList.remove("active"); bgM.style.display = "none"; }
  };

  if (bgModalCloseBtn) bgModalCloseBtn.onclick = closeBgModal;
  if (bgModalSaveBtn) bgModalSaveBtn.onclick = closeBgModal;
}

function deleteCurrentProject() {
  if (PageLayoutSolo.isSolo(projectState)) {
    var personal = projectState;
    if (!confirm("個人プロジェクトを削除しますか？ 必要な場合は先にJSONで保存してください。")) return;
    if (!personal.existsInCloud) { allProjectsStore.projects=allProjectsStore.projects.filter(function(p){return p.id!==personal.id;});if(!allProjectsStore.projects.length)clearLocalProjectStore();else{projectState=allProjectsStore.projects[0];allProjectsStore.currentProjectId=projectState.id;}saveAndRender();return; }
    PageLayoutSolo.remove(getSupabaseClient(),personal).then(function(){
      allProjectsStore.projects=allProjectsStore.projects.filter(function(p){return p.id!==personal.id;});
      if(!allProjectsStore.projects.length) clearLocalProjectStore();
      else {projectState=allProjectsStore.projects[0];allProjectsStore.currentProjectId=projectState.id;}
      undoStack=[];redoStack=[];saveAndRender();subscribeToCloudChanges();
    }).catch(function(err){alert("削除できませんでした: "+err.message);});
    return;
  }
  if (allProjectsStore.projects.length <= 1) {
    return alert("最後の1つのプロジェクトは削除できません。");
  }
  if (confirm("プロジェクト「" + (projectState.title || "無題") + "」を本当に削除しますか？")) {
    pushUndo();
    var pId = projectState.id;
    var deletedProject = projectState;
    var previousProjects = allProjectsStore.projects.slice();
    allProjectsStore.projects = allProjectsStore.projects.filter(function(p) { return p.id !== pId; });
    allProjectsStore.currentProjectId = allProjectsStore.projects[0].id;
    projectState = allProjectsStore.projects[0];
    saveAndRender();

    var client = getSupabaseClient();
    if (client) {
      client.from('cards').delete().eq('project_id', pId).then(function() {
        return client.from('projects').delete().eq('id', pId).select('id');
      }).then(function(res) {
        if (!res || res.error || !res.data || res.data.length === 0) {
          if (res && res.error) console.error("Project Delete Error:", res.error.message);
          else console.error("Project Delete Error: 0 rows deleted (likely blocked by RLS)");
          alert("プロジェクトの削除に失敗しました。元の状態に戻します。");
          allProjectsStore.projects = previousProjects;
          allProjectsStore.currentProjectId = pId;
          projectState = deletedProject;
          saveAndRender();
        }
      }).catch(function(err) {
        console.error("Project Delete Error:", err);
        alert("プロジェクトの削除に失敗しました。元の状態に戻します。");
        allProjectsStore.projects = previousProjects;
        allProjectsStore.currentProjectId = pId;
        projectState = deletedProject;
        saveAndRender();
      });
    }
  }
}

function exportProjectJson() {
  var dataStr = URL.createObjectURL(new Blob([JSON.stringify(projectState,null,2)],{type:'application/json'}));
  var downloadAnchor = document.createElement('a');
  downloadAnchor.href=dataStr;downloadAnchor.download=(projectState.title || 'pagelayout')+'.json';
  document.body.appendChild(downloadAnchor);downloadAnchor.click();downloadAnchor.remove();
  setTimeout(function(){URL.revokeObjectURL(dataStr);},1000);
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
            if (PageLayoutSolo.isSolo(projectState) || (currentUserPlan==='free' && imported.soloFree)) {
              if (!PageLayoutSolo.isSolo(projectState)) return alert("個人プロジェクトを選んでから復元してください。");
              var prev=projectState;
              var restored=PageLayoutSolo.normalize(imported,currentUser.id,prev.id,imported.totalPages);
              PageLayoutSolo.validateImages(restored);
              restored.existsInCloud=prev.existsInCloud===true;
              if(!confirm("選択中の個人プロジェクトをこのバックアップで置き換えますか？"))return;
              PageLayoutSolo.save(getSupabaseClient(),restored).then(function(r){
                if(!r||!r.success)return alert("復元できませんでした。容量をご確認ください。");
                var ix=allProjectsStore.projects.findIndex(function(x){return x.id===prev.id;});
                allProjectsStore.projects[ix]=restored;projectState=restored;undoStack=[];redoStack=[];saveAndRender();
                alert("バックアップを復元しました。");
              });return;
            }
            if (imported.soloFree) return alert("個人プロジェクトで復元してください。");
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
  var newTitle = prompt(d.renameProjectPrompt || "プロジェクト名を変更:", projectState.title || "新規プロジェクト");
  if (newTitle && newTitle.trim()) {
    pushUndo();
    projectState.title = newTitle.trim();
    syncProjectToCloud();
    saveAndRender();
  }
}

function sendInviteEmail(email, message) {
  if (PageLayoutSolo.isSolo(projectState)) return alert('共同編集は有料チームプランでご利用いただけます。');
  if (!email || !email.includes("@")) return alert("有効なメールアドレスを入力してください。");

  var projSelectEl = document.querySelector('#projectSelect option:checked');
  var currentProjectName = (projSelectEl ? projSelectEl.text : null) || projectState.title || '新規プロジェクト';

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

function getCollaboratorDisplayName(member) {
  var isOwnerSlot = member.email === "owner@co.com";
  var viewerIsOwner = !projectState.ownerId || (currentUser && currentUser.id === projectState.ownerId);
  var isSelf = isOwnerSlot ? viewerIsOwner : !!(currentUser && currentUser.email && member.email && currentUser.email.toLowerCase() === member.email.toLowerCase());
  if (isSelf) { return isOwnerSlot ? "あなた (作成者)" : "あなた (" + (member.name || member.email) + ")"; }
  if (isOwnerSlot) { return "オーナー"; }
  return member.name || member.email;
}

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

    var displayLabel = getCollaboratorDisplayName(member);

    var nameSpan = document.createElement("span");
    nameSpan.innerText = "👤 " + displayLabel;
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
    removeBtn.style.cssText = "color:#ff4757; border:none; background:none; font-weight:bold; cursor:pointer; font-size:11px; margin-left:4px;";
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
    if (!PageLayoutSolo.isSolo(projectState)) tag.appendChild(removeBtn);
    memberListContainer.appendChild(tag);
  });
}

function setupChatMentionSuggest() {
  var chatInput = document.getElementById("chatMsgInput");
  var suggestBox = document.getElementById("mentionSuggestBox");
  if (!chatInput || !suggestBox) return;

  chatInput.addEventListener("input", function() {
    var val = chatInput.value;
    var cursorStart = chatInput.selectionStart;
    var textBeforeCursor = val.slice(0, cursorStart);
    var atIndex = textBeforeCursor.lastIndexOf("@");

    if (atIndex !== -1 && (atIndex === 0 || textBeforeCursor[atIndex - 1] === " " || textBeforeCursor[atIndex - 1] === " ")) {
      var query = textBeforeCursor.slice(atIndex + 1).toLowerCase();
      var members = projectState.collaborators || [{ name: "あなた (作成者)", email: "owner@co.com" }];
      var filtered = members.filter(function(m) {
        var name = (m.name || m.email || "").toLowerCase();
        return name.includes(query);
      });

      if (filtered.length > 0) {
        suggestBox.innerHTML = "";
        filtered.forEach(function(m) {
          var name = m.name || m.email;
          var item = document.createElement("div");
          item.className = "mention-item";
          item.innerText = "👤 " + name;
          item.onclick = function() {
            var newText = val.slice(0, atIndex) + "@" + name + " " + val.slice(cursorStart);
            chatInput.value = newText;
            suggestBox.style.display = "none";
            chatInput.focus();
          };
          suggestBox.appendChild(item);
        });
        suggestBox.style.display = "block";
        return;
      }
    }
    suggestBox.style.display = "none";
  });

  document.addEventListener("click", function(e) {
    if (!suggestBox.contains(e.target) && e.target !== chatInput) {
      suggestBox.style.display = "none";
    }
  });
}

function initEvents() {
  var langSel = document.getElementById("langSelect");
  if (langSel) langSel.addEventListener("change", function(e) { applyLanguage(e.target.value); });

  var ps = document.getElementById("projectSelect");
  if (ps) {
    ps.addEventListener("change", function(e) {
      if (e.target.value === "__add_new_project__") {
        if (!userOwnsAnyProject()) {
          alert("個人無料は最大2案件です。案件を保存・削除するか、チームプランをご利用ください。");
          ps.value = allProjectsStore.currentProjectId;
          return;
        }
        var d = i18nDict[currentLang] || i18nDict.ja;
        var pTitle = prompt(d.newProjectPrompt || "新プロジェクト名を入力してください:", d.newProjectDefault || "新規プロジェクト");
        if (pTitle && pTitle.trim() !== "") {
          var newProj = { id: generateUniqueLocalId(), title: pTitle.trim(), totalPages: 20, binding: "right", bgImage: "", bgColor: "", ownerId: currentUser ? currentUser.id : null, collaborators: [{ email: (currentUser && currentUser.email) || "owner@co.com", name: "あなた (作成者)" }], customStatuses: defaultCustomStatuses.slice(), cards: [] };
          if(currentUserPlan==="free") PageLayoutSolo.prepare(newProj);
          var previousProjectId = allProjectsStore.currentProjectId;
          allProjectsStore.projects.push(newProj); allProjectsStore.currentProjectId = newProj.id; projectState = newProj; saveAndRender();
          syncProjectToCloud().then(function(res) {
            if (!res || !res.success) {
              alert("プロジェクトの作成に失敗しました。無料枠・接続状況をご確認ください。");
              allProjectsStore.projects = allProjectsStore.projects.filter(function(p) { return p.id !== newProj.id; });
              var fallback = allProjectsStore.projects.find(function(p) { return p.id === previousProjectId; }) || allProjectsStore.projects[0];
              allProjectsStore.currentProjectId = fallback ? fallback.id : null;
              projectState = fallback || projectState;
              ps.value = allProjectsStore.currentProjectId;
              saveAndRender();
            }
          });
        } else { ps.value = allProjectsStore.currentProjectId; }
      } else {
        allProjectsStore.currentProjectId = e.target.value; projectState = allProjectsStore.projects.find(function(p) { return p.id === e.target.value; }) || allProjectsStore.projects[0];
        undoStack=[];redoStack=[];
        if(PageLayoutSolo.isSolo(projectState)){PageLayoutSolo.prepare(projectState);saveAndRender();}else{fetchProjectAndCardsFromCloud().then(function(){saveAndRender();subscribeToCloudChanges();});saveAndRender();}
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
      if (isNaN(val) || val <= 0) { e.target.value = projectState.totalPages; return; }
      if (PageLayoutSolo.isSolo(projectState) && (val < 2 || val > 32)) { alert("個人無料は32ページまでです。");e.target.value=projectState.totalPages;return; }
      var planLevel = (currentUserPlan === 'premium') ? 2 : 1;
      if (val > 48 && planLevel < 2) {
        alert("48ページを超えるご利用にはプレミアムプラン(¥990/Month)へのアップグレードが必要です。");
        e.target.value = projectState.totalPages; return;
      }
      pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender();
    } else {
      var val = parseInt(e.target.value, 10);
      if (PageLayoutSolo.isSolo(projectState) && (val < 2 || val > 32)) {e.target.value=projectState.totalPages;return;}
      if (!isNaN(val)) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); }
    }
  });

  var editProjBtn = document.getElementById("editProjectMenuBtn");
  if (editProjBtn) {
    editProjBtn.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      toggleDropdownPopover(editProjBtn, "projectEdit");
    };
  }

  var menuExportBtn = document.getElementById("menuExportBtn");
  if (menuExportBtn) {
    menuExportBtn.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      toggleDropdownPopover(menuExportBtn, "export");
    };
  }

  var menuToolsBtn = document.getElementById("menuToolsBtn");
  if (menuToolsBtn) {
    menuToolsBtn.onclick = function(e) {
      e.preventDefault(); e.stopPropagation();
      toggleDropdownPopover(menuToolsBtn, "tools");
    };
  }

  var bgFileInput = document.getElementById("bgFileInput");
  if (bgFileInput) {
    bgFileInput.addEventListener("change", function(evt) {
      if (evt.target.files && evt.target.files.length > 0) {
        uploadCompressedImageToSupabase(evt.target.files[0], "bg_" + Date.now()).then(function(url) {
          projectState.bgImage = url;
          projectState.bgColor = "";
          syncProjectToCloud(); saveAndRender();
        });
      }
    });
  }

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

    if (!target.closest("#activeDropdownPopover")) {
      var pop = document.getElementById("activeDropdownPopover");
      if(pop) pop.remove();
    }
  });

  var addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) {
    addCardBtn.addEventListener("click", function() {
      var d = i18nDict[currentLang] || i18nDict.ja;
      var t = prompt(d.addCardPrompt || "カード名を入力してください:", d.addCardDefault || "新規カード");
      if (t) { pushUndo(); var nc = { id: "c_" + Date.now(), title: t, page: "枠外", category: "画像", status: "未設定", layoutType: "normal", assignee: "", printColor: "", paperType: "", fileName: "", memo: "", thumbnail: "", files: [], links: [], chats: [] }; projectState.cards.push(nc); syncCardToCloud(nc); saveAndRender(); }
    });
  }

  var editSt = document.getElementById("editStatus");
  if (editSt) {
    editSt.addEventListener("change", function(e) { 
      if (e.target.value === "__add_new_status__") {
        showStatusEditorModal();
      } else {
        triggerAutoSaveCard(); 
        populateStatusOptions(e.target.value); 
        if (currentEditingCard) renderExtraStatusChecklist(currentEditingCard);
      }
    });
  }

  var editLayout = document.getElementById("editLayoutType");
  if (editLayout) {
    editLayout.addEventListener("change", function(e) {
      if (currentEditingCard) {
        var newStyle = e.target.value;
        currentEditingCard.layoutType = newStyle;

        if (newStyle === "spread") {
          var currentPageNum = parseInt(currentEditingCard.page, 10);
          if (!isNaN(currentPageNum)) {
            var partnerPageNum = (currentPageNum % 2 === 1) ? (currentPageNum + 1) : (currentPageNum - 1);
            var partnerCard = projectState.cards.find(function(c) {
              return String(c.page) === String(partnerPageNum) && c.id !== currentEditingCard.id;
            });

            if (partnerCard) {
              executeConflictResolution("shift", [partnerCard.id], String(partnerPageNum + 1));
            }
          }
        }

        triggerAutoSaveCard();
      }
    });
  }

  ["editTitle", "editCategory", "editAssignee", "editMemo", "editPrintColor", "editPaperType", "editFileName"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener("input", triggerAutoSaveCard); el.addEventListener("change", triggerAutoSaveCard); }
  });

  setupChatMentionSuggest();

  var sendBtn = document.getElementById("sendChatBtn");
  if (sendBtn) {
    sendBtn.addEventListener("click", function() {
      if (!currentEditingCard) return;
      var u = getCurrentUserDisplayName();
      var m = document.getElementById("chatMsgInput").value.trim();
      if (!m) return;
      var d = new Date(); var timeStr = (d.getMonth() + 1) + "/" + d.getDate() + " " + d.getHours() + ":" + String(d.getMinutes()).padStart(2, '0');
      
      tempChatsList.push({ user: u, msg: m, time: timeStr });
      document.getElementById("chatMsgInput").value = ""; 
      renderChatThread(); triggerAutoSaveCard();

      if (PageLayoutSolo.isSolo(projectState)) return; // personal notes never send email
      var targetEmail = currentUser ? currentUser.email : undefined;
      var mentionMatch = m.match(/@([^\s ]+)/);
      if (mentionMatch && mentionMatch[1]) {
        var mentionName = mentionMatch[1].trim();
        var collabs = projectState.collaborators || [];
        var foundMember = collabs.find(function(c) {
          return (c.name && c.name.includes(mentionName)) || (c.email && c.email.includes(mentionName));
        });
        if (foundMember && foundMember.email) {
          targetEmail = foundMember.email;
        }
      }

      var cardUrl = window.location.origin + window.location.pathname + "?card=" + currentEditingCard.id;

      invokeSendEmailFunction({
        type: 'update',
        to_email: targetEmail,
        project_name: projectState.title || "新規プロジェクト",
        title: currentEditingCard.title || "無題",
        recipient: targetEmail,
        html: "<p><strong>" + u + "</strong> さんよりコメントが追加されました:</p><blockquote style=\"background:#f4f5f7;padding:8px 12px;border-left:4px solid #0066cc;\">" + m + "</blockquote><p style=\"margin-top:12px;\"><a href=\"" + cardUrl + "\" style=\"display:inline-block;padding:8px 16px;background:#0079bf;color:#fff;text-decoration:none;border-radius:4px;font-weight:bold;font-size:13px;\">📱 カードを開いて確認する</a></p>"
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
    '<div style="background:#fff;padding:24px;border-radius:8px;width:460px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
        '<h3 id="sortTitle" style="margin:0;font-size:16px;">' + d.sortModalTitle + '</h3>' +
        '<button class="close-btn" style="border:none;background:none;font-size:24px;cursor:pointer;color:#a0aec0;">&times;</button>' +
      '</div>' +
      '<p id="sortDesc" style="font-size:12px;color:#718096;margin-top:0;">' + d.sortModalDesc + '</p>' +
      '<div id="sortBulkBar" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px;padding:8px;background:#eef6fb;border:1px solid #bee3f8;border-radius:6px;font-size:12px;">' +
        '<label style="display:flex;align-items:center;gap:5px;cursor:pointer;white-space:nowrap;">' +
          '<input type="checkbox" id="sortSelectAllChk" style="width:14px;height:14px;cursor:pointer;">' +
          '<span id="sortSelectedCount" style="color:#4a5568;">0' + d.bulkSelectedCount + '</span>' +
        '</label>' +
        '<select id="sortBulkColorSelect" style="font-size:12px;padding:5px 6px;border:1px solid #cbd5e0;border-radius:4px;">' +
          '<option value="__nochange__">' + d.bulkColorLabel + ': ' + d.bulkNoChange + '</option>' +
          '<option value="">' + d.bulkColorLabel + ': ' + d.colorAuto + '</option>' +
          '<option value="4c">' + d.colorFull + '</option>' +
          '<option value="1c">' + d.colorMono + '</option>' +
          '<option value="0c">' + d.colorNone + '</option>' +
        '</select>' +
        '<input type="text" id="sortBulkPaperInput" placeholder="' + d.bulkPaperPlaceholder + '" style="font-size:12px;padding:5px 6px;border:1px solid #cbd5e0;border-radius:4px;flex:1;min-width:120px;">' +
        '<button id="sortBulkApplyBtn" style="padding:6px 14px;background:#3182ce;color:#fff;border:none;border-radius:4px;font-size:12px;font-weight:bold;cursor:pointer;" disabled>' + d.bulkApply + '</button>' +
      '</div>' +
      '<div id="sortItemsContainer" style="flex:1;overflow-y:auto;border:1px solid #e2e8f0;border-radius:6px;padding:8px;background:#f7fafc;display:flex;flex-direction:column;"></div>' +
      '<div style="margin-top:16px;text-align:right;">' +
        '<button id="saveSortBtn" style="padding:10px 20px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;">' + d.sortSaveBtn + '</button>' +
      '</div>' +
    '</div>';

  sortBulkSelectedIds = {};
  updateSortBulkBarState();

  var selectAllChk = sm.querySelector("#sortSelectAllChk");
  if (selectAllChk) {
    selectAllChk.onchange = function() {
      sortBulkSelectedIds = {};
      if (selectAllChk.checked) {
        tempSortItemsList.forEach(function(itemData) {
          if (!itemData.isBlank && itemData.card) sortBulkSelectedIds[itemData.card.id] = true;
        });
      }
      renderSortItemsWithArray(tempSortItemsList);
    };
  }

  var bulkApplyBtn = sm.querySelector("#sortBulkApplyBtn");
  if (bulkApplyBtn) {
    bulkApplyBtn.onclick = function() {
      var selectedIds = Object.keys(sortBulkSelectedIds).filter(function(id) { return sortBulkSelectedIds[id]; });
      if (!selectedIds.length) return;
      var colorVal = sm.querySelector("#sortBulkColorSelect").value;
      var paperVal = sm.querySelector("#sortBulkPaperInput").value.trim();
      pushUndo();
      selectedIds.forEach(function(id) {
        var targetCard = projectState.cards.find(function(c) { return c.id === id; });
        if (!targetCard) return;
        if (colorVal !== "__nochange__") targetCard.printColor = colorVal;
        if (paperVal) targetCard.paperType = paperVal;
        syncCardToCloud(targetCard);
      });
      syncProjectToCloud();
      saveToLocalStorage();
      renderSortItemsWithArray(tempSortItemsList);
    };
  }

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
    item.style.cssText = "padding:10px;margin-bottom:6px;background:#fff;border:1px solid #cbd5e0;border-radius:6px;cursor:grab;display:flex;align-items:center;gap:10px;box-shadow:0 1px 2px rgba(0,0,0,0.05);";
    
    var pageLabel = itemData.pageVal === "H1" ? (d.frontCover + "(H1)") : (itemData.pageVal === "H4" ? (d.backCover + "(H4)") : (itemData.pageVal + "P"));

    if (!itemData.isBlank && itemData.card) {
      var isChecked = !!sortBulkSelectedIds[itemData.card.id];
      var chkHtml = '<input type="checkbox" class="sort-select-chk" data-id="' + itemData.card.id + '" ' + (isChecked ? 'checked' : '') + ' style="width:15px;height:15px;cursor:pointer;flex-shrink:0;">';
      var thumb = itemData.card.thumbnail ? ('<img src="' + itemData.card.thumbnail + '" style="width:36px;height:36px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;">') : '<div style="width:36px;height:36px;background:#edf2f7;border-radius:4px;border:1px solid #e2e8f0;"></div>';
      var colorTag = itemData.card.printColor ? itemData.card.printColor : "";
      var paperTag = itemData.card.paperType ? itemData.card.paperType : "";
      var metaTag = (colorTag || paperTag) ? ('<span style="color:#805ad5;font-size:11px;margin-left:8px;">' + [colorTag, paperTag].filter(Boolean).join(" / ") + '</span>') : "";
      item.innerHTML = chkHtml + '<div style="color:#a0aec0;font-size:18px;">☰</div>' + thumb + '<div style="flex:1;font-size:13px;font-weight:500;">' + (itemData.card.title || "無題") + ' <span style="color:#3182ce;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span>' + metaTag + '</div>';
    } else {
      var emptyThumb = '<div style="width:36px;height:36px;background:#f7fafc;border:1px dashed #cbd5e0;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#a0aec0;font-size:10px;">白紙</div>';
      item.innerHTML = '<div style="width:15px;flex-shrink:0;"></div><div style="color:#a0aec0;font-size:18px;">☰</div>' + emptyThumb + '<div style="flex:1;font-size:13px;color:#a0aec0;">' + (d.emptyPageTitle || "(空白ページ)") + ' <span style="color:#718096;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
    }

    var chkInput = item.querySelector(".sort-select-chk");
    if (chkInput) {
      chkInput.onclick = function(e) { e.stopPropagation(); };
      chkInput.onchange = function() {
        sortBulkSelectedIds[chkInput.dataset.id] = chkInput.checked;
        updateSortBulkBarState();
      };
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

  updateSortBulkBarState();
}

function updateSortBulkBarState() {
  var sm = document.getElementById("sortModal");
  if (!sm) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  var countEl = sm.querySelector("#sortSelectedCount");
  var applyBtn = sm.querySelector("#sortBulkApplyBtn");
  var selectAllChk = sm.querySelector("#sortSelectAllChk");
  var selectedCount = Object.keys(sortBulkSelectedIds).filter(function(id) { return sortBulkSelectedIds[id]; }).length;
  var selectableCount = tempSortItemsList.filter(function(itemData) { return !itemData.isBlank && itemData.card; }).length;
  if (countEl) countEl.innerText = selectedCount + d.bulkSelectedCount;
  if (applyBtn) applyBtn.disabled = selectedCount === 0;
  if (selectAllChk) selectAllChk.checked = selectableCount > 0 && selectedCount === selectableCount;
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

  var closeCm = function() {
    cm.style.display = "none";
    cm.classList.remove("active");
  };

  cm.querySelector("#conflictShiftBtn").onclick = function() { executeConflictResolution("shift", draggedCardIds, targetPageNum); closeCm(); };
  cm.querySelector("#conflictSwapBtn").onclick = function() { executeConflictResolution("swap", draggedCardIds, targetPageNum); closeCm(); };
  cm.querySelector("#conflictStackBtn").onclick = function() { executeConflictResolution("stack", draggedCardIds, targetPageNum); closeCm(); };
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
  saveModalCardDataToMemory(); if(PageLayoutSolo.isSolo(projectState)){PageLayoutSolo.schedule(getSupabaseClient(),projectState);saveToLocalStorage();renderGrid();return;} syncCardToCloud(currentEditingCard); saveToLocalStorage(); renderGrid();

  var saveBtn = document.getElementById("saveCardBtn") || document.querySelector("button.save-btn");
  if (saveBtn) {
    saveBtn.className = ""; 
    saveBtn.style.cssText = "background:transparent !important; border:none !important; color:#718096 !important; font-size:13px !important; box-shadow:none !important; cursor:default; pointer-events:none; padding:0; display:block; width:100%; text-align:right;";
    saveBtn.innerText = (currentLang === "en") ? "Saving..." : "自動保存中...";
    setTimeout(function() { saveBtn.innerText = (currentLang === "en") ? "✓ Saved" : "✓ 保存完了"; }, 800);
  }
}

function saveToLocalStorage() {
  try {
    // Private projects are persisted in their bounded cloud slot, not a shared browser cache.
    var safe = {currentProjectId:allProjectsStore.currentProjectId,projects:allProjectsStore.projects.filter(function(p){return !p.soloFree;})};
    if(safe.projects.length) localStorage.setItem(STORAGE_KEY,JSON.stringify(safe)); else localStorage.removeItem(STORAGE_KEY);
  } catch(e){}
}
function loadFromLocalStorage() {
  var saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try { allProjectsStore = JSON.parse(saved); projectState = allProjectsStore.projects.find(function(p) { return p.id === allProjectsStore.currentProjectId; }) || allProjectsStore.projects[0]; } catch (e) { }
  }
}
function clearLocalProjectStore() {
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) { }
  hasZeroCloudProjects = false;
  var newDefaultId = generateUniqueLocalId();
  allProjectsStore = {
    currentProjectId: newDefaultId,
    projects: [{
      id: newDefaultId, title: "新規プロジェクト", totalPages: 20, binding: "right", bgImage: "", bgColor: "",
      collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }],
      customStatuses: defaultCustomStatuses, cards: []
    }]
  };
  projectState = allProjectsStore.projects[0];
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

function userOwnsAnyProject() {
  return !!currentUser && (currentUserPlan !== 'free' || PageLayoutSolo.canCreate());
}

function renderProjectDropdown() {
  var ps = document.getElementById("projectSelect"); if (!ps) return; ps.innerHTML = "";
  var dict = i18nDict[currentLang] || i18nDict.ja;
  allProjectsStore.projects.forEach(function(p) {
    var opt = document.createElement("option"); opt.value = p.id; opt.innerText = p.title || "無題のプロジェクト";
    if (p.id === allProjectsStore.currentProjectId) opt.selected = true; ps.appendChild(opt);
  });
  if (userOwnsAnyProject()) {
    var addOpt = document.createElement("option"); addOpt.value = "__add_new_project__"; addOpt.innerText = dict.addNewProj || "+ 新規プロジェクト作成..."; ps.appendChild(addOpt);
  }
}

function renderPageSelectOptions() {
  var ps = document.getElementById("pageSelect"); if (!ps) return;
  var currentVal = projectState.totalPages || 20;
  ps.innerHTML = "";
  var d = i18nDict[currentLang] || i18nDict.ja;
  var planLevel = (currentUserPlan === 'premium') ? 2 : 1;
  var solo=PageLayoutSolo.isSolo(projectState);
  var allBaseVals = solo?[2,4,8,12,16,20,24,28,32]:[2, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 48];
  allBaseVals.forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P"; if (p === currentVal) opt.selected = true; ps.appendChild(opt); });
  (solo?[]:[52, 60, 64, 100]).forEach(function(p) {
    var opt = document.createElement("option"); opt.value = p;
    opt.innerText = p + " P " + (d.planPremium || "(プレミアム)") + (planLevel < 2 ? " 🔒" : "");
    if (p === currentVal) opt.selected = true;
    if (planLevel < 2 && p !== currentVal) opt.disabled = true;
    ps.appendChild(opt);
  });
  
  if (!allBaseVals.concat([52,60,64,100]).includes(currentVal)) { var opt = document.createElement("option"); opt.value = currentVal; opt.innerText = currentVal + " P"; opt.selected = true; ps.appendChild(opt); }
  var customOpt = document.createElement("option"); customOpt.value = "__custom__"; customOpt.innerText = d.addCustomPage || "+ カスタムページ数を指定..."; ps.appendChild(customOpt);
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); updateUndoRedoButtons(); updateNoAccessGate(); updateReadOnlyBanner(); updateUnsavableBanner(); }

function updateUnsavableBanner() {
  var shouldWarn = !!currentUser && currentUserPlan === 'free' && !PageLayoutSolo.status() && !projectState.existsInCloud && !isProjectReadOnly() && !hasZeroCloudProjects;
  var banner = document.getElementById("unsavableBanner");
  if (shouldWarn) {
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "unsavableBanner";
      banner.style.cssText = "position:sticky; top:0; z-index:900; background:#fee2e2; color:#991b1b; text-align:center; font-size:13px; font-weight:bold; padding:8px 16px;";
      banner.innerText = "⚠️ プランのご契約がないため、このプロジェクトへの変更は保存されません。編集を保存するには、プランのご契約が必要です。";
      var mainEl2 = document.querySelector(".main") || document.body;
      mainEl2.insertBefore(banner, mainEl2.firstChild);
    }
  } else if (banner) {
    banner.remove();
  }
}

function updateReadOnlyBanner() {
  var readOnly = isProjectReadOnly();
  var banner = document.getElementById("readOnlyBanner");
  if (readOnly) {
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "readOnlyBanner";
      banner.style.cssText = "position:sticky; top:0; z-index:900; background:#fef3c7; color:#92400e; text-align:center; font-size:13px; font-weight:bold; padding:8px 16px;";
      banner.innerText = "⚠️ このプロジェクトのオーナーの契約が現在有効ではないため、閲覧のみ可能です（編集はできません）";
      var mainEl = document.querySelector(".main") || document.body;
      mainEl.insertBefore(banner, mainEl.firstChild);
    }
  } else if (banner) {
    banner.remove();
  }

  document.body.classList.toggle("read-only-mode", readOnly);

  var addCardBtn = document.getElementById("addCardBtn");
  if (addCardBtn) addCardBtn.disabled = readOnly;
  var sortBtn = document.getElementById("openSortModalBtn");
  if (sortBtn) sortBtn.disabled = readOnly;
  var inviteLink = document.getElementById("sidebarInviteLink");
  if (inviteLink) inviteLink.style.cssText = (readOnly||PageLayoutSolo.isSolo(projectState)) ? "opacity:.4; pointer-events:none;" : "";
  var ad=document.getElementById("soloAdSlot");if(ad)ad.hidden=!(currentUser&&currentUserPlan==="free"&&PageLayoutSolo.isSolo(projectState)&&PageLayoutSolo.status());
  var quota=document.getElementById("soloSaveStatus");if(quota)quota.hidden=!(currentUser&&PageLayoutSolo.isSolo(projectState));
  var bindingSel = document.getElementById("bindingSelect");
  if (bindingSel) bindingSel.disabled = readOnly;
  var pageSel = document.getElementById("pageSelect");
  if (pageSel) pageSel.disabled = readOnly;

  document.querySelectorAll(".layout-card[draggable]").forEach(function(el) { el.draggable = !readOnly; });
}

function buildDirectCheckoutUrl(baseUrl) {
  if (!currentUser) return baseUrl;
  return baseUrl
    + "?client_reference_id=" + encodeURIComponent(currentUser.id)
    + (currentUser.email ? ("&prefilled_email=" + encodeURIComponent(currentUser.email)) : "");
}

var STRIPE_LINK_STANDARD_MONTHLY = "https://buy.stripe.com/cNibJ3cfVbf8dzz6JD1Fe02";
var STRIPE_LINK_PREMIUM_MONTHLY = "https://buy.stripe.com/eVq7sN0xd82W1QR6JD1Fe05";

function updateNoAccessGate() {
  var gate = document.getElementById("noAccessGate");
  var shouldBlock = !!currentUser && hasZeroCloudProjects && currentUserPlan === 'free' && !PageLayoutSolo.status();
  if (shouldBlock) {
    if (!gate) {
      gate = document.createElement("div");
      gate.id = "noAccessGate";
      gate.style.cssText = "position:fixed; inset:0; background:rgba(20,20,24,.96); z-index:9500; display:flex; align-items:center; justify-content:center; padding:24px;";
      gate.innerHTML =
        '<div style="max-width:440px; text-align:center; color:#fff;">' +
          '<div style="font-size:40px; margin-bottom:16px;">📭</div>' +
          '<h2 style="font-size:18px; margin-bottom:12px;">利用できるプロジェクトがありません</h2>' +
          '<p style="font-size:13px; color:#c9c7c0; line-height:1.7; margin-bottom:20px;">まだ共同編集メンバーとして招待されているプロジェクトがなく、ご自身のプランのご契約もありません。<br>プロジェクトのオーナーに招待を依頼するか、下記からプランをご契約のうえ新しいプロジェクトを作成してください。</p>' +
          '<div style="display:flex; gap:10px; justify-content:center; margin-bottom:14px; flex-wrap:wrap;">' +
            '<button id="noAccessStandardBtn" style="background:#0079bf; color:#fff; border:none; border-radius:6px; padding:10px 18px; font-size:13px; font-weight:bold; cursor:pointer;">スタンダード（14日間無料）</button>' +
            '<button id="noAccessPremiumBtn" style="background:#f39c12; color:#fff; border:none; border-radius:6px; padding:10px 18px; font-size:13px; font-weight:bold; cursor:pointer;">プレミアムを取得</button>' +
          '</div>' +
          '<p style="font-size:12px; margin-bottom:18px;"><a id="noAccessPricingLink" href="#" style="color:#5eb8f5;">年払いプランや詳細はこちら</a></p>' +
          '<button id="noAccessLogoutBtn" style="background:none; border:1px solid rgba(255,255,255,.3); color:#cfcdc4; border-radius:6px; padding:10px 20px; font-size:13px; cursor:pointer;">ログアウト</button>' +
        '</div>';
      document.body.appendChild(gate);
      gate.querySelector("#noAccessStandardBtn").onclick = function() { window.open(buildDirectCheckoutUrl(STRIPE_LINK_STANDARD_MONTHLY), '_blank'); };
      gate.querySelector("#noAccessPremiumBtn").onclick = function() { window.open(buildDirectCheckoutUrl(STRIPE_LINK_PREMIUM_MONTHLY), '_blank'); };
      gate.querySelector("#noAccessPricingLink").onclick = function(e) { e.preventDefault(); window.open(PRICING_PAGE_URL, '_blank'); };
      gate.querySelector("#noAccessLogoutBtn").onclick = function() {
        var client = getSupabaseClient();
        if (client) { client.auth.signOut(); } else { clearLocalProjectStore(); showLoginModal(); }
      };
    }
    gate.style.display = "flex";
  } else if (gate) {
    gate.style.display = "none";
  }
}

function renderExportHeader() {
  var titleEl = document.getElementById("exportHeaderTitle");
  var metaEl = document.getElementById("exportHeaderMeta");
  var membersEl = document.getElementById("exportHeaderMembers");
  if (!titleEl || !metaEl || !membersEl) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  var pTitle = projectState.title || "新規プロジェクト";
  var totalP = projectState.totalPages || 20;
  var bindingText = projectState.binding === "right" ? d.bindingRightShort : d.bindingLeftShort;
  titleEl.innerText = pTitle;
  metaEl.innerText = d.totalPages + " " + totalP + " P | " + d.binding + " " + bindingText;
  var collabs = projectState.collaborators || [{ name: d.youOwner, email: "owner@co.com" }];
  membersEl.innerHTML = "<b>" + d.collaboratorsShort + ":</b> " + collabs.map(function(m) { return getCollaboratorDisplayName(m); }).join(", ");
}

function renderGrid() {
  renderProjectDropdown(); renderPageSelectOptions(); renderCollaborators(); renderExportHeader();
  var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
  if (!grid) return;
  grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";
  
  var titleEl = document.getElementById("projectTitle");
  if (titleEl) {
    titleEl.innerText = projectState.title || "新規プロジェクト";
    titleEl.style.cursor = "pointer";
    titleEl.style.display = "none";
  }
  var editIconEl = document.querySelector(".edit-project-title");
  if (editIconEl && editIconEl !== titleEl) { editIconEl.innerText = "✎"; }

  var logoEl = document.querySelector(".app-logo, .logo");
  if (logoEl) { logoEl.innerHTML = "<b style='font-size:18px;'>PageLayout</b>"; }

  if (projectState.bgImage) {
    document.body.style.backgroundImage = "url('" + projectState.bgImage + "')";
    document.body.style.backgroundColor = "";
    document.body.style.backgroundSize = "cover"; document.body.style.backgroundPosition = "center";
  } else if (projectState.bgColor) {
    document.body.style.backgroundImage = "none";
    document.body.style.backgroundColor = projectState.bgColor;
  } else { 
    document.body.style.backgroundImage = "none"; 
    document.body.style.backgroundColor = "#b0b3b8";
  }

  var isRight = projectState.binding === "right";
  var honbun = projectState.totalPages - 2;
  var d = i18nDict[currentLang] || i18nDict.ja;
  var pairsData = [];
  
  if (isRight) {
    grid.style.direction = "rtl";
    pairsData.push({ labelL: d.frontCover+"(H1)", labelR: d.backCover+"(H4)", pageL: "H1", pageR: "H4", title: d.coverLabel || "表紙・裏表紙" });
    for (var i = 1; i <= honbun; i += 2) { 
      pairsData.push({ labelL: (i + 1) + " P", labelR: i + " P", pageL: String(i + 1), pageR: String(i), title: i + " - " + (i + 1) + " P" }); 
    }
  } else {
    grid.style.direction = "ltr";
    pairsData.push({ labelL: d.backCover+"(H4)", labelR: d.frontCover+"(H1)", pageL: "H4", pageR: "H1", title: d.coverLabel || "表紙・裏表紙" });
    for (var j = 1; j <= honbun; j += 2) { 
      pairsData.push({ labelL: j + " P", labelR: (j + 1) + " P", pageL: String(j), pageR: String(j + 1), title: j + " - " + (j + 1) + " P" }); 
    }
  }

  pairsData.forEach(function(p) { createPairContainer(grid, p.labelL, p.labelR, p.pageL, p.pageR, p.title); });
  adjustSpreadPairHeights();
  equalizeRowHeightsWhenReady();

  if (wg) { 
    setupDropZone(wg, "枠外"); 
    projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); }); 
  }

  if (cg) { 
    setupDropZone(cg, "中止"); 
    projectState.cards.filter(function(c) { return c.page === "中止"; }).forEach(function(c) { cg.appendChild(createCardElement(c)); }); 
  }
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  var container = document.createElement("div"); container.className = "pair-container";
  container.style.direction = "ltr"; 
  var body = document.createElement("div"); body.className = "pair-body";
  body.appendChild(createPageBox(pageValL, labelL, false)); body.appendChild(createPageBox(pageValR, labelR, false));
  container.appendChild(body); targetGrid.appendChild(container);
  if (body.querySelector(".layout-spread")) { container.classList.add("has-spread"); }
}

function adjustSpreadPairHeights() {
  document.querySelectorAll(".pair-container.has-spread").forEach(function(container) {
    var body = container.querySelector(".pair-body");
    var spread = container.querySelector(".layout-spread");
    if (!body || !spread) return;
    body.style.minHeight = "";
    var needed = spread.offsetTop + spread.offsetHeight + 8;
    body.style.minHeight = Math.max(needed, 165) + "px";
  });
}

function equalizeRowHeights() {
  adjustSpreadPairHeights();
  var containers = Array.prototype.slice.call(document.querySelectorAll(".daiwari-grid .pair-container"));
  if (!containers.length) return;
  containers.forEach(function(c) { c.style.height = "auto"; });
  var rows = {};
  containers.forEach(function(c) {
    var top = c.offsetTop;
    if (!rows[top]) rows[top] = [];
    rows[top].push(c);
  });
  Object.keys(rows).forEach(function(top) {
    var group = rows[top];
    var maxH = 0;
    group.forEach(function(c) { if (c.offsetHeight > maxH) maxH = c.offsetHeight; });
    group.forEach(function(c) { c.style.height = maxH + "px"; });
  });
}

function equalizeRowHeightsWhenReady() {
  equalizeRowHeights();
  var imgs = document.querySelectorAll(".daiwari-grid img");
  var pending = 0;
  imgs.forEach(function(img) {
    if (!img.complete) {
      pending++;
      img.addEventListener("load", function() { pending--; if (pending === 0) equalizeRowHeights(); });
      img.addEventListener("error", function() { pending--; if (pending === 0) equalizeRowHeights(); });
    }
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function() { equalizeRowHeights(); });
  }
  setTimeout(equalizeRowHeights, 300);
  setTimeout(equalizeRowHeights, 800);
}

function createPageBox(pageNum, labelText, hasSpread) {
  var box = document.createElement("div"); box.className = "page-box"; box.innerHTML = '<div class="page-label">' + labelText + '</div>';
  setupDropZone(box, pageNum); projectState.cards.filter(function(c) { return c.page === pageNum; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
  return box;
}

function createCardElement(card) {
  var el = document.createElement("div"); el.className = "layout-card"; el.draggable = true; el.id = card.id;
  if (card.layoutType === "spread") {
    el.classList.add("layout-spread");
  }

  var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img" alt="サムネイル">') : "";
  var d = i18nDict[currentLang] || i18nDict.ja;
  var extraStatusesHtml = (Array.isArray(card.extraStatuses) ? card.extraStatuses : []).map(function(s) {
    var c = getStatusColor(s); var ds = d[s] || s;
    return '<span class="card-badge card-badge-status" style="background-color:' + c + '; color:#fff;">' + ds + '</span>';
  }).join("");
  el.innerHTML = imgHtml + '<div class="card-badges-row">' + extraStatusesHtml + '</div><div class="card-title">' + card.title + '</div>';
  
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
      var nc = { id: newCardId, title: file.name.replace(/\.[^/.]+$/, ""), page: pageNum, category: isPdf ? "PDF" : "画像", status: "未設定", layoutType: "normal", assignee: "", printColor: "", paperType: "", fileName: file.name, memo: "", thumbnail: "", files: [], links: [], chats: [] };
      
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
  var lEl = document.getElementById("editLayoutType"); if (lEl) lEl.value = card.layoutType || "normal";
  var pcEl = document.getElementById("editPrintColor"); if (pcEl) pcEl.value = card.printColor || "";
  var ptEl = document.getElementById("editPaperType"); if (ptEl) ptEl.value = card.paperType || "";
  var fnEl = document.getElementById("editFileName"); if (fnEl) fnEl.value = card.fileName || "";
  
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

    mEl.onpaste = function(e) {
      if (e.clipboardData && e.clipboardData.items) {
        var items = Array.from(e.clipboardData.items);
        items.forEach(function(item) {
          if (item.type.indexOf("image") !== -1) {
            var file = item.getAsFile();
            if (file) {
              uploadCompressedImageToSupabase(file, "file_" + Date.now()).then(function(url) {
                tempFilesList.push(url); card.files = tempFilesList;
                renderMemoImagePreviews(); triggerAutoSaveCard();
              });
            }
          }
        });
      }
    };
  }

  setupLinkAddLogic(card); setupModalImageDropZone(card); setupModalPageNavigation(card);

  hideLegacyStatusSelect(); renderExtraStatusChecklist(card); renderChatThread();
  var editM = document.getElementById("editModal"); if (editM) editM.classList.add("active");

  if (isProjectReadOnly() && editM) {
    editM.querySelectorAll("input, textarea, select, button").forEach(function(el) {
      if (el.classList.contains("modal-close") || el.classList.contains("close-btn")) return;
      el.disabled = true;
    });
  }

  document.querySelectorAll("#editModal button").forEach(function(b) {
    if (b.innerText && (b.innerText.includes("保存する") || b.innerText.includes("Save"))) { b.style.display = "none"; }
  });
}

function showLargeImageModal(imageUrl) {
  var viewer = document.getElementById("imageViewerModal");
  if (!viewer) {
    viewer = document.createElement("div"); viewer.id = "imageViewerModal"; viewer.className = "modal-overlay";
    viewer.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:10000; display:flex; align-items:center; justify-content:center; overflow:hidden;";
    viewer.innerHTML =
      '<div id="largeImageViewport" style="position:relative; width:100%; height:100%; display:flex; align-items:center; justify-content:center; overflow:hidden; touch-action:none;">' +
        '<img id="largeImageElement" style="max-width:90%; max-height:85vh; object-fit:contain; border-radius:6px; box-shadow:0 4px 20px rgba(0,0,0,0.5); user-select:none; -webkit-user-drag:none; will-change:transform; transform-origin:center center;">' +
      '</div>' +
      '<div id="imgZoomControls" style="position:fixed; bottom:24px; left:50%; transform:translateX(-50%); display:flex; gap:8px; z-index:10001;">' +
        '<button id="imgZoomOutBtn" style="width:40px;height:40px;border-radius:50%;border:none;background:rgba(255,255,255,.9);font-size:20px;font-weight:bold;cursor:pointer;">－</button>' +
        '<button id="imgZoomResetBtn" style="padding:0 16px;height:40px;border-radius:20px;border:none;background:rgba(255,255,255,.9);font-size:12px;font-weight:bold;cursor:pointer;">100%</button>' +
        '<button id="imgZoomInBtn" style="width:40px;height:40px;border-radius:50%;border:none;background:rgba(255,255,255,.9);font-size:20px;font-weight:bold;cursor:pointer;">＋</button>' +
      '</div>' +
      '<span class="close-btn" style="position:fixed; top:16px; right:20px; color:#fff; font-size:36px; line-height:1; cursor:pointer; background:rgba(0,0,0,0.4); border-radius:50%; width:44px; height:44px; display:flex; align-items:center; justify-content:center; z-index:10001;">&times;</span>';
    document.body.appendChild(viewer);
    setupImageViewerZoom(viewer);
    viewer.addEventListener("click", function(e) {
      if (e.target.id === "largeImageViewport" || e.target.id === "imageViewerModal") {
        viewer.style.display = "none"; viewer.classList.remove("active");
      }
    });
  }
  var imgEl = document.getElementById("largeImageElement");
  imgEl.src = imageUrl;
  resetImageViewerZoom();
  viewer.style.display = "flex"; viewer.classList.add("active");
}

function setupImageViewerZoom(viewer) {
  var img = viewer.querySelector("#largeImageElement");
  var viewport = viewer.querySelector("#largeImageViewport");
  var state = { scale: 1, x: 0, y: 0 };
  viewer._zoomState = state;

  function applyTransform() {
    img.style.transform = "translate(" + state.x + "px," + state.y + "px) scale(" + state.scale + ")";
    img.style.cursor = state.scale > 1 ? "grab" : "zoom-in";
    var resetBtn = document.getElementById("imgZoomResetBtn");
    if (resetBtn) resetBtn.innerText = Math.round(state.scale * 100) + "%";
  }
  viewer._applyImageTransform = applyTransform;

  function clampScale(s) { return Math.min(6, Math.max(1, s)); }

  function zoomBy(factor, centerX, centerY) {
    var rect = viewport.getBoundingClientRect();
    var cx = (centerX != null ? centerX : rect.left + rect.width / 2) - (rect.left + rect.width / 2);
    var cy = (centerY != null ? centerY : rect.top + rect.height / 2) - (rect.top + rect.height / 2);
    var newScale = clampScale(state.scale * factor);
    var ratio = newScale / state.scale;
    state.x = cx - (cx - state.x) * ratio;
    state.y = cy - (cy - state.y) * ratio;
    state.scale = newScale;
    if (state.scale === 1) { state.x = 0; state.y = 0; }
    applyTransform();
  }
  viewer._zoomBy = zoomBy;

  viewport.addEventListener("wheel", function(e) {
    e.preventDefault();
    var factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    zoomBy(factor, e.clientX, e.clientY);
  }, { passive: false });

  img.addEventListener("dblclick", function(e) {
    e.stopPropagation();
    if (state.scale > 1) { state.scale = 1; state.x = 0; state.y = 0; applyTransform(); }
    else { zoomBy(2.4, e.clientX, e.clientY); }
  });

  var isDragging = false, dragStartX = 0, dragStartY = 0, originX = 0, originY = 0;
  img.addEventListener("mousedown", function(e) {
    if (state.scale <= 1) return;
    e.preventDefault(); isDragging = true; img.style.cursor = "grabbing";
    dragStartX = e.clientX; dragStartY = e.clientY; originX = state.x; originY = state.y;
  });
  window.addEventListener("mousemove", function(e) {
    if (!isDragging) return;
    state.x = originX + (e.clientX - dragStartX);
    state.y = originY + (e.clientY - dragStartY);
    applyTransform();
  });
  window.addEventListener("mouseup", function() { isDragging = false; applyTransform(); });

  var touchState = { mode: null, startDist: 0, startScale: 1, startX: 0, startY: 0, originX: 0, originY: 0 };
  function touchDist(t0, t1) { return Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY); }
  viewport.addEventListener("touchstart", function(e) {
    if (e.touches.length === 2) {
      touchState.mode = "pinch";
      touchState.startDist = touchDist(e.touches[0], e.touches[1]);
      touchState.startScale = state.scale;
    } else if (e.touches.length === 1 && state.scale > 1) {
      touchState.mode = "pan";
      touchState.startX = e.touches[0].clientX; touchState.startY = e.touches[0].clientY;
      touchState.originX = state.x; touchState.originY = state.y;
    }
  }, { passive: true });
  viewport.addEventListener("touchmove", function(e) {
    if (touchState.mode === "pinch" && e.touches.length === 2) {
      e.preventDefault();
      var dist = touchDist(e.touches[0], e.touches[1]);
      var midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      var midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      var targetScale = clampScale(touchState.startScale * (dist / touchState.startDist));
      var relativeFactor = targetScale / state.scale;
      zoomBy(relativeFactor, midX, midY);
    } else if (touchState.mode === "pan" && e.touches.length === 1) {
      e.preventDefault();
      state.x = touchState.originX + (e.touches[0].clientX - touchState.startX);
      state.y = touchState.originY + (e.touches[0].clientY - touchState.startY);
      applyTransform();
    }
  }, { passive: false });
  viewport.addEventListener("touchend", function() { touchState.mode = null; });

  var zoomInBtn = viewer.querySelector("#imgZoomInBtn");
  var zoomOutBtn = viewer.querySelector("#imgZoomOutBtn");
  var zoomResetBtn = viewer.querySelector("#imgZoomResetBtn");
  if (zoomInBtn) zoomInBtn.onclick = function(e) { e.stopPropagation(); zoomBy(1.4); };
  if (zoomOutBtn) zoomOutBtn.onclick = function(e) { e.stopPropagation(); zoomBy(1 / 1.4); };
  if (zoomResetBtn) zoomResetBtn.onclick = function(e) { e.stopPropagation(); state.scale = 1; state.x = 0; state.y = 0; applyTransform(); };
}

function resetImageViewerZoom() {
  var viewer = document.getElementById("imageViewerModal");
  if (!viewer || !viewer._zoomState) return;
  viewer._zoomState.scale = 1; viewer._zoomState.x = 0; viewer._zoomState.y = 0;
  if (viewer._applyImageTransform) viewer._applyImageTransform();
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
  var pcEl = document.getElementById("editPrintColor"); if (pcEl) targetCard.printColor = pcEl.value || "";
  var ptEl = document.getElementById("editPaperType"); if (ptEl) targetCard.paperType = ptEl.value.trim() || "";
  var fnEl = document.getElementById("editFileName"); if (fnEl) targetCard.fileName = fnEl.value.trim() || "";
  var lEl = document.getElementById("editLayoutType"); if (lEl) targetCard.layoutType = lEl.value || "normal";
  var aEl = document.getElementById("editAssignee"); if (aEl) targetCard.assignee = aEl.value.trim() || "";
  var mEl = document.getElementById("editMemo"); if (mEl) targetCard.memo = mEl.value.trim();
  targetCard.chats = tempChatsList; targetCard.links = tempLinksList; targetCard.files = tempFilesList;
}

function closeModal() { var editM = document.getElementById("editModal"); if (editM) editM.classList.remove("active"); currentEditingCard = null; }
function deleteModalCard() {
  if (!currentEditingCard) return;
  var d = i18nDict[currentLang] || i18nDict.ja;
  if (confirm(d.confirmDeleteCard || "このカードを削除しますか？")) { deleteCardFromCloud(currentEditingCard.id); projectState.cards = projectState.cards.filter(function(c) { return c.id !== currentEditingCard.id; }); if(PageLayoutSolo.isSolo(projectState))syncProjectToCloud(); closeModal(); saveAndRender(); }
}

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
}

function hideLegacyStatusSelect() {
  var s = document.getElementById("editStatus");
  if (!s) return;
  var group = s.closest(".form-group") || s.parentElement;
  if (group) group.style.display = "none";
  var wrapper = document.getElementById("editStatusWrapper");
  if (wrapper) wrapper.style.display = "none";
  var palette = document.getElementById("miniColorPalette");
  if (palette) palette.style.display = "none";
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
  s.style.flex = "1";
  /* 右側にペンマークを配置するため select をラップする */
  var wrapper = document.getElementById("editStatusWrapper");
  if (!wrapper) {
    wrapper = document.createElement("div");
    wrapper.id = "editStatusWrapper";
    wrapper.style.cssText = "display:flex; align-items:center; gap:6px;";
    s.parentNode.insertBefore(wrapper, s);
    wrapper.appendChild(s);
  }
  var editPencil = document.getElementById("editStatusPencilBtn");
  if (!editPencil) {
    editPencil = document.createElement("button");
    editPencil.type = "button";
    editPencil.id = "editStatusPencilBtn";
    editPencil.innerText = "✎";
    editPencil.title = "色・名前を編集";
    editPencil.style.cssText = "background:#f4f5f7; border:1px solid #cbd5e0; border-radius:4px; cursor:pointer; font-size:12px; padding:6px 8px; flex-shrink:0;";
    wrapper.appendChild(editPencil);
  }
  editPencil.style.display = (selVal === "未設定") ? "none" : "inline-block";
  editPencil.onclick = function(e) { e.preventDefault(); showStatusEditorModal(selVal); };
  /* クイックカラーパレット：1列(横一列)に収める */
  var existingPalette = document.getElementById("miniColorPalette");
  if (existingPalette) existingPalette.remove();
  var palette = document.createElement("div");
  palette.id = "miniColorPalette";
  palette.style.cssText = "display:flex; flex-wrap:nowrap; gap:4px; margin-top:8px; overflow-x:auto;";
  var colors = ["#2ecc71", "#f1c40f", "#f39c12", "#ff6b81", "#a29bfe", "#54a0ff", "#48dbfb", "#8dc63f", "#e056fd", "#7f8c8d"];
  colors.forEach(function(c) {
    var dot = document.createElement("div");
    dot.style.cssText = "flex-shrink:0; width:22px; height:20px; border-radius:4px; cursor:pointer; display:flex; align-items:center; justify-content:center; color:white; font-size:11px; font-weight:bold; background-color:" + c + "; transition:transform 0.1s;";
    if (c === currentColor && selVal !== "未設定") {
      dot.innerHTML = "✓";
      dot.style.boxShadow = "0 0 0 2px #fff, 0 0 0 2px " + c;
    }
    dot.onclick = function(e) {
      e.stopPropagation();
      if (selVal === "未設定") return;
      var stList = getStatusList().map(function(x) { return typeof x === 'string' ? {name: x, color: "#718096"} : Object.assign({}, x); });
      var st = stList.find(function(x) { return x.name === selVal; });
      if (st) { st.color = c; }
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
  wrapper.parentNode.appendChild(palette);
}

function renderExtraStatusChecklist(card) {
  var editSt = document.getElementById("editStatus");
  if (!editSt || !editSt.parentElement) return;
  var wrapper = document.getElementById("editStatusWrapper") || editSt.parentElement;
  var container = document.getElementById("extraStatusContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "extraStatusContainer";
    container.style.cssText = "position:relative; display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin-top:8px;";
    wrapper.parentElement.insertBefore(container, wrapper.nextSibling);
  }
  var list = getStatusList();
  var d = i18nDict[currentLang] || i18nDict.ja;
  var extra = Array.isArray(card.extraStatuses) ? card.extraStatuses : [];
  var wasOpen = document.getElementById("extraStatusPopover") ? document.getElementById("extraStatusPopover").style.display === "block" : false;
  container.innerHTML = "";
  extra.forEach(function(name) {
    var color = getStatusColor(name);
    var chip = document.createElement("span");
    chip.style.cssText = "display:inline-flex; align-items:center; gap:4px; background:" + color + "; color:#fff; border-radius:5px; padding:3px 6px 3px 10px; font-size:11px; font-weight:bold;";
    chip.innerHTML = (d[name] || name) + ' <span style="cursor:pointer; opacity:0.85;">&times;</span>';
    chip.querySelector("span").addEventListener("click", function(e) {
      e.stopPropagation();
      if (!currentEditingCard) return;
      currentEditingCard.extraStatuses = (currentEditingCard.extraStatuses || []).filter(function(n) { return n !== name; });
      triggerAutoSaveCard(); saveAndRender();
      renderExtraStatusChecklist(currentEditingCard);
    });
    container.appendChild(chip);
  });
  var addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.innerText = "+ ラベル追加 ▾";
  addBtn.style.cssText = "background:#f4f5f7; border:1px solid #cbd5e0; border-radius:5px; padding:4px 10px; font-size:11px; font-weight:bold; color:#4a5568; cursor:pointer;";
  container.appendChild(addBtn);
  var popover = document.createElement("div");
  popover.id = "extraStatusPopover";
  popover.style.cssText = "display:" + (wasOpen ? "block" : "none") + "; position:absolute; top:100%; left:0; margin-top:4px; background:#fff; border:1px solid #cbd5e0; border-radius:8px; box-shadow:0 6px 16px rgba(0,0,0,0.18); padding:8px; z-index:2000; min-width:220px; max-height:260px; overflow-y:auto;";
  list.forEach(function(stObj) {
    var name = typeof stObj === 'object' ? stObj.name : stObj;
    var color = getStatusColor(name);
    var checked = extra.indexOf(name) !== -1;
    var row = document.createElement("div");
    row.style.cssText = "display:flex; align-items:center; gap:6px; padding:4px 2px;";
    var label = document.createElement("label");
    label.style.cssText = "flex:1; display:flex; align-items:center; gap:6px; cursor:pointer; font-size:12px;";
    label.innerHTML = '<input type="checkbox" style="margin:0;"' + (checked ? " checked" : "") + '><span style="flex:1; background:' + color + '; color:#fff; border-radius:4px; padding:3px 8px; font-weight:bold;">' + (d[name] || name) + '</span>';
    label.querySelector("input").addEventListener("change", function(e) {
      if (!currentEditingCard) return;
      var cur = Array.isArray(currentEditingCard.extraStatuses) ? currentEditingCard.extraStatuses.slice() : [];
      if (e.target.checked) { if (cur.indexOf(name) === -1) cur.push(name); }
      else { cur = cur.filter(function(n) { return n !== name; }); }
      currentEditingCard.extraStatuses = cur;
      triggerAutoSaveCard(); saveAndRender();
      renderExtraStatusChecklist(currentEditingCard);
      var pop = document.getElementById("extraStatusPopover");
      if (pop) pop.style.display = "block";
    });
    var editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.innerText = "✎";
    editBtn.title = "色を変更";
    editBtn.style.cssText = "background:#f4f5f7; border:1px solid #cbd5e0; color:#4a5568; cursor:pointer; font-size:11px; border-radius:50%; width:20px; height:20px; line-height:1; padding:0; flex-shrink:0;";
    editBtn.addEventListener("click", function(e) {
      e.preventDefault(); e.stopPropagation();
      showStatusEditorModal(name);
    });
    row.appendChild(label);
    row.appendChild(editBtn);
    popover.appendChild(row);
  });
  var createNewBtn = document.createElement("button");
  createNewBtn.type = "button";
  createNewBtn.innerText = "+ 新規ラベルを作成";
  createNewBtn.style.cssText = "width:100%; margin-top:6px; padding:6px; background:#f4f5f7; border:1px dashed #cbd5e0; border-radius:6px; font-size:12px; font-weight:bold; color:#4a5568; cursor:pointer;";
  createNewBtn.addEventListener("click", function(e) {
    e.preventDefault(); e.stopPropagation();
    popover.style.display = "none";
    showStatusEditorModal(null);
  });
  popover.appendChild(createNewBtn);
  container.appendChild(popover);
  addBtn.addEventListener("click", function(e) {
    e.stopPropagation();
    popover.style.display = (popover.style.display === "none") ? "block" : "none";
  });
  if (!window._extraStatusPopoverListenerAdded) {
    window._extraStatusPopoverListenerAdded = true;
    document.addEventListener("click", function(e) {
      var pop = document.getElementById("extraStatusPopover");
      var cont = document.getElementById("extraStatusContainer");
      if (pop && cont && !cont.contains(e.target)) { pop.style.display = "none"; }
    });
  }
}

function showStatusEditorModal(existingName) {
  var isEdit = !!existingName;
  var existingObj = isEdit ? getStatusList().find(function(s) { return (typeof s === 'object' ? s.name : s) === existingName; }) : null;
  var initialColor = (existingObj && typeof existingObj === 'object' && existingObj.color) ? existingObj.color : "#0079bf";
  var initialName = isEdit ? existingName : "";
  var overlay = document.createElement("div");
  overlay.className = "modal-backdrop active";
  overlay.id = "statusEditorModal";
  var palette = ["#61bd4f","#4bce97","#00c2e0","#0079bf","#026aa7","#f2d600","#ff9f1a","#eb5a46","#c9372c","#c377e0","#8b46ff","#344563","#94c2e8","#79e2f2","#ffea80","#ffc98a","#ff9898","#e6a0e0","#a4d65e","#7a869a"];
  var selectedColor = initialColor;
  overlay.innerHTML =
    '<div class="modal-content modal-small" style="width:360px;">' +
      '<div class="modal-header">' +
        '<h3>🏷️ ' + (isEdit ? "ラベルを編集" : "ラベルを作成") + '</h3>' +
        '<button class="modal-close" id="statusEditorCloseBtn">&times;</button>' +
      '</div>' +
      '<div class="modal-body-padding">' +
        '<div class="status-preview-bar" id="statusPreviewBar" style="background:' + selectedColor + ';"></div>' +
        '<div class="form-group">' +
          '<label>タイトル</label>' +
          '<input type="text" id="statusNameInput" value="' + initialName.replace(/"/g,"&quot;") + '" placeholder="ステータス名を入力">' +
        '</div>' +
        '<div class="form-group">' +
          '<label>色を選択</label>' +
          '<div id="statusColorGrid" class="status-color-grid"></div>' +
        '</div>' +
      '</div>' +
      '<div class="modal-footer">' +
        (isEdit ? '<button class="danger-text" id="statusDeleteBtn">🗑 削除</button>' : '<span></span>') +
        '<button class="btn-primary" id="statusSaveBtn">' + (isEdit ? "保存" : "作成") + '</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(overlay);
  var grid = overlay.querySelector("#statusColorGrid");
  palette.forEach(function(c) {
    var sw = document.createElement("div");
    sw.className = "status-color-swatch";
    sw.style.backgroundColor = c;
    if (c === selectedColor) sw.classList.add("selected");
    sw.onclick = function() {
      selectedColor = c;
      grid.querySelectorAll(".status-color-swatch").forEach(function(s) { s.classList.remove("selected"); });
      sw.classList.add("selected");
      overlay.querySelector("#statusPreviewBar").style.background = c;
    };
    grid.appendChild(sw);
  });
  function closeAndReset() {
    overlay.remove();
    populateStatusOptions(currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定");
    if (currentEditingCard) renderExtraStatusChecklist(currentEditingCard);
  }
  overlay.querySelector("#statusEditorCloseBtn").onclick = closeAndReset;
  overlay.addEventListener("click", function(e) { if (e.target === overlay) closeAndReset(); });
  var deleteBtn = overlay.querySelector("#statusDeleteBtn");
  if (deleteBtn) {
    deleteBtn.onclick = function() {
      if (!confirm("このステータスを削除しますか？")) return;
      var list = getStatusList().filter(function(x) { return (typeof x === 'object' ? x.name : x) !== existingName; });
      projectState.customStatuses = list;
      syncProjectToCloud();
      overlay.remove();
      populateStatusOptions(currentEditingCard ? (currentEditingCard.status || "未設定") : "未設定");
      if (currentEditingCard) renderExtraStatusChecklist(currentEditingCard);
      saveAndRender();
    };
  }
  overlay.querySelector("#statusSaveBtn").onclick = function() {
    var nameInput = overlay.querySelector("#statusNameInput");
    var name = nameInput.value.trim();
    if (!name) { nameInput.focus(); return; }
    var list = getStatusList().map(function(x) { return typeof x === 'string' ? { name: x, color: "#718096" } : Object.assign({}, x); });
    if (isEdit) {
      var target = list.find(function(x) { return x.name === existingName; });
      if (target) { target.name = name; target.color = selectedColor; }
      if (currentEditingCard && currentEditingCard.status === existingName) currentEditingCard.status = name;
      if (currentEditingCard && Array.isArray(currentEditingCard.extraStatuses)) {
        currentEditingCard.extraStatuses = currentEditingCard.extraStatuses.map(function(n) { return n === existingName ? name : n; });
      }
    } else {
      list.push({ name: name, color: selectedColor });
      if (currentEditingCard) currentEditingCard.status = name;
    }
    projectState.customStatuses = list;
    syncProjectToCloud();
    overlay.remove();
    populateStatusOptions(currentEditingCard ? currentEditingCard.status : name);
    if (currentEditingCard) { triggerAutoSaveCard(); renderExtraStatusChecklist(currentEditingCard); }
    saveAndRender();
  };
}