
/* Copyright (c) 2026 PageLayout. All rights reserved. */
if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = '[link removed]';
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
        statusUnset: "未設定",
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
        stackOpt: "Stack together"
    }
};

var currentLang = "ja";

var defaultCustomStatuses = [
    { name: "未設定", color: "#a0aec0" },
    { name: "企画・台割", color: "#718096" },
    { name: "原稿待ち", color: "#e67e22" },
    { name: "ラフ・絵コンテ", color: "#f1c40f" },
    { name: "執筆・デザイン中", color: "#3498db" },
    { name: "初校", color: "#e74c3c" },
    { name: "再校", color: "#9b59b6" },
    { name: "三校", color: "#8e44ad" },
    { name: "色校正", color: "#16a085" },
    { name: "裏朱確認", color: "#d35400" },
    { name: "責了", color: "#2ecc71" },
    { name: "校了", color: "#27ae60" },
    { name: "下版・入稿済", color: "#2c3e50" }
];

var allProjectsStore = {
    currentProjectId: "proj_default",
    projects: [{
        id: "proj_default", title: "新冊子企画", totalPages: 20, binding: "right", bgImage: "", bgColor: "",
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
    initAuthEvents();
    initModalBackdropEvents();
    setupBgModalEvents();
    updateUndoRedoButtons(); 

    var client = getSupabaseClient();
    if (client) {
        // ▼▼▼ 修正: onAuthStateChange は初回読み込み時にも自動発火するため、
        // getSession() と両方でクラウド初期化(subscribeToCloudChanges等)を呼ぶと
        // ほぼ同時に2回実行されてしまい、1回目のWebSocket接続が
        // 確立前に removeAllChannels() で切断される原因になっていた。
        // フラグで一度だけ初期化するように修正。
        var _cloudInitStarted = false;
        var runCloudInitOnce = function(session) {
            if (_cloudInitStarted) return;
            _cloudInitStarted = true;
            currentUser = session.user; hideLoginModal();
            fetchProjectAndCardsFromCloud().then(function() { subscribeToCloudChanges(); saveAndRender(); checkUrlAndOpenCard(); });
        };

        client.auth.onAuthStateChange(function(event, session) {
            if (session && session.user) {
                runCloudInitOnce(session);
            } else if (event === 'SIGNED_OUT' || (!session && !window.location.hash.includes('access_token'))) {
                _cloudInitStarted = false;
                showLoginModal(); saveAndRender();
            }
        });
        client.auth.getSession().then(function(res) {
            if (res.data && res.data.session) {
                runCloudInitOnce(res.data.session);
            } else if (!window.location.hash.includes('access_token') && !_cloudInitStarted) {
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

        if (e.target.classList.contains("modal-backdrop") || e.target.classList.contains("modal-overlay") || e.target.id === "inviteModal" || e.target.id === "sortModal" || e.target.id === "editModal" || e.target.id === "imageViewerModal" || e.target.id === "conflictModal" || e.target.id === "bgModal") {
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

function fetchProjectAndCardsFromCloud() {
    var client = getSupabaseClient();
    if (!client || !currentUser) return Promise.resolve();
    // ▼▼▼ 修正: 以前は limit(1) で「どれか1件」のプロジェクトしか取得しておらず、
    // 複数プロジェクトがある場合に端末ごとに違うプロジェクトが表示される原因になっていた。
    // 全プロジェクトを取得し、一覧ごと同期するように修正。
    return client.from('projects').select('*').order('updated_at', { ascending: false }).then(function(pRes) {
        if (pRes.data && pRes.data.length > 0) {
            var preferredId = allProjectsStore.currentProjectId;
            var cloudProjects = pRes.data.map(function(p) {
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
                    cards: existing.cards || []
                };
            });
            allProjectsStore.projects = cloudProjects;
            // 直前まで開いていたプロジェクトIDがクラウド上にも存在すればそれを維持、
            // なければ「最も最近更新されたプロジェクト」(先頭)を全端末共通で採用する。
            var stillExists = cloudProjects.find(function(p) { return p.id === preferredId; });
            allProjectsStore.currentProjectId = stillExists ? preferredId : cloudProjects[0].id;
            projectState = allProjectsStore.projects.find(function(p) { return p.id === allProjectsStore.currentProjectId; }) || allProjectsStore.projects[0];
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
                        files: Array.isArray(parsedFiles) ? parsedFiles : [],
                        links: Array.isArray(parsedLinks) ? parsedLinks : [],
                        chats: Array.isArray(parsedChats) ? parsedChats : []
                    };
                });
            } else {
                projectState.cards = [];
            }
        });
    }).catch(function(err){ console.error("[Cloud Fetch Error]", err); });
}

function subscribeToCloudChanges() {
    var client = getSupabaseClient(); if (!client) return;
    client.removeAllChannels();
    
    client.channel('realtime_cards_' + projectState.id)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: 'project_id=eq.' + projectState.id }, function() { 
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
    }).subscribe(function(status, err) {
        // ▼▼▼ デバッグ用: Realtime購読の状態/エラーを可視化 ▼▼▼
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
            console.error("[Realtime cards channel] status:", status, "error:", err);
        } else {
            console.log("[Realtime cards channel] status:", status);
        }
    });

    client.channel('realtime_projects_' + projectState.id)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'projects', filter: 'id=eq.' + projectState.id }, function() {
        fetchProjectAndCardsFromCloud().then(function() {
            saveAndRender();
        });
    }).subscribe(function(status, err) {
        // ▼▼▼ デバッグ用: Realtime購読の状態/エラーを可視化 ▼▼▼
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
            console.error("[Realtime projects channel] status:", status, "error:", err);
        } else {
            console.log("[Realtime projects channel] status:", status);
        }
    });
}

