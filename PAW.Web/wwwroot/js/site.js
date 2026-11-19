const EXCHANGE_RATE_URL = "https://api.hacienda.go.cr/indicadores/tc";
const EXCHANGE_RATE_CACHE_KEY = "paw.exchangeRate";
const EXCHANGE_RATE_CACHE_MINUTES = 30;
const TASKS_API_URL = "http://localhost:5045/tasks";

document.addEventListener("DOMContentLoaded", () => {
    initializeExchangeRate();
    initializeTasksPage();
});

function initializeExchangeRate() {
    const card = document.getElementById("exchange-rate-card");
    if (!card) return;
    document.getElementById("exchange-rate-refresh")
        ?.addEventListener("click", () => loadExchangeRate(true));
    loadExchangeRate();
}

async function loadExchangeRate(forceRefresh = false) {
    try {
        if (!forceRefresh) {
            const cached = readExchangeRateCache();
            if (cached) {
                renderExchangeRate(cached.data, true);
                return cached.data;
            }
        }

        setExchangeRateMessage("Actualizando...");
        const response = await fetch(EXCHANGE_RATE_URL, {
            headers: { "Accept": "application/json" }
        });
        if (!response.ok) throw new Error(`La API respondió ${response.status}`);

        const data = await response.json();
        localStorage.setItem(EXCHANGE_RATE_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data }));
        renderExchangeRate(data, false);
        return data;
    } catch (error) {
        console.error("No fue posible cargar el tipo de cambio.", error);
        const staleCache = readExchangeRateCache(true);
        if (staleCache) {
            renderExchangeRate(staleCache.data, true);
            return staleCache.data;
        }
        setExchangeRateMessage("No disponible");
        return null;
    }
}

function readExchangeRateCache(allowExpired = false) {
    const raw = localStorage.getItem(EXCHANGE_RATE_CACHE_KEY);
    if (!raw) return null;
    try {
        const cached = JSON.parse(raw);
        const maxAge = EXCHANGE_RATE_CACHE_MINUTES * 60 * 1000;
        if (!allowExpired && Date.now() - cached.savedAt > maxAge) return null;
        return cached;
    } catch {
        localStorage.removeItem(EXCHANGE_RATE_CACHE_KEY);
        return null;
    }
}

function renderExchangeRate(data, fromCache) {
    const content = document.getElementById("exchange-rate-content");
    const date = document.getElementById("exchange-rate-date");
    if (!content || !date) return;
    content.innerHTML = `
        <div><span>Compra USD</span><strong>₡${formatAmount(data.dolar.compra.valor)}</strong></div>
        <div><span>Venta USD</span><strong>₡${formatAmount(data.dolar.venta.valor)}</strong></div>
        <div><span>Euro</span><strong>₡${formatAmount(data.euro.colones)}</strong></div>`;
    date.textContent = `${new Date().toLocaleString("es-CR")}${fromCache ? " · caché" : ""}`;
}

function setExchangeRateMessage(message) {
    const content = document.getElementById("exchange-rate-content");
    if (content) content.textContent = message;
}

function formatAmount(value) {
    return Number(value).toLocaleString("es-CR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function initializeTasksPage() {
    const form = document.getElementById("task-form");
    if (!form) return;
    form.addEventListener("submit", saveTask);
    document.getElementById("task-cancel")?.addEventListener("click", resetTaskForm);
    loadTasks();
}

async function loadTasks() {
    const tableBody = document.getElementById("tasks-body");
    try {
        const response = await fetch(TASKS_API_URL);
        if (!response.ok) throw new Error(`La API respondió ${response.status}`);
        const tasks = await response.json();
        tableBody.innerHTML = tasks.length
            ? tasks.map(taskRow).join("")
            : '<tr><td colspan="4" class="text-center text-muted">No hay tareas.</td></tr>';
    } catch (error) {
        console.error(error);
        tableBody.innerHTML = '<tr><td colspan="4" class="text-center text-danger">Inicie PAW.MinimalAPI en el puerto 5045.</td></tr>';
    }
}

function taskRow(task) {
    const encodedTitle = encodeURIComponent(task.title);
    return `<tr>
        <td>${task.id}</td><td>${escapeHtml(task.title)}</td>
        <td>${task.isCompleted ? "Completada" : "Pendiente"}</td>
        <td class="text-end">
            <button class="btn btn-sm btn-outline-primary" onclick="editTask(${task.id}, '${encodedTitle}', ${task.isCompleted})">Editar</button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteTask(${task.id})">Eliminar</button>
        </td></tr>`;
}

async function saveTask(event) {
    event.preventDefault();
    const id = Number(document.getElementById("task-id").value || 0);
    const task = { id, title: document.getElementById("task-title").value.trim(), isCompleted: document.getElementById("task-completed").checked };
    if (!task.title) return;
    const response = await fetch(id ? `${TASKS_API_URL}/${id}` : TASKS_API_URL, {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task)
    });
    if (!response.ok) return alert("No fue posible guardar la tarea.");
    resetTaskForm();
    await loadTasks();
}

function editTask(id, encodedTitle, isCompleted) {
    document.getElementById("task-id").value = id;
    document.getElementById("task-title").value = decodeURIComponent(encodedTitle);
    document.getElementById("task-completed").checked = isCompleted;
    document.getElementById("task-submit").textContent = "Actualizar";
    document.getElementById("task-cancel").classList.remove("d-none");
}

async function deleteTask(id) {
    if (!confirm("¿Eliminar esta tarea?")) return;
    const response = await fetch(`${TASKS_API_URL}/${id}`, { method: "DELETE" });
    if (response.ok) await loadTasks();
}

function resetTaskForm() {
    document.getElementById("task-form").reset();
    document.getElementById("task-id").value = "";
    document.getElementById("task-submit").textContent = "Agregar";
    document.getElementById("task-cancel").classList.add("d-none");
}

function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value;
    return element.innerHTML;
}
