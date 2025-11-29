var tasks = [];
var currentFilter = 'all';

function init() {
    loadTasks();
    renderTasks();
    updateStats();
    
    document.getElementById('add-btn').addEventListener('click', addTask);
    document.getElementById('task-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    
    var filterButtons = document.querySelectorAll('.filter-btn');
    for (var i = 0; i < filterButtons.length; i++) {
        filterButtons[i].addEventListener('click', function() {
            var allButtons = document.querySelectorAll('.filter-btn');
            for (var j = 0; j < allButtons.length; j++) {
                allButtons[j].classList.remove('active');
            }
            this.classList.add('active');
            currentFilter = this.getAttribute('data-filter');
            renderTasks();
        });
    }
}

function addTask() {
    var input = document.getElementById('task-input');
    var text = input.value.trim();
    
    if (text === '') {
        return;
    }
    
    var task = {
        id: Date.now(),
        text: text,
        completed: false,
        isEditing: false
    };
    
    tasks.push(task);
    input.value = '';
    saveTasks();
    renderTasks();
    updateStats();
}

function deleteTask(id) {
    tasks = tasks.filter(function(task) {
        return task.id !== id;
    });
    saveTasks();
    renderTasks();
    updateStats();
}

function toggleTask(id) {
    tasks.forEach(function(task) {
        if (task.id === id) {
            task.completed = !task.completed;
        }
    });
    saveTasks();
    renderTasks();
    updateStats();
}

function toggleEdit(id) {
    tasks.forEach(function(task) {
        task.isEditing = (task.id === id);
    });
    renderTasks();
}

function updateTaskText(id) {
    var editInput = document.getElementById('edit-input-' + id);
    if (!editInput) return;
    
    var newText = editInput.value.trim();
    
    tasks.forEach(function(task) {
        if (task.id === id) {
            if (newText) {
                task.text = newText;
            }
            task.isEditing = false;
        }
    });
    
    saveTasks();
    renderTasks();
}

function getFilteredTasks() {
    if (currentFilter === 'active') {
        return tasks.filter(function(task) { return !task.completed; });
    }
    if (currentFilter === 'completed') {
        return tasks.filter(function(task) { return task.completed; });
    }
    return tasks;
}

function renderTasks() {
    var filteredTasks = getFilteredTasks();
    var tasksList = document.getElementById('tasks-list');
    var emptyState = document.getElementById('empty-state');
    
    emptyState.classList.toggle('show', filteredTasks.length === 0);
    tasksList.innerHTML = '';
    
    var focusedTaskId = null;

    filteredTasks.forEach(function(task) {
        var completedClass = task.completed ? 'completed' : '';
        var taskItem = document.createElement('div');
        taskItem.className = 'task-item';

        var checkbox = document.createElement('div');
        checkbox.className = 'task-checkbox ' + completedClass;
        checkbox.onclick = function() { toggleTask(task.id); };
        checkbox.innerHTML = '<i class="fas fa-check check-icon"></i>';

        var taskTextElement;
        if (task.isEditing) {
            focusedTaskId = task.id;
            taskTextElement = document.createElement('input');
            taskTextElement.type = 'text';
            taskTextElement.id = 'edit-input-' + task.id;
            taskTextElement.className = 'task-edit-input';
            taskTextElement.value = task.text;
            taskTextElement.onblur = function() { updateTaskText(task.id); };
            taskTextElement.onkeydown = function(e) {
                if (e.key === 'Enter') {
                    updateTaskText(task.id);
                } else if (e.key === 'Escape') {
                    task.isEditing = false;
                    renderTasks();
                }
            };
        } else {
            taskTextElement = document.createElement('div');
            taskTextElement.className = 'task-text ' + completedClass;
            taskTextElement.textContent = task.text;
            taskTextElement.onclick = function() { toggleEdit(task.id); };
        }

        var deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.onclick = function() { deleteTask(task.id); };
        deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
        
        taskItem.appendChild(checkbox);
        taskItem.appendChild(taskTextElement);
        taskItem.appendChild(deleteBtn);
        tasksList.appendChild(taskItem);
    });
    
    if (focusedTaskId) {
        var focusInput = document.getElementById('edit-input-' + focusedTaskId);
        if (focusInput) {
            focusInput.focus();
            // Move cursor to the end of the input
            focusInput.selectionStart = focusInput.selectionEnd = focusInput.value.length;
        }
    }
}

function updateStats() {
    var total = tasks.length;
    var active = tasks.filter(function(task) { return !task.completed; }).length;
    var completed = total - active;
    
    document.getElementById('total-count').textContent = total;
    document.getElementById('active-count').textContent = active;
    document.getElementById('completed-count').textContent = completed;
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasks() {
    var tasksData = localStorage.getItem('tasks');
    if (tasksData) {
        tasks = JSON.parse(tasksData);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}