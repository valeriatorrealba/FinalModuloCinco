import { API, Auth, Stats } from "./core.js";

let chartInstance;

// ================== LISTA DE TAREAS ==================
export function renderTaskList(tasks, setTasks) {
    const container = document.getElementById("taskList");
    if (!container) return;
    container.innerHTML = "";

    tasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "list-group-item d-flex align-items-center justify-content-between";

        const text = document.createElement("span");
        text.textContent = `${task.titulo} (${task.usuario || "sin usuario"}) ${task.completada ? "✅" : "❌"}`;
        text.className = task.completada ? "completed-task" : "";
        text.style.cursor = "pointer";

        text.addEventListener("click", async () => {
            const updatedTask = await API.updateTask(task.id, { completada: !task.completada });
            const updatedTasks = tasks.map(t => t.id === updatedTask.id ? updatedTask : t);
            setTasks(updatedTasks);
            renderStats(updatedTasks);
        });

        const btn = document.createElement("button");
        btn.textContent = "❌";
        btn.className = "btn btn-outline-danger btn-sm";
        btn.addEventListener("click", async () => {
            await API.deleteTask(task.id);
            const filtered = tasks.filter(t => t.id !== task.id);
            setTasks(filtered);
            renderStats(filtered);
        });

        li.appendChild(text);
        li.appendChild(btn);
        container.appendChild(li);
  });
}

// ================== ESTADÍSTICAS ==================
export function renderStats(tasks) {
    const ctx = document.getElementById("taskChart")?.getContext("2d");
    if (!ctx) return;

    const total = tasks.length;
    const completadas = tasks.filter(t => t.completada).length;
    const pendientes = tasks.filter(t => !t.completada).length;
    const eliminadas = Stats.get().eliminadas;

    const data = {
        labels: ["Completadas", "Pendientes", "Eliminadas"],
        datasets: [{
            data: [completadas, pendientes, eliminadas],
            backgroundColor: ["#198754", "#ffc107", "#dc3545"],
            borderWidth: 1,
        }],
    };

    if (chartInstance) chartInstance.destroy();

    chartInstance = new Chart(ctx, {
        type: "doughnut",
        data: data,
        options: {
            responsive: true,
            plugins: {
                legend: { position: "bottom" },
                tooltip: {
                callbacks: {
                    label: function(context) {
                        const label = context.label || "";
                        const value = context.raw;
                        const percentage = total + eliminadas > 0 ? ((value / (total + eliminadas)) * 100).toFixed(1) : 0;
                        return `${label}: ${value} (${percentage}%)`;
                    }
                }
                },
                datalabels: {
                    color: "#fff",
                    font: { weight: "bold", size: 14 },
                    formatter: (value) => {
                        const percentage = total + eliminadas > 0 ? ((value / (total + eliminadas)) * 100).toFixed(0) : 0;
                        return percentage > 0 ? percentage + "%" : "";
                    }
                }
            }
        },
        plugins: [ChartDataLabels]
    });
}

// ================== AUTENTICACIÓN ==================
export function renderAuth() {
    const loginForm = document.getElementById("loginForm");
    const welcomeView = document.getElementById("welcomeView");
    const currentUserName = document.getElementById("currentUserName");

    const currentUser = Auth.getCurrentUser();

    if (currentUser) {
        loginForm.classList.add("d-none");
        welcomeView.classList.remove("d-none");
        currentUserName.textContent = currentUser.username;

        document.getElementById("logoutBtn").onclick = () => {
            Auth.logout();
            renderAuth();
            document.dispatchEvent(new Event("authChanged"));
        };
    } else {
        loginForm.classList.remove("d-none");
        welcomeView.classList.add("d-none");

        loginForm.onsubmit = (e) => {
            e.preventDefault();
            const username = document.getElementById("username").value.trim();
            const password = document.getElementById("password").value.trim();
            const result = Auth.login(username, password);
            if (result.success) {
                renderAuth();
                document.dispatchEvent(new Event("authChanged"));
            } else {
                alert(result.message);
            }
        };

        document.getElementById("registerBtn").onclick = () => {
            const username = document.getElementById("username").value.trim();
            const password = document.getElementById("password").value.trim();

            if (!username || !password) return alert("Completa ambos campos");
            
            const result = Auth.register(username, password);
            
            if (result.success) alert("Usuario registrado. Ahora inicia sesión.");
            else alert(result.message);
        };
    }
}

// ================== CONTROLES ==================
export function renderControls(tasks, setTasks) {
    const form = document.getElementById("taskForm");
    const selectEl = document.getElementById("taskUser");
    const newAssigneeEl = document.getElementById("newAssignee");
    const addBtn = document.getElementById("addAssigneeBtn");
    const noUserMsg = document.getElementById("noUserMsg");
    const currentUser = Auth.getCurrentUser();

    if (!currentUser) {
        form.classList.add("d-none");
        noUserMsg.classList.remove("d-none");
        return;
    } else {
        form.classList.remove("d-none");
        noUserMsg.classList.add("d-none");
    }

    const rawLocalUsers = JSON.parse(localStorage.getItem("usuarios")) || [];
    const localUsernames = rawLocalUsers
        .map(u => (typeof u === "string" ? u : u?.username))
        .filter(Boolean);

    const taskUsernames = [...new Set(tasks.map(t => t.usuario).filter(Boolean))];
    const unique = new Set([...localUsernames, ...taskUsernames, currentUser.username].filter(Boolean));
    const allUsernames = Array.from(unique).sort((a, b) => a.localeCompare(b));

    selectEl.innerHTML = "";
    allUsernames.forEach(u => {
        const opt = document.createElement("option");
        opt.value = u;
        opt.textContent = u + (u === currentUser.username ? " (Yo)" : "");
        if (u === currentUser.username) opt.selected = true;
        selectEl.appendChild(opt);
    });

    addBtn.onclick = () => {
        const name = newAssigneeEl.value.trim();
        if (!name) return;

        let usuariosLS = JSON.parse(localStorage.getItem("usuarios")) || [];
        const exists = usuariosLS.some(u => (typeof u === "string" ? u : u.username) === name);
        if (!exists) {
            usuariosLS.push({ username: name, password: "" });
            localStorage.setItem("usuarios", JSON.stringify(usuariosLS));
        }

        if (![...selectEl.options].some(o => o.value === name)) {
            const opt = document.createElement("option");
            opt.value = name;
            opt.textContent = name;
            selectEl.appendChild(opt);
        }

        selectEl.value = name;
        newAssigneeEl.value = "";
    };

    form.onsubmit = async (e) => {
        e.preventDefault();

        const title = document.getElementById("taskTitle").value.trim();
        let assignedUser = selectEl.value;

        const quickNew = newAssigneeEl.value.trim();
        if (quickNew) {
            assignedUser = quickNew;

            let usuariosLS = JSON.parse(localStorage.getItem("usuarios")) || [];
            const exists = usuariosLS.some(u => (typeof u === "string" ? u : u.username) === quickNew);
            
            if (!exists) {
                usuariosLS.push({ username: quickNew, password: "" });
                localStorage.setItem("usuarios", JSON.stringify(usuariosLS));
            }
        }

        if (title) {
            const newTask = await API.createTask(title, assignedUser || currentUser.username);
            setTasks([...tasks, newTask]);
            renderStats([...tasks, newTask]);
            form.reset();
            selectEl.value = currentUser.username;
        }
    };
}
