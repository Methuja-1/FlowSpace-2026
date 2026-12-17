const STORE_KEY = "flowspace_2026_tasks_v1";
const THEME_KEY = "flowspace_2026_theme_v1";

// DOM
const themeSelect = document.getElementById("themeSelect");
const newTaskBtn = document.getElementById("newTaskBtn");
const cmdTriggerBtn = document.getElementById("cmdTriggerBtn");

const completionRateEl = document.getElementById("completionRate");
const progressBarEl = document.getElementById("progressBar");
const statusSummaryEl = document.getElementById("statusSummary");
const statTodoEl = document.getElementById("statTodo");
const statProgressEl = document.getElementById("statProgress");
const statDoneEl = document.getElementById("statDone");

const searchInput = document.getElementById("searchInput");
const tagFilter = document.getElementById("tagFilter");
const exportBtn = document.getElementById("exportBtn");
const importInput = document.getElementById("importInput");
const clearDoneBtn = document.getElementById("clearDoneBtn");

const zoneTodo = document.getElementById("zoneTodo");
const zoneProgress = document.getElementById("zoneProgress");
const zoneDone = document.getElementById("zoneDone");
const badgeTodo = document.getElementById("badgeTodo");
const badgeProgress = document.getElementById("badgeProgress");
const badgeDone = document.getElementById("badgeDone");

const taskModal = document.getElementById("taskModal");
const modalTitle = document.getElementById("modalTitle");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelBtn = document.getElementById("cancelBtn");
const taskForm = document.getElementById("taskForm");
const inputTitle = document.getElementById("inputTitle");
const inputTag = document.getElementById("inputTag");
const inputStage = document.getElementById("inputStage");
const inputPriority = document.getElementById("inputPriority");
const inputDue = document.getElementById("inputDue");
const inputNotes = document.getElementById("inputNotes");

const cmdOverlay = document.getElementById("cmdOverlay");
const cmdInput = document.getElementById("cmdInput");
const cmdList = document.getElementById("cmdList");

// State
let tasks = JSON.parse(localStorage.getItem(STORE_KEY)) || [
    {
        id: 1,
        title: "Deploy FlowSpace 2026 to GitHub Pages",
        tag: "Career",
        stage: "progress",
        priority: "high",
        due: "",
        notes: "Push HTML/CSS/JS files and verify mobile responsiveness."
    },
    {
        id: 2,
        title: "Try dragging this card to Shipped",
        tag: "UI/UX",
        stage: "todo",
        priority: "medium",
        due: "",
        notes: "Drag and drop works across all 3 columns."
    }
];
let editingId = null;
let draggedId = null;

// Theme
function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeSelect.value = theme;
    localStorage.setItem(THEME_KEY, theme);
}
applyTheme(localStorage.getItem(THEME_KEY) || "obsidian");
themeSelect.addEventListener("change", (e) => applyTheme(e.target.value));

function save() {
    localStorage.setItem(STORE_KEY, JSON.stringify(tasks));
}

function openTaskModal(task = null) {
    if (task) {
        editingId = task.id;
        modalTitle.textContent = "Edit Task";
        inputTitle.value = task.title;
        inputTag.value = task.tag || "Frontend";
        inputStage.value = task.stage || "todo";
        inputPriority.value = task.priority || "medium";
        inputDue.value = task.due || "";
        inputNotes.value = task.notes || "";
    } else {
        editingId = null;
        modalTitle.textContent = "Create Task";
        taskForm.reset();
        inputStage.value = "todo";
        inputPriority.value = "medium";
    }
    taskModal.classList.remove("hidden");
    inputTitle.focus();
}

function closeTaskModal() {
    editingId = null;
    taskModal.classList.add("hidden");
}

function openCmdPalette() {
    cmdOverlay.classList.remove("hidden");
    cmdInput.value = "";
    filterCommands("");
    cmdInput.focus();
}

function closeCmdPalette() {
    cmdOverlay.classList.add("hidden");
}

function filterCommands(query) {
    const q = query.toLowerCase();
    cmdList.querySelectorAll("li").forEach((li) => {
        li.style.display = li.textContent.toLowerCase().includes(q) ? "block" : "none";
    });
}

function runCommand(action) {
    closeCmdPalette();
    if (action === "new") openTaskModal();
    if (action === "theme-obsidian") applyTheme("obsidian");
    if (action === "theme-aurora") applyTheme("aurora");
    if (action === "theme-paper") applyTheme("paper");
    if (action === "export") exportWorkspace();
    if (action === "clear-done") clearShipped();
}

function exportWorkspace() {
    const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "flowspace-2026-backup.json";
    a.click();
    URL.revokeObjectURL(url);
}

function clearShipped() {
    tasks = tasks.filter((t) => t.stage !== "done");
    save();
    render();
}

function updateStats() {
    const todo = tasks.filter((t) => t.stage === "todo").length;
    const prog = tasks.filter((t) => t.stage === "progress").length;
    const done = tasks.filter((t) => t.stage === "done").length;
    const total = tasks.length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);

    statTodoEl.textContent = String(todo);
    statProgressEl.textContent = String(prog);
    statDoneEl.textContent = String(done);
    completionRateEl.textContent = `${pct}%`;
    progressBarEl.style.width = `${pct}%`;
    statusSummaryEl.textContent = `${done} completed out of ${total} total tasks`;
}

