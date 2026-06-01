// ==========================================
// TASK TRACKER - JavaScript Implementation
// ==========================================

// Hardcoded dummy user credentials
const VALID_CREDENTIALS = {
    email: 'admin@test.com',
    password: 'password123'
};

// DOM Elements
const loginContainer = document.getElementById('login-container');
const dashboardContainer = document.getElementById('dashboard-container');
const loginForm = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const errorMessage = document.getElementById('error-message');
const logoutBtn = document.getElementById('logout-btn');
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');

// ==========================================
// Step 1: Mock Authentication
// ==========================================

// Check if user is already logged in on page load
function checkLoginStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (isLoggedIn === 'true') {
        showDashboard();
    }
}

// Handle login form submission
loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    
    // Validate credentials
    if (email === VALID_CREDENTIALS.email && password === VALID_CREDENTIALS.password) {
        // Successful login
        localStorage.setItem('isLoggedIn', 'true');
        hideError();
        showDashboard();
        clearLoginForm();
    } else {
        // Failed login - show error message
        showError();
    }
});

// Show error message
function showError() {
    errorMessage.classList.remove('hidden');
}

// Hide error message
function hideError() {
    errorMessage.classList.add('hidden');
}

// Clear login form fields
function clearLoginForm() {
    emailInput.value = '';
    passwordInput.value = '';
}

// ==========================================
// Step 3: Logout Flow
// ==========================================

// Handle logout button click
logoutBtn.addEventListener('click', function() {
    // Clear login flag from localStorage
    localStorage.removeItem('isLoggedIn');
    
    // Hide dashboard and show login form
    dashboardContainer.classList.add('hidden');
    loginContainer.classList.remove('hidden');
    
    // Clear any error messages
    hideError();
});

// ==========================================
// View Management
// ==========================================

// Show dashboard view
function showDashboard() {
    loginContainer.classList.add('hidden');
    dashboardContainer.classList.remove('hidden');
    loadTasks();
}

// ==========================================
// Step 2: Task List Management (CRUD)
// ==========================================

// Storage key for tasks
const TASKS_STORAGE_KEY = 'taskTracker_tasks';

// Handle task form submission
taskForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const taskText = taskInput.value.trim();
    
    if (taskText !== '') {
        // Create new task object
        const newTask = {
            id: Date.now(), // Unique ID using timestamp
            text: taskText,
            createdAt: new Date().toISOString()
        };
        
        // Add task to storage and DOM
        addTask(newTask);
        
        // Clear input field
        taskInput.value = '';
        taskInput.focus();
    }
});

// Add a new task
function addTask(task) {
    // Get existing tasks
    const tasks = getTasksFromStorage();
    
    // Add new task to the beginning of the array
    tasks.unshift(task);
    
    // Save to localStorage
    saveTasksToStorage(tasks);
    
    // Render the task in the DOM
    renderTask(task);
    
    // Remove empty message if present
    removeEmptyMessage();
}

// Render a single task in the DOM
function renderTask(task) {
    // Create list item
    const li = document.createElement('li');
    li.setAttribute('data-task-id', task.id);
    
    // Create task text span
    const taskText = document.createElement('span');
    taskText.className = 'task-text';
    taskText.textContent = task.text;
    
    // Create delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = 'Delete';
    deleteBtn.setAttribute('aria-label', `Delete task: ${task.text}`);
    
    // Add delete event listener
    deleteBtn.addEventListener('click', function() {
        deleteTask(task.id);
    });
    
    // Append elements to list item
    li.appendChild(taskText);
    li.appendChild(deleteBtn);
    
    // Add to the beginning of the task list
    if (taskList.firstChild) {
        taskList.insertBefore(li, taskList.firstChild);
    } else {
        taskList.appendChild(li);
    }
}

// Delete a task
function deleteTask(taskId) {
    // Get existing tasks
    const tasks = getTasksFromStorage();
    
    // Filter out the task to delete
    const updatedTasks = tasks.filter(task => task.id !== taskId);
    
    // Save updated tasks to storage
    saveTasksToStorage(updatedTasks);
    
    // Remove task from DOM
    const taskElement = taskList.querySelector(`[data-task-id="${taskId}"]`);
    if (taskElement) {
        taskElement.remove();
    }
    
    // Show empty message if no tasks left
    if (updatedTasks.length === 0) {
        showEmptyMessage();
    }
}

// Get tasks from localStorage
function getTasksFromStorage() {
    const tasksJSON = localStorage.getItem(TASKS_STORAGE_KEY);
    return tasksJSON ? JSON.parse(tasksJSON) : [];
}

// Save tasks to localStorage
function saveTasksToStorage(tasks) {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
}

// Load and render all tasks from storage
function loadTasks() {
    const tasks = getTasksFromStorage();
    
    // Clear current task list
    taskList.innerHTML = '';
    
    if (tasks.length === 0) {
        showEmptyMessage();
    } else {
        // Render each task (they're already in order from newest to oldest)
        tasks.forEach(task => {
            renderTask(task);
        });
    }
}

// Show empty state message
function showEmptyMessage() {
    // Remove any existing empty message
    removeEmptyMessage();
    
    // Create empty message element
    const emptyLi = document.createElement('li');
    emptyLi.className = 'empty-message';
    emptyLi.textContent = 'No tasks yet. Add your first task above!';
    
    taskList.appendChild(emptyLi);
}

// Remove empty state message
function removeEmptyMessage() {
    const emptyMessage = taskList.querySelector('.empty-message');
    if (emptyMessage) {
        emptyMessage.remove();
    }
}

// ==========================================
// Initialize Application
// ==========================================

// Check login status when page loads
checkLoginStatus();