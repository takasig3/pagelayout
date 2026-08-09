// PDF.jsワーカーの設定
if (typeof pdfjsLib !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';
}

const STORAGE_KEY = 'pagelayout_data_v2';

// 状態管理
let state = {
  projects: {},
  currentProjectId: null
};

let undoStack = [];
let redoStack = [];
let activeCardId = null;
let currentPreviewUrl = null;
let dragSourceCardId = null;

document.addEventListener('DOMContentLoaded', () => {
  loadStorage();
  if (Object.keys(state.projects).length === 0) {
    initDefaultProject();
  }
  setupEvents();
  render();
});

function initDefaultProject() {
  const id = 'proj_' + Date.now();
  state.projects[id] = {
    id,
    title: '新冊子企画',
    binding: 'left',
    pageCount: 24,
    cards: [
      { id: 'c1', title: 'p3', page: 3, category: '画像', status: '未設定', previewUrl: null },
      { id: 'c2', title: '0806-1_8K073 【新】8K073 流氷×雪まつり②_A3', page: 10, category: 'ファイル', status: '未設定', previewUrl: null }
    ]
  };
  state.currentProjectId = id;
  saveStorage();
}

function loadStorage() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    try { state = JSON.parse(data); } catch (e) { console.error(e); }
  }
}

function saveStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getCurrentProject() {
  return state.projects[state.currentProjectId] || null;
}

function pushUndo() {
  undoStack.push(JSON.stringify(state));
  redoStack = [];
  updateUndoRedoUI();
}

function updateUndoRedoUI() {
  document.getElementById('undo-count').textContent = undoStack.length;
  document.getElementById('redo-count').textContent = redoStack.length;
  document.getElementById('undo-btn').disabled = undoStack.length === 0;
  document.getElementById('redo-btn').disabled = redoStack.length === 0;
}

function render() {
  const proj = getCurrentProject();
  if (!proj) return;

  // ヘッダーUI更新
  const selectEl = document.getElementById('project-select');
  selectEl.innerHTML = '';
  Object.values(state.projects).forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.title;
    if (p.id === state.currentProjectId) opt.selected = true;
    selectEl.appendChild(opt);
  });

  document.getElementById('project-title-input').value = proj.title;
  document.getElementById('binding-select').value = proj.binding;
  document.getElementById('page-count-select').value = proj.pageCount;

  // グリッド描画
  const grid = document.getElementById('layout-grid');
  grid.innerHTML = '';

  // 表紙/裏表紙
  grid.appendChild(createSpreadHTML('表紙・裏表紙', [0], ['裏表紙(H4)', '表紙(H1)']));

  // 見開き
  for (let p = 1; p < proj.pageCount; p += 2) {
    const p1 = p;
    const p2 = p + 1;
    const label = proj.binding === 'left' ? `${p1} - ${p2} P (見開き)` : `${p2} - ${p1} P (見開き)`;
    const pages = proj.binding === 'left' ? [p1, p2] : [p2, p1];
    grid.appendChild(createSpreadHTML(label, pages));
  }

  // 未割り当てカード
  const unassignedContainer = document.getElementById('unassigned-cards');
  unassignedContainer.innerHTML = '';
  const unassignedCards = proj.cards.filter(c => c.page === null || c.page === undefined);
  unassignedCards.forEach(c => unassignedContainer.appendChild(createCardElement(c)));
}

function createSpreadHTML(title, pages, customLabels = null) {
  const proj = getCurrentProject();
  const spreadBox = document.createElement('div');
  spreadBox.className = 'spread-box';

  const header = document.createElement('div');
  header.className = 'spread-header';
  header.textContent = title;
  spreadBox.appendChild(header);

  const pagesDiv = document.createElement('div');
  pagesDiv.className = 'spread-pages';

  pages.forEach((pageNum, idx) => {
    const col = document.createElement('div');
    col.className = 'page-col';
    col.dataset.page = pageNum;

    // ドロップ受信
    col.addEventListener('dragover', (e) => e.preventDefault());
    col.addEventListener('drop', (e) => handleDropOnPage(e, pageNum));

    const label = document.createElement('div');
    label.className = 'page-label';
    label.textContent = customLabels ? customLabels[idx] : `${pageNum} P`;
    col.appendChild(label);

    const cards = proj.cards.filter(c => c.page === pageNum);
    cards.forEach(card => {
      col.appendChild(createCardElement(card));
    });

    pagesDiv.appendChild(col);
  });

  spreadBox.appendChild(pagesDiv);
  return spreadBox;
}

