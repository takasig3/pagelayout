if (typeof pdfjsLib !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';
}

const STORAGE_KEY = 'pagelayout_app_data';

let state = {
  projects: {},
  currentProjectId: null
};

// 初期ロード
document.addEventListener('DOMContentLoaded', () => {
  loadFromStorage();
  if (Object.keys(state.projects).length === 0) {
    createProject('新冊子企画', 24, 'left');
  } else if (!state.currentProjectId) {
    state.currentProjectId = Object.keys(state.projects)[0];
  }
  setupEventListeners();
  render();
});

function loadFromStorage() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    try {
      const parsed = JSON.parse(data);
      state = parsed;
    } catch (e) {
      console.error('Storage load error:', e);
    }
  }
}

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function createProject(title, pageCount, binding) {
  const id = 'proj_' + Date.now();
  state.projects[id] = {
    id,
    title: title || '新規プロジェクト',
    pageCount: parseInt(pageCount, 10) || 24,
    binding: binding || 'left',
    cards: []
  };
  state.currentProjectId = id;
  saveToStorage();
  render();
}

function deleteCurrentProject() {
  if (!state.currentProjectId) return;
  if (confirm('現在のプロジェクトを削除しますか？')) {
    delete state.projects[state.currentProjectId];
    const remainingIds = Object.keys(state.projects);
    state.currentProjectId = remainingIds.length > 0 ? remainingIds[0] : null;
    if (!state.currentProjectId) {
      createProject('新冊子企画', 24, 'left');
    } else {
      saveToStorage();
      render();
    }
  }
}

function setupEventListeners() {
  document.getElementById('project-select').addEventListener('change', (e) => {
    state.currentProjectId = e.target.value;
    saveToStorage();
    render();
  });

  document.getElementById('project-title-input').addEventListener('change', (e) => {
    const proj = getCurrentProject();
    if (proj) {
      proj.title = e.target.value;
      saveToStorage();
      render();
    }
  });

  document.getElementById('delete-project-btn').addEventListener('click', deleteCurrentProject);

  document.getElementById('binding-select').addEventListener('change', (e) => {
    const proj = getCurrentProject();
    if (proj) {
      proj.binding = e.target.value;
      saveToStorage();
      render();
    }
  });

  document.getElementById('page-count-select').addEventListener('change', (e) => {
    const proj = getCurrentProject();
    if (proj) {
      proj.pageCount = parseInt(e.target.value, 10);
      saveToStorage();
      render();
    }
  });

  document.getElementById('add-card-btn').addEventListener('click', () => {
    openModal();
  });

  document.getElementById('export-json-btn').addEventListener('click', exportBackup);
  document.getElementById('import-json-input').addEventListener('change', importBackup);

  // モーダルイベント
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-save-btn').addEventListener('click', saveModalCard);
  document.getElementById('modal-delete-btn').addEventListener('click', deleteModalCard);
  document.getElementById('modal-file-input').addEventListener('change', handleFileSelect);
}

function getCurrentProject() {
  return state.projects[state.currentProjectId] || null;
}

function render() {
  const proj = getCurrentProject();
  
  // プロジェクトセレクタ構築
  const selectEl = document.getElementById('project-select');
  selectEl.innerHTML = '';
  Object.values(state.projects).forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.title;
    if (p.id === state.currentProjectId) opt.selected = true;
    selectEl.appendChild(opt);
  });

  if (!proj) return;

  document.getElementById('project-title-input').value = proj.title;
  document.getElementById('binding-select').value = proj.binding;
  document.getElementById('page-count-select').value = proj.pageCount;

  // 面付けレイアウト描画
  const board = document.getElementById('layout-board');
  board.innerHTML = '';

  // 表紙 (0P/表紙)
  board.appendChild(createSpreadElement('表紙 (H4 / H1)', [0]));

  // 見開きページ生成
  for (let p = 1; p < proj.pageCount; p += 2) {
    const p1 = p;
    const p2 = p + 1;
    const label = proj.binding === 'left' ? `${p1} - ${p2} P (見開き)` : `${p2} - ${p1} P (見開き)`;
    const pages = proj.binding === 'left' ? [p1, p2] : [p2, p1];
    board.appendChild(createSpreadElement(label, pages));
  }
}

function createSpreadElement(title, pages) {
  const proj = getCurrentProject();
  const spreadDiv = document.createElement('div');
  spreadDiv.className = 'spread-card';

  const headerDiv = document.createElement('div');
  headerDiv.className = 'spread-header';
  headerDiv.textContent = title;
  spreadDiv.appendChild(headerDiv);

  const bodyDiv = document.createElement('div');
  bodyDiv.className = 'spread-body';

  pages.forEach(pageNum => {
    const pageHalf = document.createElement('div');
    pageHalf.className = 'page-half';
    
    const pageNumLabel = document.createElement('div');
    pageNumLabel.className = 'page-num';
    pageNumLabel.textContent = pageNum === 0 ? '表紙' : `${pageNum} P`;
    pageHalf.appendChild(pageNumLabel);

    // 該当ページのカードを表示
    const cards = proj.cards.filter(c => c.page === pageNum);
    cards.forEach(card => {
      const cardEl = document.createElement('div');
      cardEl.className = 'card-item';
      
      if (card.previewUrl) {
        const img = document.createElement('img');
        img.src = card.previewUrl;
        cardEl.appendChild(img);
      }
      
      const titleEl = document.createElement('div');
      titleEl.className = 'card-title';
      titleEl.textContent = card.title || '無題';
      cardEl.appendChild(titleEl);

      cardEl.addEventListener('click', () => openModal(card.id));
      pageHalf.appendChild(cardEl);
    });

    bodyDiv.appendChild(pageHalf);
  });

  spreadDiv.appendChild(bodyDiv);
  return spreadDiv;
}

