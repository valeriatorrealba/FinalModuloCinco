import { API, Auth } from "./core.js";
import { renderAuth, renderControls, renderTaskList, renderStats } from "./render.js";

let tasks = [];
let setTasks;

async function loadTasks() {
    tasks = await API.fetchTasks();
    setTasks(tasks);
}

function initSetTasks() {
    setTasks = (newTasks) => {
        tasks = newTasks;
        renderTaskList(tasks, setTasks);
        renderControls(tasks, setTasks);
        renderStats(tasks);
    };
}

async function init() {
    initSetTasks();
    renderAuth();

    const currentUser = Auth.getCurrentUser();
    if (currentUser) {
        await loadTasks();
        setTasks(tasks);
    }

    document.addEventListener("authChanged", async () => {
        await loadTasks();
        setTasks(tasks);
    });
}

init();
