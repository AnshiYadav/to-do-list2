const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');


let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
tasks.forEach(task => addTaskToDOM(task.text, task.completed));


addBtn.addEventListener('click', () => {
    const taskText = todoInput.value.trim();
    if (taskText) {
        addTaskToDOM(taskText, false);
        tasks.push({ text: taskText, completed: false });
        localStorage.setItem('tasks', JSON.stringify(tasks));
        todoInput.value = '';
    }
});