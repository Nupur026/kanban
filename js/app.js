import { uid, debounce, todayISO } from "./utils.js";
import { loadState, saveState } from "./storage.js";
import { applyFilters, sortTasks } from "./filters.js";
import { renderBoard, renderStats, renderActivity, showToast, setTheme } from "./ui.js";
import { enableTaskDragDrop, enableColumnDragDrop } from "./dragdrop.js";
import { initShortcuts } from "./shortcuts.js";

// --------------------------
// Initial State
// --------------------------
const defaultState = {
  theme: "dark",
  columns: [
    { id: "backlog", title: "Backlog" },
    { id: "todo", title: "To Do" },
    { id: "inprogress", title: "In Progress" },
    { id: "review", title: "Review" },
    { id: "completed", title: "Completed" }
  ],
  tasks: [],
  filters: {
    search: "",
    priority: "all",
    status: "all",
    sort: "dueAsc"
  },
  selectedTaskIds: [],
  activity: [],
  deletedTaskBuffer: null
};

const saved = loadState();
const state = saved ? { ...defaultState, ...saved } : defaultState;

// --------------------------
// Refs
// --------------------------
const refs = {
  boardEl: document.getElementById("board"),
  statusFilterEl: document.getElementById("statusFilter"),
  priorityFilterEl: document.getElementById("priorityFilter"),
  searchInput: document.getElementById("searchInput"),
  toast: document.getElementById("toastContainer"),
  statTotal: document.getElementById("statTotal"),
  statCompleted: document.getElementById("statCompleted"),
  statOverdue: document.getElementById("statOverdue"),
  statScore: document.getElementById("statScore"),
  activityList: document.getElementById("activityList"),
  taskModal: document.getElementById("taskModal"),
  taskForm: document.getElementById("taskForm"),
  shortcutsModal: document.getElementById("shortcutsModal"),
  sidebar: document.getElementById("sidebar"),
  loader: document.getElementById("loader")
};

// Task modal fields
const f = {
  taskId: document.getElementById("taskId"),
  taskColumnId: document.getElementById("taskColumnId"),
  taskTitle: document.getElementById("taskTitle"),
  taskDescription: document.getElementById("taskDescription"),
  taskPriority: document.getElementById("taskPriority"),
  taskDueDate: document.getElementById("taskDueDate"),
  taskTags: document.getElementById("taskTags"),
  taskAssignee: document.getElementById("taskAssignee"),
  taskChecklist: document.getElementById("taskChecklist"),
  taskColor: document.getElementById("taskColor"),
  taskModalTitle: document.getElementById("taskModalTitle")
};

// --------------------------
// Init
// --------------------------
initParticles();
initQuote();
setTheme(state.theme);
render();

window.addEventListener("load", () => {
  setTimeout(() => refs.loader.classList.add("hide"), 700);
});

enableTaskDragDrop(refs.boardEl, state, {
  onTaskDrop: (taskId, columnId) => {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;
    task.columnId = columnId;
    addActivity(`Moved "${task.title}" to ${getColumnTitle(columnId)}`);
    if (columnId === "completed") confettiBurst();
    persistAndRender("Task moved", "info");
  }
});

enableColumnDragDrop(refs.boardEl, {
  onColumnDrop: (draggedId, targetId) => {
    const from = state.columns.findIndex(c => c.id === draggedId);
    const to = state.columns.findIndex(c => c.id === targetId);
    if (from < 0 || to < 0 || from === to) return;
    const [item] = state.columns.splice(from, 1);
    state.columns.splice(to, 0, item);
    addActivity(`Reordered columns`);
    persistAndRender("Column reordered", "info");
  }
});

initShortcuts({
  onNewTask: () => openTaskModal("todo"),
  onFocusSearch: () => refs.searchInput.focus(),
  onToggleTheme: () => toggleTheme(),
  onDeleteSelected: () => bulkDeleteSelected(),
  onSave: () => {
    saveState(state);
    showToast(refs.toast, "Board saved", "success");
  }
});

// --------------------------
// Events
// --------------------------
document.getElementById("themeToggle").addEventListener("click", toggleTheme);
document.getElementById("saveBoardBtn").addEventListener("click", () => persistAndRender("Board saved", "success"));
document.getElementById("addColumnBtn").addEventListener("click", addColumn);
document.getElementById("bulkDeleteBtn").addEventListener("click", bulkDeleteSelected);
document.getElementById("fabNewTask").addEventListener("click", () => openTaskModal("todo"));

document.getElementById("mobileSidebarToggle").addEventListener("click", () => {
  refs.sidebar.classList.toggle("open");
});