function syncAllCardsToCloudWithDetails() {
    var client = getSupabaseClient(); if (!client) return Promise.resolve({ success: false });
    var uId = currentUser ? currentUser.id : "43845eac-f74e-a47b-a56c-e2c6547a8b37";

    var collabsData = Array.isArray(projectState.collaborators) ? projectState.collaborators : [{ name: "あなた (作成者)", email: "owner@co.com" }];
    var statusesData = Array.isArray(projectState.customStatuses) && projectState.customStatuses.length > 3 ? projectState.customStatuses : defaultCustomStatuses;

    return client.from('projects').upsert({ 
        id: projectState.id, user_id: uId, title: projectState.title, total_pages: projectState.totalPages, 
        binding: projectState.binding, bg_image: projectState.bgImage, bg_color: projectState.bgColor || "",
        collaborators: collabsData,
        custom_statuses: statusesData
    }).then(function(pRes) {
        if (pRes.error) {
            // ▼▼▼ デバッグ用: 実際のSupabaseエラー内容を「エラー」フィルタでも見えるように出力 ▼▼▼
            console.error("[Project Sync Error] message:", pRes.error.message,
                "| details:", pRes.error.details,
                "| hint:", pRes.error.hint,
                "| code:", pRes.error.code);
        }
        if (!projectState.cards || projectState.cards.length === 0) return { success: true };

        var cardRecords = projectState.cards.map(function(c) { 
            return { 
                id: c.id, 
                project_id: projectState.id, 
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
                chats: Array.isArray(c.chats) ? c.chats : []
            }; 
        });
        return client.from('cards').upsert(cardRecords).then(function(cRes) {
            if (cRes.error) {
                // ▼▼▼ デバッグ用: 実際のSupabaseエラー内容を「エラー」フィルタでも見えるように出力 ▼▼▼
                console.error("[Cards Sync Error] message:", cRes.error.message,
                    "| details:", cRes.error.details,
                    "| hint:", cRes.error.hint,
                    "| code:", cRes.error.code,
                    "| sent_records:", cardRecords);
            }
            return { success: true }; 
        }).catch(function(err){ console.error("[Cards Sync Exception]", err); });
    }).catch(function(err){ console.error("[Projects Sync Exception]", err); });
}

