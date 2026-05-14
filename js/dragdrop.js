/**
 * Drag and drop for tasks + columns
 */
export function enableTaskDragDrop(boardEl, state, handlers) {
  let draggedTaskId = null;

  boardEl.addEventListener("dragstart", (e) => {
    const card = e.target.closest(".task-card");
    if (!card) return;
    draggedTaskId = card.dataset.taskId;
    card.classList.add("dragging");
  });

  boardEl.addEventListener("dragend", (e) => {
    const card = e.target.closest(".task-card");
    if (card) card.classList.remove("dragging");
    draggedTaskId = null;
  });

  boardEl.addEventListener("dragover", (e) => {
    const list = e.target.closest(".task-list");
    if (!list) return;
    e.preventDefault();
    list.classList.add("drop-highlight");
  });

  boardEl.addEventListener("dragleave", (e) => {
    const list = e.target.closest(".task-list");
    if (list) list.classList.remove("drop-highlight");
  });

  boardEl.addEventListener("drop", (e) => {
    const list = e.target.closest(".task-list");
    if (!list || !draggedTaskId) return;
    e.preventDefault();
    list.classList.remove("drop-highlight");

    const targetColumnId = list.dataset.columnId;
    handlers.onTaskDrop(draggedTaskId, targetColumnId);
  });
}

export function enableColumnDragDrop(boardEl, handlers) {
  let draggedColumnId = null;

  boardEl.addEventListener("dragstart", (e) => {
    const col = e.target.closest(".kanban-column");
    if (!col || !col.dataset.draggableColumn) return;
    draggedColumnId = col.dataset.columnId;
  });

  boardEl.addEventListener("dragover", (e) => {
    const col = e.target.closest(".kanban-column");
    if (!col || !draggedColumnId) return;
    e.preventDefault();
  });

  boardEl.addEventListener("drop", (e) => {
    const col = e.target.closest(".kanban-column");
    if (!col || !draggedColumnId) return;
    const targetColumnId = col.dataset.columnId;
    handlers.onColumnDrop(draggedColumnId, targetColumnId);
    draggedColumnId = null;
  });
}