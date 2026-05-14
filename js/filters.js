export function applyFilters(tasks, filters) {
  const { search, priority, status } = filters;

  return tasks.filter((task) => {
    if (search) {
      const term = search.toLowerCase();
      const haystack = [
        task.title,
        task.description,
        task.assignee,
        ...(task.tags || [])
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(term)) return false;
    }

    if (priority && priority !== "all" && task.priority !== priority) {
      return false;
    }

    if (status && status !== "all" && task.columnId !== status) {
      return false;
    }

    return true;
  });
}

export function sortTasks(tasks, sortKey) {
  return [...tasks].sort((a, b) => {
    const dueA = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
    const dueB = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;

    switch (sortKey) {
      case "dueDesc":
        return dueB - dueA;
      case "titleAsc":
        return a.title.localeCompare(b.title);
      case "titleDesc":
        return b.title.localeCompare(a.title);
      case "priorityAsc":
        return a.priority.localeCompare(b.priority);
      case "priorityDesc":
        return b.priority.localeCompare(a.priority);
      default:
        return dueA - dueB;
    }
  });
}

export function overdueCount(tasks) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return tasks.filter((task) => {
    if (!task.dueDate) return false;
    const due = new Date(task.dueDate);
    return due < today && task.columnId !== "completed";
  }).length;
}