function syncProjectToCloud() { syncAllCardsToCloudWithDetails(); }
function syncCardToCloud(c) { syncAllCardsToCloudWithDetails(); }
function deleteCardFromCloud(id) { 
    var client = getSupabaseClient(); 
    if (client) client.from('cards').delete().eq('id', id).then(function() {
        syncAllCardsToCloudWithDetails();
    }).catch(function(){}); 
}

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
            if(st) { st.color = c; } else { stList.push({ name: selVal, color: c }); }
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
    redoStack.push(JSON.stringify(projectState)); 
    projectState = JSON.parse(undoStack.pop());
    updateUndoRedoButtons(); 
    syncProjectToCloud(); 
    saveAndRender();
}
function performRedo() {
    if (redoStack.length === 0) return;
    undoStack.push(JSON.stringify(redoStack.pop()));
    projectState = JSON.parse(redoStack.pop());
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
function exportToJpg() {
    var grid = document.getElementById("exportArea") || document.body;
    if (window.html2canvas) {
        html2canvas(grid, { scale: 2, useCORS: true }).then(function(canvas) {
            var link = document.createElement('a');
            link.download = (projectState.title || 'PageLayout') + '.jpg';
            link.href = canvas.toDataURL('image/jpeg', 0.95);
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
    var items = [];

    if (menuType === "export") {
        items = [
            { label: "📄 " + d.exportPdf, action: exportToPdf },
            { label: "🖼️ " + d.exportJpg, action: exportToJpg },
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
    if (allProjectsStore.projects.length <= 1) {
        return alert("最後の1つのプロジェクトは削除できません。");
    }
    if (confirm("プロジェクト「" + (projectState.title || "無題") + "」を本当に削除しますか？")) {
        pushUndo();
        var pId = projectState.id;
        allProjectsStore.projects = allProjectsStore.projects.filter(function(p) { return p.id !== pId; });
        allProjectsStore.currentProjectId = allProjectsStore.projects[0].id;
        projectState = allProjectsStore.projects[0];
        var client = getSupabaseClient();
        if (client) client.from('projects').delete().eq('id', pId).catch(function(){});
        saveAndRender();
    }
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
    var projSelectEl = document.querySelector('#projectSelect option:checked');
    var currentProjectName = (projSelectEl ? projSelectEl.text : null) || projectState.title || '新冊子企画';
    var im = document.getElementById("inviteModal");
    if (im) { im.style.display = "none"; im.classList.remove("active"); }

    invokeSendEmailFunction({
        to_email: email, type: 'invite', project_name: currentProjectName, html: message ? ("<p>" + message + "</p>") : undefined
    }).then(function(res) {
        if (res && res.error) {
            alert('招待メール送信エラー: ' + (res.error.message || res.error));
        } else {
            alert('招待メールを送信しました！');
            pushUndo();
            if (!projectState.collaborators) projectState.collaborators = [];
            var existingIndex = projectState.collaborators.findIndex(function(c) { return c.email === email; });
            if (existingIndex === -1) {
                projectState.collaborators.push({ email: email, name: email.split('@')[0] });
                syncProjectToCloud(); saveAndRender();
            }
        }
    });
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
        var nameSpan = document.createElement("span");
        nameSpan.innerText = "👤 " + (member.name || member.email);
        nameSpan.onclick = function() {
            var newName = prompt("メンバーの名前を変更:", member.name || member.email);
            if (newName && newName.trim() !== "") {
                pushUndo(); member.name = newName.trim(); syncProjectToCloud(); saveAndRender();
            }
        };
        var removeBtn = document.createElement("button");
        removeBtn.className = "remove-member-btn"; removeBtn.innerText = "×";
        removeBtn.onclick = function(e) {
            e.stopPropagation();
            if (confirm("「" + (member.name || member.email) + "」を共同編集メンバーから削除しますか？")) {
                pushUndo(); projectState.collaborators.splice(index, 1); syncProjectToCloud(); saveAndRender();
            }
        };
        tag.appendChild(nameSpan); tag.appendChild(removeBtn); memberListContainer.appendChild(tag);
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
            var filtered = members.filter(function(m) { return (m.name || m.email || "").toLowerCase().includes(query); });

            if (filtered.length > 0) {
                suggestBox.innerHTML = "";
                filtered.forEach(function(m) {
                    var name = m.name || m.email;
                    var item = document.createElement("div");
                    item.className = "mention-item"; item.innerText = "👤 " + name;
                    item.onclick = function() {
                        chatInput.value = val.slice(0, atIndex) + "@" + name + " " + val.slice(cursorStart);
                        suggestBox.style.display = "none"; chatInput.focus();
                    };
                    suggestBox.appendChild(item);
                });
                suggestBox.style.display = "block"; return;
            }
        }
        suggestBox.style.display = "none";
    });
    document.addEventListener("click", function(e) { if (!suggestBox.contains(e.target) && e.target !== chatInput) suggestBox.style.display = "none"; });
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
                    var newProj = { id: "proj_" + Date.now(), title: pTitle.trim(), totalPages: 20, binding: "right", bgImage: "", bgColor: "", collaborators: [{ email: "owner@co.com", name: "あなた (作成者)" }], customStatuses: defaultCustomStatuses.slice(), cards: [] };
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
        if(bindSel.options && bindSel.options.length >= 2) { bindSel.options[0].text = d.rightBinding; bindSel.options[1].text = d.leftBinding; }
        bindSel.addEventListener("change", function(e) { pushUndo(); projectState.binding = e.target.value; syncProjectToCloud(); saveAndRender(); });
    }

    var pageSel = document.getElementById("pageSelect");
    if (pageSel) pageSel.addEventListener("change", function(e) {
        if (e.target.value === "__custom__") {
            var val = parseInt(prompt("総ページ数を入力してください", projectState.totalPages), 10);
            if (!isNaN(val) && val > 0) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); }
        } else {
            var val = parseInt(e.target.value, 10);
            if (!isNaN(val)) { pushUndo(); projectState.totalPages = val; syncProjectToCloud(); saveAndRender(); }
        }
    });

    var editProjBtn = document.getElementById("editProjectMenuBtn");
    if (editProjBtn) { editProjBtn.onclick = function(e) { e.preventDefault(); e.stopPropagation(); toggleDropdownPopover(editProjBtn, "projectEdit"); }; }

    var menuExportBtn = document.getElementById("menuExportBtn");
    if (menuExportBtn) { menuExportBtn.onclick = function(e) { e.preventDefault(); e.stopPropagation(); toggleDropdownPopover(menuExportBtn, "export"); }; }

    var menuToolsBtn = document.getElementById("menuToolsBtn");
    if (menuToolsBtn) { menuToolsBtn.onclick = function(e) { e.preventDefault(); e.stopPropagation(); toggleDropdownPopover(menuToolsBtn, "tools"); }; }

    var bgFileInput = document.getElementById("bgFileInput");
    if (bgFileInput) {
        bgFileInput.addEventListener("change", function(evt) {
            if (evt.target.files && evt.target.files.length > 0) {
                uploadCompressedImageToSupabase(evt.target.files[0], "bg_" + Date.now()).then(function(url) {
                    projectState.bgImage = url; projectState.bgColor = ""; syncProjectToCloud(); saveAndRender();
                });
            }
        });
    }

    document.addEventListener("click", function(e) {
        var target = e.target; var elem = target.closest("button, .btn, div, span, a");
        var txt = elem ? (elem.innerText || "").trim() : "";
        if (target.id === "projectTitle" || target.classList.contains("edit-project-title")) { renameCurrentProject(); return; }
        if (txt.includes("順序変更") || elem.id === "openSortModalBtn") { e.preventDefault(); createAndShowSortModal(); return; }
        if (!target.closest("#activeDropdownPopover")) { var pop = document.getElementById("activeDropdownPopover"); if(pop) pop.remove(); }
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
                    list.push({ name: newName.trim(), color: "#3498db" }); projectState.customStatuses = list; 
                    syncProjectToCloud(); populateStatusOptions(newName.trim());
                    if(currentEditingCard) { currentEditingCard.status = newName.trim(); triggerAutoSaveCard(); }
                }
            } else { triggerAutoSaveCard(); populateStatusOptions(e.target.value); }
        });
    }

    var editLayout = document.getElementById("editLayoutType");
    if (editLayout) {
        editLayout.addEventListener("change", function(e) {
            if (currentEditingCard) {
                currentEditingCard.layoutType = e.target.value;
                if (e.target.value === "spread") {
                    var curP = parseInt(currentEditingCard.page, 10);
                    if (!isNaN(curP)) {
                        var partnerP = (curP % 2 === 1) ? (curP + 1) : (curP - 1);
                        var partnerC = projectState.cards.find(function(c) { return String(c.page) === String(partnerP) && c.id !== currentEditingCard.id; });
                        if (partnerC) executeConflictResolution("shift", [partnerC.id], String(partnerP + 1));
                    }
                }
                triggerAutoSaveCard();
            }
        });
    }

    ["editTitle", "editCategory", "editAssignee", "editMemo"].forEach(function(id) {
        var el = document.getElementById(id);
        if (el) { el.addEventListener("input", triggerAutoSaveCard); el.addEventListener("change", triggerAutoSaveCard); }
    });

    setupChatMentionSuggest();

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
        });
    }

    var mClose = document.getElementById("modalCloseBtn");
    if (mClose) mClose.addEventListener("click", closeModal);
    var delBtn = document.getElementById("deleteCardBtn");
    if (delBtn) delBtn.addEventListener("click", deleteModalCard);
}

