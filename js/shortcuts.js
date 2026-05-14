export function initShortcuts({ onNewTask, onFocusSearch, onToggleTheme, onDeleteSelected, onSave }) {
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea, select")) return;

    const key = e.key.toLowerCase();

    if (key === "n") onNewTask();
    if (key === "f") {
      e.preventDefault();
      onFocusSearch();
    }
    if (key === "d") onToggleTheme();
    if (key === "delete") onDeleteSelected();

    if ((e.ctrlKey || e.metaKey) && key === "s") {
      e.preventDefault();
      onSave();
    }
  });
}