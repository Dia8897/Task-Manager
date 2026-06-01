/* ==========================================
   TASKFLOW - PROFESSIONAL TASK MANAGER
   Complete JavaScript Implementation
   ========================================== */

// ==========================================
// CONFIGURATION & STATE
// ==========================================

const CONFIG = {
    credentials: {
        email: 'admin@test.com',
        password: 'password123'
    },
    storageKeys: {
        isLoggedIn: 'taskflow_isLoggedIn',
        tasks: 'taskflow_tasks'
    },
    defaultStatus: 'todo',
    statusOrder: ['todo', 'in-progress', 'completed']
};

// Application State
const state = {
    currentFilter: 'all',
    tasks: []
};

// ==========================================
// DOM ELEMENTS
// ==========================================

const elements = {
    // Containers
    loginContainer: document.getElementById('login-container'),
    dashboardContainer: document.getElementById('dashboard-container'),
    
    // Login Form
    loginForm: document.getElementById('login-form'),
    emailInput: document.getElementById('email'),
    passwordInput: document.getElementById('password'),
    errorMessage: document.getElementById('error-message'),
    
    // Dashboard
    logoutBtn: document.getElementById('logout-btn'),
    
    // Task Form
    taskForm: document.getElementById('task-form'),
    taskInput: document.getElementById('task-input'),
    taskCategory: document.getElementById('task-category'),
    
    // Task List
    taskList: document.getElementById('task-list'),
    emptyState: document.getElementById('empty-state'),
    
    // Statistics
    totalTasks: document.getElementById('total-tasks'),
    inProgressTasks: document.getElementById('in-progress-tasks'),
    completedTasks: document.getElementById('completed-tasks'),
    progressPercentage: document.getElementById('progress-percentage'),
    progressFill: document.getElementById('progress-fill'),
    
    // Filters
    filterTabs: document.querySelectorAll('.filter-tab'),
    
    // Toast
    toastContainer: document.getElementById('toast-container')
};

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

/**
 * Generate a unique ID for tasks
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Format date to readable string
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
    });
}

/**
 * Get category label with emoji
 */
function getCategoryLabel(category) {
    const categories = {
        'work': '💼 Work',
        'personal': '👤 Personal',
        'urgent': '🔥 Urgent',
        'meeting': '📅 Meeting'
    };
    return categories[category] || category;
}

/**
 * Get status label
 */
function getStatusLabel(status) {
    const labels = {
        'todo': 'To Do',
        'in-progress': 'In Progress',
        'completed': 'Done'
    };
    return labels[status] || status;
}

// ==========================================
// TOAST NOTIFICATIONS
// ==========================================

/**
 * Show a toast notification
 */
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
        error: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
        info: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
    };
    
    toast.innerHTML = `
        <span class="toast-icon">${icons[type]}</span>
        <span class="toast-message">${message}</span>
    `;
    
    elements.toastContainer.appendChild(toast);
    
    // Remove toast after 3 seconds
    setTimeout(() => {
        toast.classList.add('toast-out');
        setTimeout(() => toast.remove(), 250);
    }, 3000);
}

// ==========================================
// AUTHENTICATION
// ==========================================

/**
 * Check if user is already logged in
 */
function checkLoginStatus() {
    const isLoggedIn = localStorage.getItem(CONFIG.storageKeys.isLoggedIn);
    if (isLoggedIn === 'true') {
        showDashboard();
    }
}

/**
 * Handle login form submission
 */
function handleLogin(e) {
    e.preventDefault();
    
    const email = elements.emailInput.value.trim();
    const password = elements.passwordInput.value;
    
    if (email === CONFIG.credentials.email && password === CONFIG.credentials.password) {
        localStorage.setItem(CONFIG.storageKeys.isLoggedIn, 'true');
        hideError();
        showDashboard();
        clearLoginForm();
        showToast('Welcome back!', 'success');
    } else {
        showError();
        showToast('Invalid credentials', 'error');
    }
}

/**
 * Show error message
 */
