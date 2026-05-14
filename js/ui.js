import { formatDate, isOverdue } from "./utils.js";
import { overdueCount } from "./filters.js";

export function renderBoard(state, refs, handlers) {
  const { boardEl, statusFilterEl } = refs;
  boardEl.innerHTML = "";

  // update status filter options
  statusFilterEl.innerHTML = `<option value="all">All Status</option>`;
  state.columns.forEach(c => {
    statusFilterEl.insertAdjacentHTML("beforeend", `<option value="${c.id}">${c.title}</option>`);
  });
  statusFilterEl.value = state.filters.status;

  state.columns.forEach((column) => {
    const tasks = state.tasks.filter((t) => t.columnId === column.id);
    const columnEl = document.createElement("article");
    columnEl.className = "kanban-column glass";
    columnEl.dataset.columnId = column.id;
    columnEl.dataset.draggableColumn = "1";
    columnEl.draggable = true;

    columnEl.innerHTML = `
      <div class="column-header">
        <div class="column-title-wrap">
          <h3>${column.title}</h3>
          <span class="counter">${tasks.length}</span>
        </div>
        <div>
          <button class="icon-btn" data-action="add-task" data-column-id="${column.id}">＋</button>
          <button class="icon-btn" data-action="edit-column" data-column-id="${column.id}">✎</button>
          <button class="icon-btn" data-action="delete-column" data-column-id="${column.id}">🗑</button>
        </div>
      </div>
      <div class="task-list" data-column-id="${column.id}"></div>
    `;

    const listEl = columnEl.querySelector(".task-list");

    if (!tasks.length) {
      listEl.innerHTML = `<div class="task-card"><em>No tasks. Add one ✨</em></div>`;
    } else {
      tasks.forEach(task => {
        const overdue = isOverdue(task.dueDate) && task.columnId !== "completed";
        const card = document.createElement("article");
        card.className = "task-card";
        card.draggable = true;
        card.dataset.taskId = task.id;
        card.dataset.taskColor = task.color || "#7c5cff";

        card.innerHTML = `
          <div class="task-top">
            <h4 class="task-title">${task.title}</h4>
            <input type="checkbox" class="task-select" data-task-id="${task.id}" ${state.selectedTaskIds.includes(task.id) ? "checked" : ""}/>
          </div>
          <p class="task-meta">${task.description || ""}</p>

          <div class="task-meta">
            <span class="priority ${task.priority}">${task.priority.toUpperCase()}</span>
            • Due: <span class="${overdue ? "deadline-warning" : ""}">${formatDate(task.dueDate)}</span>
          </div>

          <div class="task-tags">
            ${task.tags.map(tag => `<span class="tag">#${tag}</span>`).join("")}
          </div>

          <div class="checkline">
            <div class="checkfill" style="width:${task.checklistProgress || 0}%"></div>
          </div>

          <div class="task-actions">
            <button class="icon-btn" data-action="edit-task" data-task-id="${task.id}">Edit</button>
            <button class="icon-btn" data-action="duplicate-task" data-task-id="${task.id}">Copy</button>
            <button class="icon-btn" data-action="delete-task" data-task-id="${task.id}">Delete</button>
          </div>
        `;
        card.style.borderLeft = `4px solid ${task.color || "#7c5cff"}`;
        listEl.appendChild(card);
      });
    }

    boardEl.appendChild(columnEl);
  });

  // single delegated click handler
  boardEl.onclick = (e) => handlers.onBoardClick(e);
  boardEl.onchange = (e) => handlers.onBoardChange(e);
}

export function renderStats(state, refs) {
  const total = state.tasks.length;
  const completed = state.tasks.filter(t => t.columnId === "completed").length;
  const overdue = overdueCount(state.tasks);
  const score = total ? Math.round((completed / total) * 100) : 0;

  refs.statTotal.textContent = String(total);
  refs.statCompleted.textContent = String(completed);
  refs.statOverdue.textContent = String(overdue);
  refs.statScore.textContent = `${score}%`;
}

export function renderActivity(state, activityListEl) {
  activityListEl.innerHTML = "";
  state.activity.slice(0, 12).forEach(a => {
    const li = document.createElement("li");
    li.textContent = `${a.time} — ${a.text}`;
    activityListEl.appendChild(li);
  });
}

export function showToast(container, message, type = "info") {
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    setTimeout(() => el.remove(), 250);
  }, 2200);
}

export function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
}