document.getElementById("shortcutsBtn").addEventListener("click", () => refs.shortcutsModal.showModal());
document.getElementById("closeShortcutsBtn").addEventListener("click", () => refs.shortcutsModal.close());

document.getElementById("cancelTaskBtn").addEventListener("click", () => refs.taskModal.close());

refs.searchInput.addEventListener("input", debounce((e) => {
  state.filters.search = e.target.value.trim().toLowerCase();
  render();
}, 150));

refs.priorityFilterEl.addEventListener("change", (e) => {
  state.filters.priority = e.target.value;
  render();
});

refs.statusFilterEl.addEventListener("change", (e) => {
  state.filters.status = e.target.value;
  render();
});

refs.taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const id = f.taskId.value || uid();
  const columnId = f.taskColumnId.value || "todo";
  const payload = {
    id,
    columnId,
    title: f.taskTitle.value.trim(),
    description: f.taskDescription.value.trim(),
    priority: f.taskPriority.value,
    dueDate: f.taskDueDate.value,
    tags: f.taskTags.value.split(",").map(t => t.trim()).filter(Boolean),
    assignee: f.taskAssignee.value.trim() || "Unassigned",
    checklistProgress: Number(f.taskChecklist.value) || 0,
    createdAt: todayISO(),
    color: f.taskColor.value
  };

  const exists = state.tasks.find(t => t.id === id);
  if (exists) {
    Object.assign(exists, payload);
    addActivity(`Updated task "${exists.title}"`);
    persistAndRender("Task updated", "success");
  } else {
    state.tasks.push(payload);
    addActivity(`Added task "${payload.title}"`);
    persistAndRender("Task created", "success");
  }

  refs.taskModal.close();
});

// --------------------------
// UI handlers from ui.js
// --------------------------
function onBoardClick(e) {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;

  const action = btn.dataset.action;
  if (action === "add-task") openTaskModal(btn.dataset.columnId);
  if (action === "edit-column") editColumn(btn.dataset.columnId);
  if (action === "delete-column") deleteColumn(btn.dataset.columnId);

  if (action === "edit-task") editTask(btn.dataset.taskId);
  if (action === "duplicate-task") duplicateTask(btn.dataset.taskId);
  if (action === "delete-task") deleteTask(btn.dataset.taskId);
}

function onBoardChange(e) {
  const cb = e.target.closest(".task-select");
  if (!cb) return;
  const id = cb.dataset.taskId;
  if (cb.checked) {
    if (!state.selectedTaskIds.includes(id)) state.selectedTaskIds.push(id);
  } else {
    state.selectedTaskIds = state.selectedTaskIds.filter(x => x !== id);
  }
}

// --------------------------
// Functions
// --------------------------
function render() {
  // filtered + sorted applied before render
  const visible = applyFilters(state.tasks, state.filters);
  const sorted = sortTasks(visible, state.filters.sort);

  // Create a temporary state for rendering filtered tasks only
  const viewState = {
    ...state,
    tasks: sorted
  };

  renderBoard(viewState, refs, { onBoardClick, onBoardChange });
  renderStats(state, refs);
  renderActivity(state, refs.activityList);
}

function persistAndRender(msg = "", type = "info") {
  saveState(state);
  render();
  if (msg) showToast(refs.toast, msg, type);
}

function toggleTheme() {
  state.theme = state.theme === "dark" ? "light" : "dark";
  setTheme(state.theme);
  addActivity(`Theme changed to ${state.theme}`);
  persistAndRender(`Theme: ${state.theme}`, "info");
}

function addColumn() {
  const name = prompt("Column name?");
  if (!name) return;
  state.columns.push({ id: uid(), title: name.trim() });
  addActivity(`Added column "${name.trim()}"`);
  persistAndRender("Column added", "success");
}

function editColumn(columnId) {
  const col = state.columns.find(c => c.id === columnId);
  if (!col) return;
  const name = prompt("Edit column name", col.title);
  if (!name) return;
  col.title = name.trim();
  addActivity(`Renamed column to "${col.title}"`);
  persistAndRender("Column updated", "success");
}

function deleteColumn(columnId) {
  if (["backlog", "todo", "inprogress", "review", "completed"].includes(columnId)) {
    showToast(refs.toast, "Default columns cannot be deleted", "warn");
    return;
  }
  const hasTasks = state.tasks.some(t => t.columnId === columnId);
  if (hasTasks && !confirm("Column has tasks. Delete anyway?")) return;

  state.tasks = state.tasks.filter(t => t.columnId !== columnId);
  state.columns = state.columns.filter(c => c.id !== columnId);
  addActivity("Deleted column");
  persistAndRender("Column deleted", "warn");
}