function createCardElement(card) {
  const cardEl = document.createElement('div');
  cardEl.className = 'card';
  cardEl.draggable = true;

  cardEl.addEventListener('dragstart', (e) => {
    dragSourceCardId = card.id;
  });

  cardEl.addEventListener('click', () => openModal(card.id));

  const tag = document.createElement('div');
  tag.className = 'card-tag';
  tag.textContent = card.category || '画像';
  cardEl.appendChild(tag);

  if (card.previewUrl) {
    const img = document.createElement('img');
    img.className = 'card-thumb';
    img.src = card.previewUrl;
    cardEl.appendChild(img);
  }

  const title = document.createElement('div');
  title.className = 'card-title-text';
  title.textContent = card.title || '無題';
  cardEl.appendChild(title);

  return cardEl;
}

// ファイルドロップでサムネイル生成・カード追加
async function handleDropOnPage(e, pageNum) {
  e.preventDefault();
  const proj = getCurrentProject();

  // カードの移動ドラッグの場合
  if (dragSourceCardId) {
    const targetCards = proj.cards.filter(c => c.page === pageNum);
    if (targetCards.length > 0) {
      showConflictModal(dragSourceCardId, pageNum);
    } else {
      pushUndo();
      const card = proj.cards.find(c => c.id === dragSourceCardId);
      if (card) card.page = pageNum;
      saveStorage();
      render();
    }
    dragSourceCardId = null;
    return;
  }

  // 外部ファイル（PDF/画像）のドロップ時のサムネイル自動生成処理
  if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
    pushUndo();
    for (let file of e.dataTransfer.files) {
      const previewUrl = await generateThumbnailFromFile(file);
      const newCard = {
        id: 'c_' + Date.now() + Math.random().toString(36).substr(2, 4),
        title: file.name.replace(/\.[^/.]+$/, ""),
        page: pageNum,
        category: file.type.includes('pdf') ? 'PDF' : '画像',
        status: '未設定',
        previewUrl: previewUrl
      };
      proj.cards.push(newCard);
    }
    saveStorage();
    render();
  }
}

// ファイルからサムネイル DataURL を読み込む汎用関数
async function generateThumbnailFromFile(file) {
  if (file.type.startsWith('image/')) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.readAsDataURL(file);
    });
  } else if (file.type === 'application/pdf') {
    try {
      const buffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
      const page = await pdf.getPage(1);

      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await page.render({ canvasContext: ctx, viewport: viewport }).promise;
      return canvas.toDataURL('image/png');
    } catch (err) {
      console.error('PDFサムネイル作成エラー:', err);
      return null;
    }
  }
  return null;
}

// イベントリスナー設定
function setupEvents() {
  document.getElementById('project-select').addEventListener('change', (e) => {
    state.currentProjectId = e.target.value;
    saveStorage();
    render();
  });

  document.getElementById('delete-project-btn').addEventListener('click', () => {
    if (confirm('現在のプロジェクトを削除しますか？')) {
      pushUndo();
      delete state.projects[state.currentProjectId];
      const keys = Object.keys(state.projects);
      if (keys.length === 0) {
        initDefaultProject();
      } else {
        state.currentProjectId = keys[0];
        saveStorage();
        render();
      }
    }
  });

  document.getElementById('add-card-btn').addEventListener('click', () => {
    const proj = getCurrentProject();
    pushUndo();
    const newCard = {
      id: 'c_' + Date.now(),
      title: '新規カード',
      page: 1,
      category: '画像',
      status: '未設定',
      previewUrl: null
    };
    proj.cards.push(newCard);
    saveStorage();
    render();
    openModal(newCard.id);
  });

  document.getElementById('export-json-btn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `PageLayout_Backup_${new Date().toISOString().slice(0,10)}.json`;
    a.click();
  });

  document.getElementById('import-json-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        state = JSON.parse(evt.target.result);
        saveStorage();
        render();
        alert('データを復元しました。');
      } catch (err) { alert('読み込みに失敗しました。'); }
    };
    reader.readAsText(file);
  });

  // モーダルドロップ＆編集機能
  const dropZone = document.getElementById('drop-zone');
  dropZone.addEventListener('click', () => document.getElementById('modal-file-input').click());
  dropZone.addEventListener('dragover', (e) => e.preventDefault());
  dropZone.addEventListener('drop', async (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      currentPreviewUrl = await generateThumbnailFromFile(e.dataTransfer.files[0]);
      updateModalPreview();
    }
  });

  document.getElementById('modal-file-input').addEventListener('change', async (e) => {
    if (e.target.files && e.target.files[0]) {
      currentPreviewUrl = await generateThumbnailFromFile(e.target.files[0]);
      updateModalPreview();
    }
  });

  document.getElementById('delete-image-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    currentPreviewUrl = null;
    updateModalPreview();
  });

  document.getElementById('modal-close-x').addEventListener('click', closeModal);
  document.getElementById('modal-save-btn').addEventListener('click', saveModal);
  document.getElementById('modal-delete-btn').addEventListener('click', deleteCardModal);

  // 移動衝突ダイアログ処理
  document.getElementById('conflict-close-x').addEventListener('click', () => {
    document.getElementById('conflict-modal').classList.add('hidden');
  });
}

