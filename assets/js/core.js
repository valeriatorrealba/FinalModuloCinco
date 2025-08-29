import { Store } from "./store.js";

export class Task {
    constructor(titulo, usuario, id = null, completada = false) {
        this.id = id || Date.now();
        this.titulo = titulo;
        this.completada = completada;
        this.usuario = usuario;
    }
}

export class User {
    constructor(username, password) {
        this.username = username;
        this.password = password;
    }
}

// ================== ESTADÍSTICAS ==================
export const Stats = {
    load() {
        const data = localStorage.getItem("stats");
        return data ? JSON.parse(data) : { creadas: 0, completadas: 0, eliminadas: 0 };
    },
    save(stats) {
        localStorage.setItem("stats", JSON.stringify(stats));
    },
    add(type) {
        const stats = this.load();
        if (stats[type] !== undefined) {
            stats[type] += 1;
            this.save(stats);
        }
    },
    get() {
        return this.load();
    }
};

// ================== API DE TAREAS ================== 
const API_URL = "https://68b0cf273b8db1ae9c04eddc.mockapi.io/api/api";

export const API = {
    async fetchTasks() {
        const response = await fetch(API_URL);
        return await response.json();
    },
    async createTask(titulo, usuario) {
        const task = { titulo, completada: false, usuario };
        const response = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(task),
        });
        const newTask = await response.json();
        Stats.add("creadas");
        return newTask;
    },
    async updateTask(taskId, updates) {
        const response = await fetch(`${API_URL}/${taskId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updates),
        });
        const updatedTask = await response.json();

        if (updates.completada === true) {
            Stats.add("completadas");
        }

        return updatedTask;
    },
    async deleteTask(taskId) {
        const response = await fetch(`${API_URL}/${taskId}`, { method: "DELETE" });
        const deletedTask = await response.json();
        Stats.add("eliminadas");
        return deletedTask;
    }
};

// ================== AUTENTICACIÓN SIMULADA ================== 
export const Auth = {
    login(username, password) {
        const users = Store.load("usuarios");
        const user = users.find(u => u.username === username && u.password === password);
        if (user) {
            Store.save("currentUser", user);
            return { success: true, user };
        } else {
            return { success: false, message: "Usuario o contraseña incorrecta" };
        }
    },

    register(username, password) {
        let users = Store.load("usuarios");
        if (users.find(u => u.username === username)) {
            return { success: false, message: "Usuario ya existe" };
        }
        const newUser = { username, password };
        users.push(newUser);
        Store.save("usuarios", users);
        return { success: true, user: newUser };
    },

    logout() {
        localStorage.removeItem("currentUser");
    },

    getCurrentUser() {
        const data = localStorage.getItem("currentUser");
        return data ? JSON.parse(data) : null;
    }
};
