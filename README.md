# KanbanFlow Pro

Modern, production-quality **Kanban Task Manager Web App** built using only:

- HTML5
- CSS3
- Vanilla JavaScript (ES Modules)

No frameworks. No libraries. No build tools.

---

## Project Overview

KanbanFlow Pro is a Trello/Jira-inspired board application with a polished UI, modular architecture, drag-and-drop workflows, task filtering, keyboard shortcuts, and localStorage persistence.

Built as a portfolio-ready frontend project to showcase:

- clean UI engineering
- scalable vanilla JS code structure
- interaction-heavy UX patterns
- responsive design craftsmanship

---

## Features

### Core Board
- Default columns: Backlog, To Do, In Progress, Review, Completed
- Add / edit / delete custom columns
- Drag-drop column reordering
- Horizontal board scrolling

### Task Management
- Add / edit / delete / duplicate task
- Drag-drop tasks between columns
- Title, description, due date, tags, priority
- Assignee, checklist progress, color label
- Task counters per column
- Deadline warning indicators
- Bulk selection + bulk delete

### Productivity & UX
- Real-time search
- Filter by priority + status
- Sort support (due date / priority)
- Activity timeline
- Stats cards (total, completed, overdue, productivity score)
- Toast notifications
- Loading animation
- Empty states
- Confetti effect on completion

### Theme & Personalization
- Dark/light mode toggle
- Theme persistence in localStorage
- Particle animated background
- Daily quote widget

### Keyboard Shortcuts
- `N` → New task
- `F` → Focus search
- `D` → Toggle dark/light
- `Delete` → Delete selected tasks
- `Ctrl + S` / `Cmd + S` → Save board

---

## Folder Structure

```txt
project-root/
│
├── index.html
├── README.md
│
├── css/
│   ├── style.css
│   ├── animations.css
│   ├── responsive.css
│
├── js/
│   ├── app.js
│   ├── dragdrop.js
│   ├── storage.js
│   ├── ui.js
│   ├── filters.js
│   ├── shortcuts.js
│   ├── utils.js
│
├── assets/
│   ├── icons/
│   ├── images/
│
└── data/
    └── dummy-data.json