function showError() {
    elements.errorMessage.classList.remove('hidden');
}

/**
 * Hide error message
 */
function hideError() {
    elements.errorMessage.classList.add('hidden');
}

/**
 * Clear login form
 */
function clearLoginForm() {
    elements.emailInput.value = '';
    elements.passwordInput.value = '';
}

/**
 * Handle logout
 */
function handleLogout() {
    localStorage.removeItem(CONFIG.storageKeys.isLoggedIn);
    elements.dashboardContainer.classList.add('hidden');
    elements.loginContainer.classList.remove('hidden');
    hideError();
    showToast('Logged out successfully', 'info');
}

/**
 * Show dashboard
 */
function showDashboard() {
    elements.loginContainer.classList.add('hidden');
    elements.dashboardContainer.classList.remove('hidden');
    loadTasks();
    updateStats();
}

// ==========================================
// TASK MANAGEMENT
// ==========================================

/**
 * Load tasks from localStorage
 */
function loadTasks() {
    const tasksJSON = localStorage.getItem(CONFIG.storageKeys.tasks);
    state.tasks = tasksJSON ? JSON.parse(tasksJSON) : [];
    renderTasks();
}

/**
 * Save tasks to localStorage
 */
function saveTasks() {
    localStorage.setItem(CONFIG.storageKeys.tasks, JSON.stringify(state.tasks));
}

/**
 * Handle task form submission
 */
