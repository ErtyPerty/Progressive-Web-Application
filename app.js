const STORAGE_KEY = "studyPlannerTasks";

function getTasks() {
  const tasks = localStorage.getItem(STORAGE_KEY);
  return tasks ? JSON.parse(tasks) : [];
}

function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function getTaskIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getFilteredTasks() {
  const searchInput = document.getElementById("taskSearch");
  const activeFilter = document.querySelector(".filter-btn.active");
  const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : "";
  const filterValue = activeFilter ? activeFilter.dataset.filter : "all";

  return getTasks().filter((task) => {
    const matchesSearch =
      !searchTerm ||
      task.title.toLowerCase().includes(searchTerm) ||
      task.subject.toLowerCase().includes(searchTerm) ||
      (task.notes || "").toLowerCase().includes(searchTerm);

    const matchesFilter =
      filterValue === "all" ||
      (filterValue === "pending" && task.status === "pending") ||
      (filterValue === "completed" && task.status === "completed");

    return matchesSearch && matchesFilter;
  });
}

function renderTasks() {
  const taskList = document.getElementById("taskList");
  if (!taskList) return;

  const tasks = getFilteredTasks();

  if (tasks.length === 0) {
    taskList.innerHTML = `
      <div class="col-12">
        <div class="card border-0 shadow-sm">
          <div class="card-body p-4">
            <p class="empty-state mb-0">No tasks found.</p>
          </div>
        </div>
      </div>
    `;
    return;
  }

  taskList.innerHTML = tasks
    .map(
      (task) => `
        <div class="col-md-6 col-lg-4">
          <article class="task-card">
            <h3>${escapeHtml(task.title)}</h3>
            <p><strong>Subject:</strong> ${escapeHtml(task.subject)}</p>
            <p><strong>Due:</strong> ${escapeHtml(task.dueDate)}</p>
            <p><strong>Priority:</strong> ${escapeHtml(task.priority)}</p>
            <p><strong>Status:</strong> ${escapeHtml(task.status)}</p>
            ${task.notes ? `<p><strong>Notes:</strong> ${escapeHtml(task.notes)}</p>` : ""}
            <div class="task-actions">
              <a class="btn btn-outline-primary" href="task-form.html?id=${task.id}">Edit</a>
              <button class="btn btn-danger" type="button" data-delete-id="${task.id}">Delete</button>
            </div>
          </article>
        </div>
      `
    )
    .join("");

  document.querySelectorAll("[data-delete-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.deleteId;
      const updatedTasks = getTasks().filter((task) => task.id !== id);
      saveTasks(updatedTasks);
      renderTasks();
    });
  });
}

function setupTaskSearchAndFilters() {
  const searchInput = document.getElementById("taskSearch");
  if (searchInput) {
    searchInput.addEventListener("input", renderTasks);
  }

  const filterButtons = document.querySelectorAll(".filter-btn");
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");
      renderTasks();
    });
  });
}

function setupTaskForm() {
  const form = document.getElementById("taskForm");
  if (!form) return;

  const taskId = getTaskIdFromUrl();
  const tasks = getTasks();
  const existingTask = tasks.find((task) => task.id === taskId);

  const formTitle = document.getElementById("formTitle");
  const saveTaskBtn = document.getElementById("saveTaskBtn");
  const formMessage = document.getElementById("formMessage");

  if (existingTask) {
    if (formTitle) formTitle.textContent = "Edit Task";
    if (saveTaskBtn) saveTaskBtn.textContent = "Update Task";

    document.getElementById("taskId").value = existingTask.id;
    document.getElementById("title").value = existingTask.title;
    document.getElementById("subject").value = existingTask.subject;
    document.getElementById("dueDate").value = existingTask.dueDate;
    document.getElementById("priority").value = existingTask.priority;
    document.getElementById("status").value = existingTask.status;
    document.getElementById("notes").value = existingTask.notes || "";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const dueDate = document.getElementById("dueDate").value;
    const priority = document.getElementById("priority").value;
    const status = document.getElementById("status").value;
    const notes = document.getElementById("notes").value.trim();

    const newTask = {
      id: document.getElementById("taskId").value || crypto.randomUUID(),
      title,
      subject,
      dueDate,
      priority,
      status,
      notes
    };

    const currentTasks = getTasks();
    const taskIndex = currentTasks.findIndex((task) => task.id === newTask.id);

    if (taskIndex >= 0) {
      currentTasks[taskIndex] = newTask;
      if (formMessage) formMessage.textContent = "Task updated successfully.";
    } else {
      currentTasks.push(newTask);
      if (formMessage) formMessage.textContent = "Task saved successfully.";
    }

    saveTasks(currentTasks);

    setTimeout(() => {
      window.location.href = "tasks.html";
    }, 400);
  });
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/PWA/service-worker.js").catch((error) => {
        console.error("Service worker registration failed:", error);
      });
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderTasks();
  setupTaskSearchAndFilters();
  setupTaskForm();
  registerServiceWorker();
});