function getAllProjectPageSlots() {
    var pages = ["H1"];
    var honbun = projectState.totalPages - 2;
    for (var i = 1; i <= honbun; i++) pages.push(String(i));
    pages.push("H4");
    return pages;
}

function createAndShowSortModal() {
    var sm = document.getElementById("sortModal"); var d = i18nDict[currentLang] || i18nDict.ja;
    if (!sm) { sm = document.createElement("div"); sm.id = "sortModal"; sm.className = "modal-overlay"; document.body.appendChild(sm); }
    sm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;display:flex;align-items:center;justify-content:center;";
    sm.innerHTML = '<div style="background:#fff;padding:24px;border-radius:8px;width:420px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 10px 25px rgba(0,0,0,0.2);"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><h3 style="margin:0;font-size:16px;">' + d.sortModalTitle + '</h3><button class="close-btn" style="border:none;background:none;font-size:24px;cursor:pointer;">&times;</button></div><p style="font-size:12px;color:#718096;margin-top:0;">' + d.sortModalDesc + '</p><div id="sortItemsContainer" style="flex:1;overflow-y:auto;border:1px solid #e2e8f0;border-radius:6px;padding:8px;background:#f7fafc;display:flex;flex-direction:column;"></div><div style="margin-top:16px;text-align:right;"><button id="saveSortBtn" style="padding:10px 20px;background:#3182ce;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;">' + d.sortSaveBtn + '</button></div></div>';
    sm.querySelector(".close-btn").onclick = function() { sm.style.display = "none"; sm.classList.remove("active"); };
    sm.querySelector("#saveSortBtn").onclick = function() { saveSortedOrder(); sm.style.display = "none"; sm.classList.remove("active"); };
    sm.style.display = "flex"; sm.classList.add("active"); renderSortItems();
}