function handleAddTask(e) {
    e.preventDefault();
    
    const text = elements.taskInput.value.trim();
    const category = elements.taskCategory.value;
    
    if (!text) return;
    
    const task = {
        id: generateId(),
        text: text,
        category: category,
        status: CONFIG.defaultStatus,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    state.tasks.unshift(task);
    saveTasks();
    renderTasks();
    updateStats();
    
    elements.taskInput.value = '';
    elements.taskInput.focus();
    
    showToast('Task added successfully!', 'success');
}

/**
 * Delete a task
 */
function deleteTask(taskId) {
    state.tasks = state.tasks.filter(task => task.id !== taskId);
    saveTasks();
    renderTasks();
    updateStats();
    showToast('Task deleted', 'info');
}

/**
 * Update task status
 */
function updateTaskStatus(taskId, newStatus) {
    const task = state.tasks.find(task => task.id === taskId);
    if (task) {
        task.status = newStatus;
        task.updatedAt = new Date().toISOString();
        saveTasks();
        renderTasks();
        updateStats();
        
        if (newStatus === 'completed') {
            showToast('Task completed! 🎉', 'success');
        }
    }
}

/**
 * Toggle task status on status circle click
 */
function toggleTaskStatus(taskId) {
    const task = state.tasks.find(task => task.id === taskId);
    if (task) {
        const currentIndex = CONFIG.statusOrder.indexOf(task.status);
        const nextIndex = (currentIndex + 1) % CONFIG.statusOrder.length;
        updateTaskStatus(taskId, CONFIG.statusOrder[nextIndex]);
    }
}

// ==========================================
// RENDERING
// ==========================================

/**
 * Render all tasks
 */
function renderTasks() {
    const filteredTasks = getFilteredTasks();
    
    if (filteredTasks.length === 0) {
        elements.taskList.innerHTML = '';
        elements.emptyState.classList.remove('hidden');
        return;
    }
    
    elements.emptyState.classList.add('hidden');
    
    elements.taskList.innerHTML = filteredTasks.map(task => createTaskHTML(task)).join('');
    
    // Add event listeners
    attachTaskEventListeners();
}

/**
 * Get filtered tasks based on current filter
 */
function getFilteredTasks() {
    if (state.currentFilter === 'all') {
        return state.tasks;
    }
    return state.tasks.filter(task => task.status === state.currentFilter);
}

/**
 * Create HTML for a single task
 */
function createTaskHTML(task) {
    const checkIcon = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>';
    
    return `
        <li class="task-item ${task.status === 'completed' ? 'completed' : ''}" data-id="${task.id}" data-status="${task.status}">
            <div class="task-status" data-id="${task.id}" title="Click to change status">
                ${checkIcon}
            </div>
            <div class="task-content">
                <div class="task-header">
                    <span class="task-category" data-category="${task.category}">${getCategoryLabel(task.category)}</span>
                    <span class="task-status-badge" data-status="${task.status}">${getStatusLabel(task.status)}</span>
                </div>
                <p class="task-text">${escapeHtml(task.text)}</p>
                <div class="task-meta">
                    <span>${formatDate(task.createdAt)}</span>
                </div>
            </div>
            <div class="task-actions">
                <div class="status-dropdown">
                    <select class="status-select" data-id="${task.id}" aria-label="Change task status">
                        <option value="todo" ${task.status === 'todo' ? 'selected' : ''}>To Do</option>
                        <option value="in-progress" ${task.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
                        <option value="completed" ${task.status === 'completed' ? 'selected' : ''}>Done</option>
                    </select>
                </div>
                <button class="task-action-btn delete" data-id="${task.id}" aria-label="Delete task" title="Delete task">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                </button>
            </div>
        </li>
    `;
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Attach event listeners to task elements
 */
function attachTaskEventListeners() {
    // Status circle click
    document.querySelectorAll('.task-status').forEach(btn => {
        btn.addEventListener('click', () => toggleTaskStatus(btn.dataset.id));
    });
    
    // Delete button click
    document.querySelectorAll('.task-action-btn.delete').forEach(btn => {
        btn.addEventListener('click', () => deleteTask(btn.dataset.id));
    });
    
    // Status dropdown change
    document.querySelectorAll('.status-select').forEach(select => {
        select.addEventListener('change', (e) => {
            updateTaskStatus(e.target.dataset.id, e.target.value);
        });
    });
}

// ==========================================
// STATISTICS
// ==========================================

/**
 * Update statistics display
 */
function updateStats() {
    const total = state.tasks.length;
    const completed = state.tasks.filter(t => t.status === 'completed').length;
    const inProgress = state.tasks.filter(t => t.status === 'in-progress').length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    // Animate number updates
    animateNumber(elements.totalTasks, total);
    animateNumber(elements.inProgressTasks, inProgress);
    animateNumber(elements.completedTasks, completed);
    
    // Update progress bar
    elements.progressPercentage.textContent = `${percentage}%`;
    elements.progressFill.style.width = `${percentage}%`;
}

/**
 * Animate number change
 */
function animateNumber(element, targetValue) {
    const currentValue = parseInt(element.textContent) || 0;
    if (currentValue === targetValue) return;
    
    const diff = targetValue - currentValue;
    const steps = Math.min(Math.abs(diff), 10);
    const stepValue = diff / steps;
    let step = 0;
    
    function update() {
        step++;
        if (step >= steps) {
            element.textContent = targetValue;
            return;
        }
        element.textContent = Math.round(currentValue + stepValue * step);
        requestAnimationFrame(update);
    }
    
    requestAnimationFrame(update);
}

// ==========================================
// FILTERS
// ==========================================

/**
 * Handle filter tab click
 */
function handleFilterClick(e) {
    const filter = e.currentTarget.dataset.filter;
    state.currentFilter = filter;
    
    // Update active state
    elements.filterTabs.forEach(tab => tab.classList.remove('active'));
    e.currentTarget.classList.add('active');
    
    renderTasks();
}

// ==========================================
// EVENT LISTENERS
// ==========================================

function initEventListeners() {
    // Login
    elements.loginForm.addEventListener('submit', handleLogin);
    
    // Logout
    elements.logoutBtn.addEventListener('click', handleLogout);
    
    // Add task
    elements.taskForm.addEventListener('submit', handleAddTask);
    
    // Filters
    elements.filterTabs.forEach(tab => {
        tab.addEventListener('click', handleFilterClick);
    });
}

// ==========================================
// INITIALIZATION
// ==========================================

function init() {
    initEventListeners();
    checkLoginStatus();
}

// Start the application
document.addEventListener('DOMContentLoaded', init);