// モーダル処理
let activeCardId = null;
let currentPreviewUrl = null;

function openModal(cardId = null) {
  activeCardId = cardId;
  const proj = getCurrentProject();
  const card = cardId ? proj.cards.find(c => c.id === cardId) : null;

  const container = document.getElementById('modal-preview-container');
  container.innerHTML = '';

  if (card) {
    document.getElementById('modal-title').value = card.title || '';
    document.getElementById('modal-page').value = card.page || 1;
    document.getElementById('modal-category').value = card.category || '';
    document.getElementById('modal-notes').value = card.notes || '';
    currentPreviewUrl = card.previewUrl || null;
    
    if (currentPreviewUrl) {
      const img = document.createElement('img');
      img.src = currentPreviewUrl;
      container.appendChild(img);
    } else {
      container.innerHTML = '<span class="no-preview">プレビューなし</span>';
    }
    document.getElementById('modal-delete-btn').style.display = 'block';
  } else {
    document.getElementById('modal-title').value = '';
    document.getElementById('modal-page').value = 1;
    document.getElementById('modal-category').value = '';
    document.getElementById('modal-notes').value = '';
    currentPreviewUrl = null;
    container.innerHTML = '<span class="no-preview">プレビューなし</span>';
    document.getElementById('modal-delete-btn').style.display = 'none';
  }

  document.getElementById('modal-file-input').value = '';
  document.getElementById('card-modal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('card-modal').classList.add('hidden');
}

async function handleFileSelect(e) {
  const file = e.target.files[0];
  if (!file) return;

  const container = document.getElementById('modal-preview-container');
  container.innerHTML = '<span>読み込み中...</span>';

  if (file.type.startsWith('image/')) {
    const reader = new FileReader();
    reader.onload = (evt) => {
      currentPreviewUrl = evt.target.result;
      container.innerHTML = `<img src="${currentPreviewUrl}">`;
    };
    reader.readAsDataURL(file);
  } else if (file.type === 'application/pdf') {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const page = await pdf.getPage(1);
      
      const viewport = page.getViewport({ scale: 1.0 });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await page.render({ canvasContext: context, viewport: viewport }).promise;
      currentPreviewUrl = canvas.toDataURL('image/png');
      container.innerHTML = `<img src="${currentPreviewUrl}">`;

      if (!document.getElementById('modal-title').value) {
        document.getElementById('modal-title').value = file.name.replace(/\.[^/.]+$/, "");
      }
    } catch (err) {
      console.error('PDF Processing Error:', err);
      container.innerHTML = '<span style="color:red;">PDF読み込み失敗</span>';
    }
  }
}

function saveModalCard() {
  const proj = getCurrentProject();
  if (!proj) return;

  const title = document.getElementById('modal-title').value || '無題';
  const page = parseInt(document.getElementById('modal-page').value, 10) || 0;
  const category = document.getElementById('modal-category').value;
  const notes = document.getElementById('modal-notes').value;

  if (activeCardId) {
    const card = proj.cards.find(c => c.id === activeCardId);
    if (card) {
      card.title = title;
      card.page = page;
      card.category = category;
      card.notes = notes;
      card.previewUrl = currentPreviewUrl;
    }
  } else {
    const newCard = {
      id: 'card_' + Date.now(),
      title,
      page,
      category,
      notes,
      previewUrl: currentPreviewUrl
    };
    proj.cards.push(newCard);
  }

  saveToStorage();
  closeModal();
  render();
}

function deleteModalCard() {
  const proj = getCurrentProject();
  if (!proj || !activeCardId) return;

  if (confirm('このカードを削除しますか？')) {
    proj.cards = proj.cards.filter(c => c.id !== activeCardId);
    saveToStorage();
    closeModal();
    render();
  }
}

// バックアップ (JSON) 機能
function exportBackup() {
  const jsonStr = JSON.stringify(state, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `pagelayout_backup_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importBackup(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (evt) => {
    try {
      const importedData = JSON.parse(evt.target.result);
      if (importedData && importedData.projects) {
        state = importedData;
        saveToStorage();
        render();
        alert('バックアップデータを読み込みました。');
      } else {
        alert('無効なデータフォーマットです。');
      }
    } catch (err) {
      alert('JSONファイルのパースに失敗しました。');
    }
  };
  reader.readAsText(file);
}
