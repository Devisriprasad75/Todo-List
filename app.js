const STORAGE_KEY = "todos";
let todos = loadTodos();
let currentFilter = "all";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const filterButtons = document.querySelectorAll(".filter-btn");
const taskCount = document.getElementById("task-count");
const clearCompletedButton = document.getElementById("clear-completed");

function loadTodos() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
        return [];
    }
}

function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function getFilteredTodos() {
    if (currentFilter === "active") {
        return todos.filter(todo => !todo.completed);
    }
    if (currentFilter === "completed") {
        return todos.filter(todo => todo.completed);
    }
    return todos;
}

function updateTaskCount() {
    const activeCount = todos.filter(todo => !todo.completed).length;
    const label = activeCount === 1 ? "task" : "tasks";
    taskCount.textContent = `${activeCount} ${label} left`;
    clearCompletedButton.disabled = !todos.some(todo => todo.completed);
}

function createTodoElement(todo) {
    const li = document.createElement("li");
    li.className = "todo-item";

    if (todo.completed) {
        li.classList.add("completed");
    }

    const label = document.createElement("label");
    label.className = "task-row";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;
    checkbox.dataset.action = "toggle";
    checkbox.dataset.id = todo.id;

    const taskText = document.createElement("span");
    taskText.className = "task-text";
    taskText.textContent = todo.text;

    label.appendChild(checkbox);
    label.appendChild(taskText);

    const actions = document.createElement("div");
    actions.className = "actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.dataset.action = "edit";
    editButton.dataset.id = todo.id;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = todo.id;

    actions.appendChild(editButton);
    actions.appendChild(deleteButton);

    li.appendChild(label);
    li.appendChild(actions);

    return li;
}

function renderTodos() {
    const filteredTodos = getFilteredTodos();
    list.innerHTML = "";

    if (filteredTodos.length === 0) {
        const emptyMessage = document.createElement("li");
        emptyMessage.className = "empty-state";
        emptyMessage.textContent = "No tasks to show.";
        list.appendChild(emptyMessage);
    } else {
        filteredTodos.forEach(todo => {
            list.appendChild(createTodoElement(todo));
        });
    }

    updateTaskCount();
}

function addTodo(text) {
    todos.push({
        id: Date.now(),
        text,
        completed: false
    });
    saveTodos();
    renderTodos();
}

function updateTodoText(id, newText) {
    todos = todos.map(todo =>
        todo.id === id ? { ...todo, text: newText } : todo
    );
}

function toggleTodoCompleted(id) {
    todos = todos.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
}

function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
}

function clearCompletedTodos() {
    todos = todos.filter(todo => !todo.completed);
    saveTodos();
    renderTodos();
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();

    if (text === "") {
        return;
    }

    addTodo(text);
    input.value = "";
    input.focus();
});

list.addEventListener("click", (event) => {
    const action = event.target.dataset.action;
    const id = Number(event.target.dataset.id);

    if (!action) {
        return;
    }

    if (action === "toggle") {
        toggleTodoCompleted(id);
    } else if (action === "edit") {
        const todo = todos.find(todo => todo.id === id);

        if (!todo) {
            return;
        }

        const newText = prompt("Edit task", todo.text);

        if (newText && newText.trim() !== "") {
            updateTodoText(id, newText.trim());
        }
    } else if (action === "delete") {
        deleteTodo(id);
    }

    saveTodos();
    renderTodos();
});

clearCompletedButton.addEventListener("click", () => {
    clearCompletedTodos();
});

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");
        currentFilter = button.dataset.filter;
        renderTodos();
    });
});

renderTodos();