function createCard(task) {
    const el = document.createElement("article");
    el.className = "card";
    el.draggable = true;
    el.dataset.id = String(task.id);

    el.addEventListener("dragstart", () => {
        draggedId = task.id;
        el.classList.add("dragging");
    });

    el.addEventListener("dragend", () => {
        draggedId = null;
        el.classList.remove("dragging");
    });

    const top = document.createElement("div");
    top.className = "card-top";
    top.innerHTML = `
    <span class="tag-chip">${task.tag || "General"}</span>
    <span class="prio-dot prio-${task.priority || "medium"}">${task.priority || "medium"}</span>
  `;

    const title = document.createElement("h3");
    title.textContent = task.title;

    el.appendChild(top);
    el.appendChild(title);

    if (task.notes) {
        const notes = document.createElement("p");
        notes.className = "card-notes";
        notes.textContent = task.notes;
        el.appendChild(notes);
    }

    const foot = document.createElement("div");
    foot.className = "card-foot";

    const due = document.createElement("span");
    due.textContent = task.due ? `Due ${task.due}` : "No deadline";

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "card-btn";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => openTaskModal(task));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "card-btn del";
    delBtn.textContent = "Del";
    delBtn.addEventListener("click", () => {
        tasks = tasks.filter((t) => t.id !== task.id);
        save();
        render();
    });

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);
    foot.appendChild(due);
    foot.appendChild(actions);
    el.appendChild(foot);

    return el;
}

function render() {
    updateStats();

    const q = searchInput.value.trim().toLowerCase();
    const tag = tagFilter.value;

    const filtered = tasks.filter((t) => {
        const tagOk = tag === "all" || t.tag === tag;
        const textOk =
            !q ||
            (t.title || "").toLowerCase().includes(q) ||
            (t.tag || "").toLowerCase().includes(q) ||
            (t.notes || "").toLowerCase().includes(q);
        return tagOk && textOk;
    });

    const groups = {
        todo: filtered.filter((t) => t.stage === "todo"),
        progress: filtered.filter((t) => t.stage === "progress"),
        done: filtered.filter((t) => t.stage === "done")
    };

    badgeTodo.textContent = String(groups.todo.length);
    badgeProgress.textContent = String(groups.progress.length);
    badgeDone.textContent = String(groups.done.length);

    [
        { zone: zoneTodo, items: groups.todo, empty: "Drop tasks here" },
        { zone: zoneProgress, items: groups.progress, empty: "Drag active work here" },
        { zone: zoneDone, items: groups.done, empty: "Shipped items appear here" }
    ].forEach(({ zone, items, empty }) => {
        zone.innerHTML = "";
        if (!items.length) {
            const div = document.createElement("div");
            div.className = "empty-col";
            div.textContent = empty;
            zone.appendChild(div);
        } else {
            items.forEach((task) => zone.appendChild(createCard(task)));
        }
    });
}

// Drag & Drop Zones
[zoneTodo, zoneProgress, zoneDone].forEach((zone) => {
    zone.addEventListener("dragover", (e) => {
        e.preventDefault();
        zone.classList.add("drag-over");
    });

    zone.addEventListener("dragleave", () => {
        zone.classList.remove("drag-over");
    });

    zone.addEventListener("drop", (e) => {
        e.preventDefault();
        zone.classList.remove("drag-over");
        if (draggedId === null) return;
        const task = tasks.find((t) => t.id === draggedId);
        if (!task) return;
        task.stage = zone.dataset.stage;
        save();
        render();
    });
});

// Events
newTaskBtn.addEventListener("click", () => openTaskModal());
closeModalBtn.addEventListener("click", closeTaskModal);
cancelBtn.addEventListener("click", closeTaskModal);
taskModal.addEventListener("click", (e) => {
    if (e.target === taskModal) closeTaskModal();
});

cmdTriggerBtn.addEventListener("click", openCmdPalette);
cmdOverlay.addEventListener("click", (e) => {
    if (e.target === cmdOverlay) closeCmdPalette();
});
cmdInput.addEventListener("input", (e) => filterCommands(e.target.value));
cmdList.querySelectorAll("li").forEach((li) => {
    li.addEventListener("click", () => runCommand(li.dataset.action));
});

taskForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = inputTitle.value.trim();
    if (!title) return;

    const payload = {
        title,
        tag: inputTag.value,
        stage: inputStage.value,
        priority: inputPriority.value,
        due: inputDue.value || "",
        notes: inputNotes.value.trim()
    };

    if (editingId !== null) {
        tasks = tasks.map((t) => (t.id === editingId ? { ...t, ...payload } : t));
    } else {
        tasks.unshift({ id: Date.now(), ...payload });
    }

    save();
    closeTaskModal();
    render();
});

searchInput.addEventListener("input", render);
tagFilter.addEventListener("change", render);
exportBtn.addEventListener("click", exportWorkspace);
clearDoneBtn.addEventListener("click", clearShipped);

importInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        try {
            const parsed = JSON.parse(reader.result);
            if (!Array.isArray(parsed)) throw new Error("Invalid");
            tasks = parsed;
            save();
            render();
        } catch {
            alert("Invalid JSON backup file.");
        }
    };
    reader.readAsText(file);
    e.target.value = "";
});

// Keyboard Shortcuts
document.addEventListener("keydown", (e) => {
    const isTyping = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName);

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (cmdOverlay.classList.contains("hidden")) openCmdPalette();
        else closeCmdPalette();
    } else if (e.key === "Escape") {
        closeTaskModal();
        closeCmdPalette();
    } else if (!isTyping && e.key.toLowerCase() === "n") {
        e.preventDefault();
        openTaskModal();
    }
});

render();