function renderSortItems() {
    var container = document.getElementById("sortItemsContainer"); if(!container) return;
    container.innerHTML = ""; var slots = getAllProjectPageSlots(); var itemsList = [];
    slots.forEach(function(pageVal) {
        var cardsOnPage = (projectState.cards || []).filter(function(c) { return String(c.page) === pageVal; });
        if (cardsOnPage.length > 0) cardsOnPage.forEach(function(c) { itemsList.push({ pageVal: pageVal, card: c, isBlank: false }); });
        else itemsList.push({ pageVal: pageVal, card: null, isBlank: true });
    });
    tempSortItemsList = itemsList; renderSortItemsWithArray(tempSortItemsList);
}

function renderSortItemsWithArray(arr) {
    tempSortItemsList = arr; var container = document.getElementById("sortItemsContainer"); if(!container) return;
    container.innerHTML = ""; var d = i18nDict[currentLang] || i18nDict.ja;
    arr.forEach(function(itemData, index) {
        var item = document.createElement("div"); item.draggable = true;
        item.style.cssText = "padding:10px;margin-bottom:6px;background:#fff;border:1px solid #cbd5e0;border-radius:6px;cursor:grab;display:flex;align-items:center;gap:12px;box-shadow:0 1px 2px rgba(0,0,0,0.05);";
        var pageLabel = itemData.pageVal === "H1" ? (d.frontCover + "(H1)") : (itemData.pageVal === "H4" ? (d.backCover + "(H4)") : (itemData.pageVal + "P"));
        if (!itemData.isBlank && itemData.card) {
            var thumb = itemData.card.thumbnail ? ('<img src="' + itemData.card.thumbnail + '" style="width:36px;height:36px;object-fit:cover;border-radius:4px;">') : '<div style="width:36px;height:36px;background:#edf2f7;border-radius:4px;"></div>';
            item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div>' + thumb + '<div style="flex:1;font-size:13px;font-weight:500;">' + (itemData.card.title || "無題") + ' <span style="color:#3182ce;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
        } else {
            item.innerHTML = '<div style="color:#a0aec0;font-size:18px;">☰</div><div style="width:36px;height:36px;background:#f7fafc;border:1px dashed #cbd5e0;border-radius:4px;"></div><div style="flex:1;font-size:13px;color:#a0aec0;">' + d.emptyPageTitle + ' <span style="color:#718096;font-weight:bold;margin-left:8px;">(' + pageLabel + ')</span></div>';
        }
        item.ondragstart = function(e) { draggedSortIndex = index; item.style.opacity = "0.4"; };
        item.ondragover = function(e) { e.preventDefault(); item.style.borderTop = "3px solid #3182ce"; };
        item.ondragleave = function(e) { item.style.borderTop = "1px solid #cbd5e0"; };
        item.ondrop = function(e) {
            e.preventDefault(); if (draggedSortIndex !== null && draggedSortIndex !== index) {
                var draggedItem = tempSortItemsList.splice(draggedSortIndex, 1)[0];
                tempSortItemsList.splice(index, 0, draggedItem); renderSortItemsWithArray(tempSortItemsList);
            }
        };
        container.appendChild(item);
    });
}

