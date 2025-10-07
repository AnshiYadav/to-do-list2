const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const dueDateInput = document.getElementById('dueDate');
const priorityInput = document.getElementById('priority');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
tasks.forEach(task => addTaskToDOM(task));

addBtn.addEventListener('click', () => {
    const text = todoInput.value.trim();
    const dueDate = dueDateInput.value;
    const priority = priorityInput.value;
    if(text === "") return;

    const task = { text, dueDate, priority, completed: false };
    tasks.push(task);
    addTaskToDOM(task);
    saveTasks();
    todoInput.value = '';
    dueDateInput.value = '';
});

function addTaskToDOM(task) {
    const li = document.createElement('li');
    li.classList.add(`priority-${task.priority}`);
    if(task.completed) li.classList.add('completed');
    li.draggable = true;

    const infoDiv = document.createElement('div');
    infoDiv.classList.add('task-info');

    const spanText = document.createElement('span');
    spanText.classList.add('task-text');
    spanText.textContent = task.text;

    const spanMeta = document.createElement('span');
    spanMeta.classList.add('task-meta');
    spanMeta.textContent = `${task.priority} Priority | Due: ${task.dueDate || 'None'}`;

    infoDiv.appendChild(spanText);
    infoDiv.appendChild(spanMeta);

    li.appendChild(infoDiv);

    // Complete toggle
    li.addEventListener('click', () => {
        li.classList.toggle('completed');
        updateTaskStatus(task.text, li.classList.contains('completed'));
    });

    // Edit button
    const editBtn = document.createElement('button');
    editBtn.classList.add('edit');
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const newText = prompt("Edit Task:", task.text);
        if(newText) {
            task.text = newText;
            spanText.textContent = newText;
            saveTasks();
        }
    });

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.classList.add('delete');
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        li.remove();
        tasks = tasks.filter(t => t.text !== task.text);
        saveTasks();
    });

    li.appendChild(editBtn);
    li.appendChild(deleteBtn);

    // Drag and Drop
    li.addEventListener('dragstart', () => {
        li.classList.add('dragging');
    });
    li.addEventListener('dragend', () => {
        li.classList.remove('dragging');
        reorderTasks();
    });

    todoList.appendChild(li);
}

// Update completed status
function updateTaskStatus(text, completed) {
    const task = tasks.find(t => t.text === text);
    if(task) {
        task.completed = completed;
        saveTasks();
    }
}

// Save to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Reorder tasks after drag-and-drop
function reorderTasks() {
    const newTasks = [];
    todoList.querySelectorAll('li').forEach(li => {
        const text = li.querySelector('.task-text').textContent;
        const task = tasks.find(t => t.text === text);
        if(task) newTasks.push(task);
    });
    tasks = newTasks;
    saveTasks();
}

// Drag-over handling
todoList.addEventListener('dragover', e => {
    e.preventDefault();
    const dragging = document.querySelector('.dragging');
    const afterElement = getDragAfterElement(todoList, e.clientY);
    if(afterElement == null) {
        todoList.appendChild(dragging);
    } else {
        todoList.insertBefore(dragging, afterElement);
    }
});

function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('li:not(.dragging)')];
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height/2;
        if(offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else return closest;
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}