function openTaskModal(columnId = "todo") {
  refs.taskForm.reset();
  f.taskId.value = "";
  f.taskColumnId.value = columnId;
  f.taskChecklist.value = 0;
  f.taskColor.value = "#7c5cff";
  f.taskModalTitle.textContent = "New Task";
  refs.taskModal.showModal();
}

function editTask(taskId) {
  const t = state.tasks.find(x => x.id === taskId);
  if (!t) return;
  f.taskId.value = t.id;
  f.taskColumnId.value = t.columnId;
  f.taskTitle.value = t.title;
  f.taskDescription.value = t.description || "";
  f.taskPriority.value = t.priority;
  f.taskDueDate.value = t.dueDate || "";
  f.taskTags.value = (t.tags || []).join(", ");
  f.taskAssignee.value = t.assignee || "";
  f.taskChecklist.value = t.checklistProgress || 0;
  f.taskColor.value = t.color || "#7c5cff";
  f.taskModalTitle.textContent = "Edit Task";
  refs.taskModal.showModal();
}

function deleteTask(taskId) {
  const idx = state.tasks.findIndex(t => t.id === taskId);
  if (idx < 0) return;
  const [removed] = state.tasks.splice(idx, 1);
  state.deletedTaskBuffer = removed;
  addActivity(`Deleted task "${removed.title}"`);
  persistAndRender("Task deleted (Undo available for 5s)", "warn");

  setTimeout(() => {
    state.deletedTaskBuffer = null;
  }, 5000);
}

function duplicateTask(taskId) {
  const t = state.tasks.find(x => x.id === taskId);
  if (!t) return;
  const clone = { ...t, id: uid(), title: `${t.title} (Copy)`, createdAt: todayISO() };
  state.tasks.push(clone);
  addActivity(`Duplicated "${t.title}"`);
  persistAndRender("Task duplicated", "success");
}

function bulkDeleteSelected() {
  if (!state.selectedTaskIds.length) {
    showToast(refs.toast, "No selected tasks", "warn");
    return;
  }
  const selected = new Set(state.selectedTaskIds);
  const count = state.tasks.filter(t => selected.has(t.id)).length;
  state.tasks = state.tasks.filter(t => !selected.has(t.id));
  state.selectedTaskIds = [];
  addActivity(`Bulk deleted ${count} tasks`);
  persistAndRender(`${count} task(s) deleted`, "warn");
}

function addActivity(text) {
  state.activity.unshift({ time: new Date().toLocaleTimeString(), text });
  state.activity = state.activity.slice(0, 40);
}

function getColumnTitle(id) {
  return state.columns.find(c => c.id === id)?.title || id;
}

function initQuote() {
  const quotes = [
    "Done is better than perfect.",
    "Small progress is still progress.",
    "Focus on impact, not just activity.",
    "Consistency compounds over time."
  ];
  document.getElementById("dailyQuote").textContent =
    quotes[new Date().getDate() % quotes.length];
}

function initParticles() {
  const parent = document.getElementById("particles");
  for (let i = 0; i < 32; i++) {
    const p = document.createElement("span");
    p.className = "particle";
    p.style.left = `${Math.random() * 100}%`;
    p.style.top = `${Math.random() * 100}%`;
    p.style.opacity = `${0.2 + Math.random() * 0.5}`;
    p.style.animation = `float ${6 + Math.random() * 8}s linear infinite`;
    parent.appendChild(p);
  }
}

function confettiBurst() {
  // lightweight confetti using emojis
  const emojis = ["🎉", "✨", "🎊"];
  for (let i = 0; i < 10; i++) {
    const el = document.createElement("div");
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    Object.assign(el.style, {
      position: "fixed",
      left: `${40 + Math.random() * 20}%`,
      top: `${40 + Math.random() * 20}%`,
      zIndex: 9999,
      fontSize: "20px",
      pointerEvents: "none",
      transition: "all .9s ease",
      transform: "translateY(0)"
    });
    document.body.appendChild(el);
    requestAnimationFrame(() => {
      el.style.transform = `translate(${(Math.random() - .5) * 160}px, -140px)`;
      el.style.opacity = "0";
    });
    setTimeout(() => el.remove(), 950);
  }
}

// expose undo in devtools if needed
window.undoDeleteTask = function undoDeleteTask() {
  if (!state.deletedTaskBuffer) return;
  state.tasks.push(state.deletedTaskBuffer);
  addActivity(`Restored "${state.deletedTaskBuffer.title}"`);
  state.deletedTaskBuffer = null;
  persistAndRender("Task restored", "success");
};