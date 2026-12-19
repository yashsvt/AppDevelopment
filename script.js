const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const list = document.querySelector("#task-list");
const template = document.querySelector("#task-template");
const count = document.querySelector("#task-count");
const emptyState = document.querySelector("#empty-state");
const themeToggle = document.querySelector("#theme-toggle");

const savedTasks = JSON.parse(localStorage.getItem("taskflow.tasks") || "[]");
const savedTheme = localStorage.getItem("taskflow.theme");

let tasks = Array.isArray(savedTasks) ? savedTasks : [];

function saveTasks() {
  localStorage.setItem("taskflow.tasks", JSON.stringify(tasks));
}

function updateCount() {
  const remaining = tasks.filter((task) => !task.completed).length;
  count.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} left`;
  emptyState.hidden = tasks.length > 0;
}

function renderTasks() {
  list.replaceChildren();

  tasks.forEach((task) => {
    const fragment = template.content.cloneNode(true);
    const item = fragment.querySelector(".task-item");
    const title = fragment.querySelector(".task-title");
    const check = fragment.querySelector(".task-check");
    const remove = fragment.querySelector(".task-delete");

    item.dataset.id = task.id;
    item.classList.toggle("completed", task.completed);
    title.textContent = task.title;
    check.setAttribute(
      "aria-label",
      task.completed ? `Mark "${task.title}" incomplete` : `Mark "${task.title}" complete`,
    );

    check.addEventListener("click", () => {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
    });

    remove.addEventListener("click", () => {
      tasks = tasks.filter((candidate) => candidate.id !== task.id);
      saveTasks();
      renderTasks();
    });

    list.append(fragment);
  });

  updateCount();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = input.value.trim();
  if (!title) return;

  tasks.unshift({
    id: crypto.randomUUID(),
    title,
    completed: false,
  });

  input.value = "";
  saveTasks();
  renderTasks();
  input.focus();
});

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("taskflow.theme", theme);
  themeToggle.setAttribute(
    "aria-label",
    theme === "dark" ? "Switch to light theme" : "Switch to dark theme",
  );
}

const preferredTheme =
  savedTheme || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
applyTheme(preferredTheme);

themeToggle.addEventListener("click", () => {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});

renderTasks();