// モーダル処理
function openModal(cardId) {
  activeCardId = cardId;
  const proj = getCurrentProject();
  const card = proj.cards.find(c => c.id === cardId);
  if (!card) return;

  document.getElementById('modal-page-badge').textContent = `${card.page || 0} P`;
  document.getElementById('form-title').value = card.title || '';
  document.getElementById('form-category').value = card.category || '';
  document.getElementById('form-status').value = card.status || '未設定';
  document.getElementById('form-assignee').value = card.assignee || '';
  document.getElementById('form-notes').value = card.notes || '';

  currentPreviewUrl = card.previewUrl || null;
  updateModalPreview();

  document.getElementById('card-modal').classList.remove('hidden');
}

function updateModalPreview() {
  const container = document.getElementById('preview-display');
  const delBtn = document.getElementById('delete-image-btn');
  if (currentPreviewUrl) {
    container.innerHTML = `<img src="${currentPreviewUrl}">`;
    delBtn.classList.remove('hidden');
  } else {
    container.innerHTML = `<p style="color:#666; font-size:12px;">📁 ここにファイルをドロップ<br>またはクリックして選択</p>`;
    delBtn.classList.add('hidden');
  }
}

function closeModal() {
  document.getElementById('card-modal').classList.add('hidden');
}

function saveModal() {
  const proj = getCurrentProject();
  const card = proj.cards.find(c => c.id === activeCardId);
  if (card) {
    pushUndo();
    card.title = document.getElementById('form-title').value;
    card.category = document.getElementById('form-category').value;
    card.status = document.getElementById('form-status').value;
    card.assignee = document.getElementById('form-assignee').value;
    card.notes = document.getElementById('form-notes').value;
    card.previewUrl = currentPreviewUrl;
    saveStorage();
    render();
  }
  closeModal();
}

function deleteCardModal() {
  if (confirm('このカードを削除しますか？')) {
    const proj = getCurrentProject();
    pushUndo();
    proj.cards = proj.cards.filter(c => c.id !== activeCardId);
    saveStorage();
    render();
    closeModal();
  }
}

// 衝突選択ダイアログ
let pendingMove = null;
function showConflictModal(cardId, targetPage) {
  pendingMove = { cardId, targetPage };
  document.getElementById('conflict-modal').classList.remove('hidden');
}

document.querySelectorAll('.conflict-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const action = e.currentTarget.dataset.action;
    if (!pendingMove) return;

    const proj = getCurrentProject();
    pushUndo();

    const card = proj.cards.find(c => c.id === pendingMove.cardId);
    const targetPage = pendingMove.targetPage;

    if (action === 'shift') {
      proj.cards.forEach(c => {
        if (c.page >= targetPage) c.page += 1;
      });
      card.page = targetPage;
    } else if (action === 'swap') {
      const existing = proj.cards.find(c => c.page === targetPage);
      if (existing) existing.page = card.page;
      card.page = targetPage;
    } else if (action === 'stack' || action === 'side') {
      card.page = targetPage;
    }

    saveStorage();
    render();
    document.getElementById('conflict-modal').classList.add('hidden');
  });
});
