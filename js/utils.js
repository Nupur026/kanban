export const uid = () => `${Date.now()}_${Math.random().toString(16).slice(2)}`;

export const formatDate = (dateStr) => {
  if (!dateStr) return "No due date";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "Invalid date";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
};

export const isOverdue = (dateStr) => {
  if (!dateStr) return false;
  const today = new Date();
  today.setHours(0,0,0,0);
  const due = new Date(dateStr);
  return due < today;
};

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export const debounce = (fn, delay = 250) => {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), delay);
  };
};

export const todayISO = () => new Date().toISOString().slice(0, 10);