function saveSortedOrder() {
    pushUndo(); var slots = getAllProjectPageSlots();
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
    var cm = document.getElementById("conflictModal"); var d = i18nDict[currentLang] || i18nDict.ja;
    if (!cm) { cm = document.createElement("div"); cm.id = "conflictModal"; cm.className = "modal-overlay"; cm.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;"; cm.innerHTML = '<div style="background:#fff;padding:24px;border-radius:8px;width:380px;box-shadow:0 10px 25px rgba(0,0,0,0.2);"><h3 style="margin-top:0;font-size:16px;">' + d.conflictTitle + '</h3><p style="font-size:13px;color:#4a5568;">' + d.conflictMsg + '</p><div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;"><button id="conflictShiftBtn" style="padding:10px;background:#3182ce;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.shiftOpt + '</button><button id="conflictSwapBtn" style="padding:10px;background:#2b6cb0;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.swapOpt + '</button><button id="conflictStackBtn" style="padding:10px;background:#4a5568;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;text-align:left;">' + d.stackOpt + '</button></div></div>'; document.body.appendChild(cm); }
    cm.style.display = "flex"; cm.classList.add("active");
    var closeCm = function() { cm.style.display = "none"; cm.classList.remove("active"); };
    cm.querySelector("#conflictShiftBtn").onclick = function() { executeConflictResolution("shift", draggedCardIds, targetPageNum); closeCm(); };
    cm.querySelector("#conflictSwapBtn").onclick = function() { executeConflictResolution("swap", draggedCardIds, targetPageNum); closeCm(); };
    cm.querySelector("#conflictStackBtn").onclick = function() { executeConflictResolution("stack", draggedCardIds, targetPageNum); closeCm(); };
}

function executeConflictResolution(mode, draggedCardIds, targetPageNum) {
    pushUndo(); var targetP = parseInt(targetPageNum, 10); var cards = projectState.cards || [];
    if (mode === "stack") draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
    else if (mode === "swap") {
        var existingCard = cards.find(function(x) { return String(x.page) === String(targetPageNum) && !draggedCardIds.includes(x.id); });
        var firstDragged = cards.find(function(x) { return x.id === draggedCardIds[0]; });
        if (existingCard && firstDragged) existingCard.page = firstDragged.page;
        draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
    } else if (mode === "shift") {
        if (!isNaN(targetP)) cards.forEach(function(c) { if (parseInt(c.page, 10) >= targetP && !draggedCardIds.includes(c.id)) c.page = String(parseInt(c.page, 10) + 1); });
        draggedCardIds.forEach(function(id) { var c = cards.find(function(x) { return x.id === id; }); if (c) c.page = targetPageNum; });
    }
    syncProjectToCloud(); saveAndRender();
}

function triggerAutoSaveCard() {
    if (!currentEditingCard) return;
    saveModalCardDataToMemory(); syncCardToCloud(currentEditingCard); saveToLocalStorage(); renderGrid();
    var saveBtn = document.getElementById("saveCardBtn");
    if (saveBtn) {
        saveBtn.innerText = (currentLang === "en") ? "Saving..." : "自動保存中...";
        setTimeout(function() { saveBtn.innerText = (currentLang === "en") ? "✓ Saved" : "✓ 保存完了"; }, 800);
    }
}

function saveToLocalStorage() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(allProjectsStore)); } catch (e) { } }
function loadFromLocalStorage() {
    var saved = localStorage.getItem(STORAGE_KEY);
    if (saved) { try { allProjectsStore = JSON.parse(saved); projectState = allProjectsStore.projects.find(function(p) { return p.id === allProjectsStore.currentProjectId; }) || allProjectsStore.projects[0]; } catch (e) { } }
}

function applyLanguage(lang) {
    currentLang = lang; var dict = i18nDict[lang] || i18nDict.ja;
    document.querySelectorAll("[data-i18n]").forEach(function(el) { var key = el.getAttribute("data-i18n"); if (dict[key]) el.innerHTML = dict[key]; });
    translateModal(); renderProjectDropdown(); renderPageSelectOptions(); renderGrid(); updateUndoRedoButtons();
}

function translateModal() {
    var d = i18nDict[currentLang] || i18nDict.ja; var editM = document.getElementById("editModal"); if (!editM) return;
    editM.querySelectorAll("label, div, span, b, h3").forEach(function(l) {
        var t = l.innerText.trim();
        if (t === "タイトル・ファイル名" || t === "Title / Filename") l.innerText = d.cardTitle;
        if (t === "ステータス (進行状況)" || t === "Status") l.innerText = d.status;
        if (t === "配置スタイル (重ね/見開き)" || t === "Layout Style") l.innerText = d.layoutStyle;
        if (t === "担当者" || t === "Assignee") l.innerText = d.assignee;
        if (t === "詳細メモ・指示事項" || t === "Memo / Instructions") l.innerText = d.memo;
        if (t === "カードの詳細編集" || t === "Card Details") l.innerText = d.editModalTitle;
    });
}

function renderProjectDropdown() {
    var ps = document.getElementById("projectSelect"); if (!ps) return; ps.innerHTML = "";
    var dict = i18nDict[currentLang] || i18nDict.ja;
    allProjectsStore.projects.forEach(function(p) { var opt = document.createElement("option"); opt.value = p.id; opt.innerText = p.title || "無題"; if (p.id === allProjectsStore.currentProjectId) opt.selected = true; ps.appendChild(opt); });
    var addOpt = document.createElement("option"); addOpt.value = "__add_new_project__"; addOpt.innerText = dict.addNewProj; ps.appendChild(addOpt);
}

function renderPageSelectOptions() {
    var ps = document.getElementById("pageSelect"); if (!ps) return; ps.innerHTML = ""; var d = i18nDict[currentLang] || i18nDict.ja;
    [16, 20, 24, 28, 32, 40, 48, 64].forEach(function(p) { var opt = document.createElement("option"); opt.value = p; opt.innerText = p + " P"; if (p === projectState.totalPages) opt.selected = true; ps.appendChild(opt); });
}

