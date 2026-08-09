// アプリの状態管理
let projectState = {
  title: "📖 【極】台割り配置図",
  totalPages: 24,
  binding: "right", // "right" (右開き) or "left" (左開き)
  cards: [
    { id: "c1", title: "表紙イラスト", page: "H1", category: "カラー", assignee: "山田" },
    { id: "c2", title: "目次・まえがき", page: "1", category: "記事", assignee: "濱口" },
    { id: "c3", title: "メインコース 1", page: "2", category: "東海", assignee: "尾田" }
  ]
};

// Undo / Redo スタック
let undoStack = [];
let redoStack = [];

document.addEventListener("DOMContentLoaded", () => {
  loadFromLocalStorage();
  initEvents();
  renderGrid();
});

function initEvents() {
  // プロジェクト名の変更
  document.getElementById("projectTitleWrapper").addEventListener("click", () => {
    const newTitle = prompt("新しいプロジェクト名を入力してください:", projectState.title);
    if (newTitle && newTitle.trim() !== "") {
      pushUndo();
      projectState.title = newTitle.trim();
      saveAndRender();
    }
  });

  document.getElementById("pageSelect").addEventListener("change", (e) => {
    pushUndo();
    projectState.totalPages = parseInt(e.target.value, 10);
    saveAndRender();
  });

  document.getElementById("bindingSelect").addEventListener("change", (e) => {
    pushUndo();
    projectState.binding = e.target.value;
    saveAndRender();
  });

  document.getElementById("addCardBtn").addEventListener("click", () => {
    const title = prompt("追加するコース・カード名を入力してください:", "新規コース");
    if (title) {
      pushUndo();
      const newCard = {
        id: "card_" + Date.now(),
        title: title,
        page: "枠外",
        category: "未設定",
        assignee: "未割り当て"
      };
      projectState.cards.push(newCard);
      saveAndRender();
    }
  });

  document.getElementById("undoBtn").addEventListener("click", () => executeUndo());
  document.getElementById("redoBtn").addEventListener("click", () => executeRedo());
}

function saveToLocalStorage() {
  localStorage.setItem("pagelayout_data", JSON.stringify(projectState));
}

function loadFromLocalStorage() {
  const saved = localStorage.getItem("pagelayout_data");
  if (saved) {
    try {
      projectState = JSON.parse(saved);
      document.getElementById("pageSelect").value = projectState.totalPages;
      document.getElementById("bindingSelect").value = projectState.binding;
    } catch (e) {
      console.error("保存データの読み込みに失敗しました", e);
    }
  }
}

function saveAndRender() {
  saveToLocalStorage();
  renderGrid();
}

function renderGrid() {
  document.getElementById("projectTitle").innerText = projectState.title || "📖 PageLayout";

  const grid = document.getElementById("daiwariGrid");
  const wakugaiGrid = document.getElementById("wakugaiGrid");
  const chushiGrid = document.getElementById("chushiGrid");

  grid.innerHTML = "";
  wakugaiGrid.innerHTML = "";
  chushiGrid.innerHTML = "";

  const total = projectState.totalPages;

  // H4 H1 表紙ペア
  createPairContainer(grid, "裏表紙(H4)", "表紙(H1)", "H4", "H1", "表紙・裏表紙");

  // 本文の見開きペア (1-2, 3-4, ...)
  const honbunCount = total - 2;
  for (let i = 1; i <= honbunCount; i += 2) {
    const leftP = String(i);
    const rightP = String(i + 1);
    createPairContainer(grid, `${leftP} P`, `${rightP} P`, leftP, rightP, `${leftP} - ${rightP} P（見開き）`);
  }

  // 枠外・中止エリアのドロップゾーン設定
  setupDropZone(wakugaiGrid, "枠外");
  setupDropZone(chushiGrid, "中止");

  projectState.cards.filter(c => c.page === "枠外").forEach(c => wakugaiGrid.appendChild(createCardElement(c)));
  projectState.cards.filter(c => c.page === "中止").forEach(c => chushiGrid.appendChild(createCardElement(c)));
  
  updateHistoryUI();
}

function createPairContainer(targetGrid, labelL, labelR, pageValL, pageValR, pairTitle) {
  const container = document.createElement("div");
  container.className = "pair-container";

  const header = document.createElement("div");
  header.className = "pair-header";
  header.innerText = pairTitle;

  const body = document.createElement("div");
  body.className = "pair-body";

  const isRightBinding = projectState.binding === "right";
  
  // 右開き・左開きでの左右配置順
  const pLeft = isRightBinding ? pageValR : pageValL;
  const pRight = isRightBinding ? pageValL : pageValR;
  const lLeft = isRightBinding ? labelR : labelL;
  const lRight = isRightBinding ? labelL : labelR;

  const boxLeft = createPageBox(pLeft, lLeft);
  const boxRight = createPageBox(pRight, lRight);

  body.appendChild(boxLeft);
  body.appendChild(boxRight);

  container.appendChild(header);
  container.appendChild(body);
  targetGrid.appendChild(container);
}

function createPageBox(pageNum, labelText) {
  const box = document.createElement("div");
  box.className = "page-box";
  box.innerHTML = `<div class="page-label">${labelText}</div>`;
  setupDropZone(box, pageNum);

  const matched = projectState.cards.filter(c => c.page === pageNum);
  matched.forEach(c => box.appendChild(createCardElement(c)));

  return box;
}

function createCardElement(card) {
  const el = document.createElement("div");
  el.className = "layout-card";
  el.draggable = true;
  el.id = card.id;

  el.innerHTML = `
    <span class="card-badge">${card.category || "未設定"}</span>
    <div class="card-title">${card.title}</div>
    ${card.assignee ? `<div class="card-footer">👤 ${card.assignee}</div>` : ""}
  `;

  el.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("text/plain", card.id);
  });

  return el;
}

function setupDropZone(element, pageNum) {
  element.setAttribute("data-page", pageNum);
  element.addEventListener("dragover", (e) => e.preventDefault());
  element.addEventListener("dragenter", () => element.classList.add("drag-over"));
  element.addEventListener("dragleave", () => element.classList.remove("drag-over"));
  element.addEventListener("drop", (e) => {
    e.preventDefault();
    element.classList.remove("drag-over");
    const cardId = e.dataTransfer.getData("text/plain");
    const card = projectState.cards.find(c => c.id === cardId);
    if (card && card.page !== pageNum) {
      pushUndo();
      card.page = pageNum;
      saveAndRender();
    }
  });
}

function pushUndo() {
  undoStack.push(JSON.stringify(projectState));
  if (undoStack.length > 10) undoStack.shift();
  redoStack = [];
  updateHistoryUI();
}

function executeUndo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.stringify(projectState));
  const previous = undoStack.pop();
  projectState = JSON.parse(previous);
  saveAndRender();
}

function executeRedo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.stringify(projectState));
  const next = redoStack.pop();
  projectState = JSON.parse(next);
  saveAndRender();
}

function updateHistoryUI() {
  document.getElementById("undoCount").innerText = undoStack.length;
  document.getElementById("redoCount").innerText = redoStack.length;
  document.getElementById("undoBtn").classList.toggle("active", undoStack.length > 0);
  document.getElementById("redoBtn").classList.toggle("active", redoStack.length > 0);
}
