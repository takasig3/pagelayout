// アプリの状態管理
let projectState = {
  totalPages: 24,
  binding: 'right', // 'right' (右開き) or 'left' (左開き)
  cards: [
    { id: 'c1', title: '表紙イラスト', page: 'H1', category: 'カラー' },
    { id: 'c2', title: '目次・まえがき', page: '1', category: '記事' },
    { id: 'c3', title: 'メイン企画 1', page: '2', category: '特集' }
  ]
};

// Undo / Redo スタック
let undoStack = [];
let redoStack = [];

document.addEventListener('DOMContentLoaded', () => {
  loadFromLocalStorage();
  initEvents();
  renderGrid();
});

// イベント初期化
function initEvents() {
  document.getElementById('pageSelect').addEventListener('change', (e) => {
    projectState.totalPages = parseInt(e.target.value, 10);
    saveAndRender();
  });

  document.getElementById('bindingSelect').addEventListener('change', (e) => {
    projectState.binding = e.target.value;
    saveAndRender();
  });

  document.getElementById('addCardBtn').addEventListener('click', () => {
    const title = prompt('カード名を入力してください:', '新規ページ案');
    if (title) {
      pushUndo();
      const newCard = {
        id: 'card_' + Date.now(),
        title: title,
        page: '枠外',
        category: '未設定'
      };
      projectState.cards.push(newCard);
      saveAndRender();
    }
  });
}

// LocalStorage 保存 & 取得
function saveToLocalStorage() {
  localStorage.setItem('pagelayout_data', JSON.stringify(projectState));
}

function loadFromLocalStorage() {
  const saved = localStorage.getItem('pagelayout_data');
  if (saved) {
    try {
      projectState = JSON.parse(saved);
      document.getElementById('pageSelect').value = projectState.totalPages;
      document.getElementById('bindingSelect').value = projectState.binding;
    } catch(e) {
      console.error('保存データの読み込みに失敗しました', e);
    }
  }
}

function saveAndRender() {
  saveToLocalStorage();
  renderGrid();
}

// グリッド描画
function renderGrid() {
  const grid = document.getElementById('daiwariGrid');
  const wakugaiGrid = document.getElementById('wakugaiGrid');
  const chushiGrid = document.getElementById('chushiGrid');

  grid.innerHTML = '';
  wakugaiGrid.innerHTML = '';
  chushiGrid.innerHTML = '';

  const total = projectState.totalPages;
  const pagesList = ['H1'];
  for (let i = 1; i <= total - 2; i++) {
    pagesList.push(String(i));
  }
  pagesList.push('H4');

  // 右開き・左開きの順序制御
  pagesList.forEach(p => {
    const box = createPageBox(p);
    const matched = projectState.cards.filter(c => c.page === p);
    matched.forEach(c => box.appendChild(createCardElement(c)));
    grid.appendChild(box);
  });

  // 枠外・中止
  setupDropZone(wakugaiGrid, '枠外');
  setupDropZone(chushiGrid, '中止');

  projectState.cards.filter(c => c.page === '枠外').forEach(c => wakugaiGrid.appendChild(createCardElement(c)));
  projectState.cards.filter(c => c.page === '中止').forEach(c => chushiGrid.appendChild(createCardElement(c)));
}

function createPageBox(pageNum) {
  const box = document.createElement('div');
  box.className = 'page-box';
  box.innerHTML = `<div class="page-title">${pageNum} P</div>`;
  setupDropZone(box, pageNum);
  return box;
}

function createCardElement(card) {
  const el = document.createElement('div');
  el.className = 'layout-card';
  el.draggable = true;
  el.id = card.id;

  el.innerHTML = `
    <span class="card-badge">${card.category}</span>
    <div class="card-title">${card.title}</div>
  `;

  el.addEventListener('dragstart', (e) => {
    e.dataTransfer.setData('text/plain', card.id);
  });

  return el;
}

function setupDropZone(element, pageNum) {
  element.setAttribute('data-page', pageNum);
  element.addEventListener('dragover', (e) => e.preventDefault());
  element.addEventListener('dragenter', () => element.classList.add('drag-over'));
  element.addEventListener('dragleave', () => element.classList.remove('drag-over'));
  element.addEventListener('drop', (e) => {
    e.preventDefault();
    element.classList.remove('drag-over');
    const cardId = e.dataTransfer.getData('text/plain');
    const card = projectState.cards.find(c => c.id === cardId);
    if (card && card.page !== pageNum) {
      pushUndo();
      card.page = pageNum;
      saveAndRender();
    }
  });
}

// 履歴管理 (Undo)
function pushUndo() {
  undoStack.push(JSON.stringify(projectState));
  if (undoStack.length > 10) undoStack.shift();
  redoStack = [];
  updateHistoryUI();
}

function updateHistoryUI() {
  document.getElementById('undoCount').innerText = undoStack.length;
  document.getElementById('undoBtn').classList.toggle('active', undoStack.length > 0);
}