function saveAndRender() { saveToLocalStorage(); renderGrid(); updateUndoRedoButtons(); }

function renderGrid() {
    renderProjectDropdown(); renderPageSelectOptions(); renderCollaborators();
    var grid = document.getElementById("daiwariGrid"), wg = document.getElementById("wakugaiGrid"), cg = document.getElementById("chushiGrid");
    if (!grid) return; grid.innerHTML = ""; if (wg) wg.innerHTML = ""; if (cg) cg.innerHTML = "";
    var titleEl = document.getElementById("projectTitle"); if (titleEl) titleEl.innerText = projectState.title;
    if (projectState.bgImage) { document.body.style.backgroundImage = "url('" + projectState.bgImage + "')"; document.body.style.backgroundSize = "cover"; } 
    else { document.body.style.backgroundImage = "none"; document.body.style.backgroundColor = projectState.bgColor || "#b0b3b8"; }
    var isRight = projectState.binding === "right"; var honbun = projectState.totalPages - 2; var d = i18nDict[currentLang] || i18nDict.ja;
    grid.style.direction = isRight ? "rtl" : "ltr";
    createPairContainer(grid, d.frontCover+"(H1)", d.backCover+"(H4)", "H1", "H4", "表紙・裏表紙");
    for (var i = 1; i <= honbun; i += 2) {
        if (isRight) createPairContainer(grid, (i+1)+"P", i+"P", String(i+1), String(i), i+"-"+(i+1)+"P");
        else createPairContainer(grid, i+"P", (i+1)+"P", String(i), String(i+1), i+"-"+(i+1)+"P");
    }
    setupDropZone(wg, "枠外"); projectState.cards.filter(function(c) { return c.page === "枠外"; }).forEach(function(c) { wg.appendChild(createCardElement(c)); });
    setupDropZone(cg, "中止"); projectState.cards.filter(function(c) { return c.page === "中止"; }).forEach(function(c) { cg.appendChild(createCardElement(c)); });
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
    var container = document.createElement("div"); container.className = "pair-container";
    container.innerHTML = '<div class="pair-header">' + pairTitle + '</div><div class="pair-body"></div>';
    var body = container.querySelector(".pair-body");
    body.appendChild(createPageBox(pageValL, labelL)); body.appendChild(createPageBox(pageValR, labelR));
    targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText) {
    var box = document.createElement("div"); box.className = "page-box"; box.innerHTML = '<div class="page-label">' + labelText + '</div>';
    setupDropZone(box, pageNum); projectState.cards.filter(function(c) { return c.page === pageNum; }).forEach(function(c) { box.appendChild(createCardElement(c)); });
    return box;
}

function createCardElement(card) {
    var el = document.createElement("div"); el.className = "layout-card"; el.draggable = true; el.id = card.id;
    if (card.layoutType === "spread") el.classList.add("layout-spread");
    var imgHtml = card.thumbnail ? ('<img src="' + card.thumbnail + '" class="card-thumb-img">') : "";
    el.innerHTML = imgHtml + '<div class="card-badges-row"><span class="card-badge" style="background:' + getStatusColor(card.status) + '">' + card.status + '</span></div><div class="card-title">' + card.title + '</div>';
    el.addEventListener("dragstart", function(e) { selectedCardIds.clear(); selectedCardIds.add(card.id); e.dataTransfer.setData("text/plain", card.id); });
    el.addEventListener("click", function() { openModal(card); });
    return el;
}

function setupDropZone(element, pageNum) {
    element.addEventListener("dragover", function(e) { e.preventDefault(); });
    element.addEventListener("drop", function(e) {
        e.preventDefault(); var draggedId = e.dataTransfer.getData("text/plain");
        if (e.dataTransfer.files.length > 0) {
            var file = e.dataTransfer.files[0]; var nc = { id: "c_" + Date.now(), title: file.name.replace(/\.[^/.]+$/, ""), page: pageNum, category: "画像", status: "未設定", layoutType: "normal", assignee: "", memo: "", thumbnail: "", files: [], links: [], chats: [] };
            projectState.cards.push(nc); uploadCompressedImageToSupabase(file, nc.id).then(function(url) { nc.thumbnail = url; syncCardToCloud(nc); saveAndRender(); });
        } else if (draggedId) {
            var card = projectState.cards.find(function(c) { return c.id === draggedId; });
            if (card) { card.page = pageNum; syncCardToCloud(card); saveAndRender(); }
        }
    });
}

function openModal(card) {
    currentEditingCard = card; tempChatsList = card.chats ? card.chats.slice() : []; tempLinksList = card.links ? card.links.slice() : []; tempFilesList = card.files ? card.files.slice() : [];
    document.getElementById("editTitle").value = card.title || "";
    document.getElementById("editAssignee").value = card.assignee || "";
    document.getElementById("editMemo").value = card.memo || "";
    document.getElementById("editLayoutType").value = card.layoutType || "normal";
    populateStatusOptions(card.status || "未設定"); renderChatThread();
    renderMemoImagePreviews(); setupModalImageDropZone(card); setupLinkAddLogic(card);
    document.getElementById("editModal").classList.add("active");
}

function setupModalImageDropZone(card) {
    var dz = document.getElementById("thumbDropzone"); var pc = document.getElementById("thumbPreviewContainer");
    pc.innerHTML = card.thumbnail ? '<img src="' + card.thumbnail + '">' : '<span class="thumb-placeholder">画像をドロップ</span>';
    dz.onclick = function() { document.getElementById("thumbFileInput").click(); };
    document.getElementById("thumbFileInput").onchange = function(e) { if (e.target.files[0]) handleModalFileUpload(e.target.files[0], card); };
}

function handleModalFileUpload(file, card) {
    uploadCompressedImageToSupabase(file, card.id).then(function(url) { card.thumbnail = url; setupModalImageDropZone(card); triggerAutoSaveCard(); });
}

function renderChatThread() {
    var b = document.getElementById("chatThreadBox"); b.innerHTML = "";
    tempChatsList.forEach(function(c) { var item = document.createElement("div"); item.className = "chat-message-item"; item.innerHTML = '<b>' + c.user + '</b> <small>' + c.time + '</small><div>' + c.msg + '</div>'; b.appendChild(item); });
}

function renderMemoImagePreviews() {
    var c = document.getElementById("memoImagePreviews"); if (!c) return; c.innerHTML = "";
    tempFilesList.forEach(function(url, idx) {
        var wrapper = document.createElement("div"); wrapper.style.cssText = "position:relative; display:inline-block;";
        wrapper.innerHTML = '<img src="' + url + '" style="width:60px;height:60px;object-fit:cover;border-radius:4px;"><span style="position:absolute;top:-5px;right:-5px;background:red;color:white;border-radius:50%;width:15px;height:15px;text-align:center;font-size:10px;cursor:pointer;">×</span>';
        wrapper.querySelector("span").onclick = function() { tempFilesList.splice(idx, 1); card.files = tempFilesList; renderMemoImagePreviews(); triggerAutoSaveCard(); };
        c.appendChild(wrapper);
    });
}

function setupLinkAddLogic(card) {
    var container = document.getElementById("linksListContainer"); container.innerHTML = "";
    tempLinksList.forEach(function(l, idx) {
        var item = document.createElement("div"); item.style.cssText = "display:flex;justify-content:space-between;font-size:12px;background:#f0f0f0;padding:2px 5px;margin-bottom:2px;";
        item.innerHTML = '<a href="' + l.url + '" target="_blank">' + l.title + '</a><span style="color:red;cursor:pointer;">×</span>';
        item.querySelector("span").onclick = function() { tempLinksList.splice(idx, 1); card.links = tempLinksList; setupLinkAddLogic(card); triggerAutoSaveCard(); };
        container.appendChild(item);
    });
    document.getElementById("addLinkBtn").onclick = function() {
        var n = document.getElementById("linkNameInput").value; var u = document.getElementById("linkUrlInput").value;
        if (u) { tempLinksList.push({ title: n || u, url: u }); card.links = tempLinksList; document.getElementById("linkNameInput").value = ""; document.getElementById("linkUrlInput").value = ""; setupLinkAddLogic(card); triggerAutoSaveCard(); }
    };
}

function saveModalCardDataToMemory() {
    if (!currentEditingCard) return;
    currentEditingCard.title = document.getElementById("editTitle").value.trim() || "無題";
    currentEditingCard.assignee = document.getElementById("editAssignee").value.trim();
    currentEditingCard.memo = document.getElementById("editMemo").value.trim();
    currentEditingCard.status = document.getElementById("editStatus").value;
    currentEditingCard.layoutType = document.getElementById("editLayoutType").value;
    currentEditingCard.chats = tempChatsList; currentEditingCard.links = tempLinksList; currentEditingCard.files = tempFilesList;
}

function closeModal() { document.getElementById("editModal").classList.remove("active"); currentEditingCard = null; }
function deleteModalCard() {
    if (!currentEditingCard) return;
    if (confirm("このカードを削除しますか？")) { deleteCardFromCloud(currentEditingCard.id); projectState.cards = projectState.cards.filter(function(c) { return c.id !== currentEditingCard.id; }); closeModal(); saveAndRender(); }
}

function invokeSendEmailFunction(payload) {
    var client = getSupabaseClient(); if (!client) return Promise.resolve({ error: "Client Error" });
    return client.functions.invoke('send-email', { body: payload }).then(function(res) { return res.data || { success: true }; });
}
