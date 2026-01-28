// Application State
let tasks = [];
let currentFilter = 'all';
let editingTaskId = null;

// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const categorySelect = document.getElementById('categorySelect');
const prioritySelect = document.getElementById('prioritySelect');
const dueDateInput = document.getElementById('dueDateInput');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const filterButtons = document.querySelectorAll('.filter-btn');
const taskCount = document.getElementById('taskCount');
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const editTaskInput = document.getElementById('editTaskInput');
const editCategorySelect = document.getElementById('editCategorySelect');
const editPrioritySelect = document.getElementById('editPrioritySelect');
const editDueDateInput = document.getElementById('editDueDateInput');
const closeModal = document.querySelector('.close-modal');
const cancelEditBtn = document.getElementById('cancelEdit');

// Initialize Application
function init() {
    loadTasksFromStorage();
    renderTasks();
    setupEventListeners();
    updateTaskCount();
}

// Event Listeners Setup
function setupEventListeners() {
    // Form submission
    taskForm.addEventListener('submit', handleAddTask);
    
    // Filter buttons
    filterButtons.forEach(btn => {
        btn.addEventListener('click', handleFilterChange);
    });
    
    // Modal controls
    closeModal.addEventListener('click', closeEditModal);
    cancelEditBtn.addEventListener('click', closeEditModal);
    editForm.addEventListener('submit', handleEditTask);
    
    // Close modal when clicking outside
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) {
            closeEditModal();
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Input validation
    taskInput.addEventListener('input', validateTaskInput);
    editTaskInput.addEventListener('input', validateEditTaskInput);
}

// Handle Add Task
function handleAddTask(e) {
    e.preventDefault();
    
    const taskText = taskInput.value.trim();
    
    // Validation
    if (!taskText) {
        showError('taskError', 'Task name cannot be empty');
        taskInput.focus();
        return;
    }
    
    if (taskText.length < 3) {
        showError('taskError', 'Task name must be at least 3 characters');
        taskInput.focus();
        return;
    }
    
    // Create new task object
    const newTask = {
        id: Date.now().toString(),
        text: taskText,
        category: categorySelect.value,
        priority: prioritySelect.value,
        dueDate: dueDateInput.value || null,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    // Add to tasks array
    tasks.push(newTask);
    
    // Update UI and storage
    saveTasksToStorage();
    renderTasks();
    updateTaskCount();
    
    // Reset form
    taskForm.reset();
    clearError('taskError');
    
    // Show success feedback
    showNotification('Task added successfully!', 'success');
}

// Handle Edit Task
function handleEditTask(e) {
    e.preventDefault();
    
    const taskText = editTaskInput.value.trim();
    
    // Validation
    if (!taskText) {
        showError('editTaskError', 'Task name cannot be empty');
        editTaskInput.focus();
        return;
    }
    
    if (taskText.length < 3) {
        showError('editTaskError', 'Task name must be at least 3 characters');
        editTaskInput.focus();
        return;
    }
    
    // Find and update task
    const taskIndex = tasks.findIndex(t => t.id === editingTaskId);
    if (taskIndex !== -1) {
        tasks[taskIndex].text = taskText;
        tasks[taskIndex].category = editCategorySelect.value;
        tasks[taskIndex].priority = editPrioritySelect.value;
        tasks[taskIndex].dueDate = editDueDateInput.value || null;
        
        saveTasksToStorage();
        renderTasks();
        updateTaskCount();
        closeEditModal();
        showNotification('Task updated successfully!', 'success');
    }
}

// Handle Task Completion Toggle
function toggleTaskCompletion(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasksToStorage();
        renderTasks();
        updateTaskCount();
        
        const message = task.completed ? 'Task marked as completed!' : 'Task marked as active!';
        showNotification(message, 'success');
    }
}

// Handle Task Deletion
function deleteTask(taskId) {
    // Confirm deletion
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== taskId);
        saveTasksToStorage();
        renderTasks();
        updateTaskCount();
        showNotification('Task deleted successfully!', 'success');
    }
}

// Handle Filter Change
function handleFilterChange(e) {
    // Update active filter button
    filterButtons.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    
    // Update current filter
    currentFilter = e.target.dataset.filter;
    
    // Re-render tasks
    renderTasks();
}

// Open Edit Modal
function openEditModal(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    editingTaskId = taskId;
    editTaskInput.value = task.text;
    editCategorySelect.value = task.category;
    editPrioritySelect.value = task.priority;
    editDueDateInput.value = task.dueDate || '';
    
    editModal.classList.add('show');
    editTaskInput.focus();
    clearError('editTaskError');
}

// Close Edit Modal
function closeEditModal() {
    editModal.classList.remove('show');
    editingTaskId = null;
    editForm.reset();
    clearError('editTaskError');
}

// Render Tasks
function renderTasks() {
    // Clear current task list
    taskList.innerHTML = '';
    
    // Filter tasks based on current filter
    let filteredTasks = tasks;
    if (currentFilter === 'active') {
        filteredTasks = tasks.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    }
    
    // Show/hide empty state
    if (filteredTasks.length === 0) {
        emptyState.classList.add('show');
    } else {
        emptyState.classList.remove('show');
        
        // Render each task
        filteredTasks.forEach(task => {
            const taskElement = createTaskElement(task);
            taskList.appendChild(taskElement);
        });
    }
}

// Create Task Element
function createTaskElement(task) {
    const taskItem = document.createElement('div');
    taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
    taskItem.dataset.taskId = task.id;
    
    // Checkbox
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => toggleTaskCompletion(task.id));
    
    // Task content
    const content = document.createElement('div');
    content.className = 'task-content';
    
    const title = document.createElement('h3');
    title.textContent = task.text;
    
    const meta = document.createElement('div');
    meta.className = 'task-meta';
    
    // Category
    const categoryEmoji = {
        work: '💼',
        personal: '👤',
        health: '🏃',
        shopping: '🛒',
        other: '📌'
    };
    
    const categorySpan = document.createElement('span');
    categorySpan.innerHTML = `${categoryEmoji[task.category]} ${task.category.charAt(0).toUpperCase() + task.category.slice(1)}`;
    
    // Priority badge
    const prioritySpan = document.createElement('span');
    prioritySpan.className = `priority-badge priority-${task.priority}`;
    prioritySpan.textContent = task.priority;
    
    // Due date
    if (task.dueDate) {
        const dueDateSpan = document.createElement('span');
        const dueDate = new Date(task.dueDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dueDateOnly = new Date(dueDate);
        dueDateOnly.setHours(0, 0, 0, 0);
        
        const isOverdue = dueDateOnly < today && !task.completed;
        dueDateSpan.innerHTML = `📅 ${formatDate(task.dueDate)}`;
        if (isOverdue) {
            dueDateSpan.style.color = 'var(--danger-color)';
            dueDateSpan.style.fontWeight = 'bold';
        }
        meta.appendChild(dueDateSpan);
    }
    
    meta.appendChild(categorySpan);
    meta.appendChild(prioritySpan);
    
    content.appendChild(title);
    content.appendChild(meta);
    
    // Action buttons
    const actions = document.createElement('div');
    actions.className = 'task-actions';
    
    if (!task.completed) {
        const completeBtn = document.createElement('button');
        completeBtn.className = 'btn btn-success';
        completeBtn.textContent = 'Complete';
        completeBtn.addEventListener('click', () => toggleTaskCompletion(task.id));
        actions.appendChild(completeBtn);
    }
    
    const editBtn = document.createElement('button');
    editBtn.className = 'btn btn-edit';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => openEditModal(task.id));
    actions.appendChild(editBtn);
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn btn-danger';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));
    actions.appendChild(deleteBtn);
    
    // Assemble task item
    taskItem.appendChild(checkbox);
    taskItem.appendChild(content);
    taskItem.appendChild(actions);
    
    return taskItem;
}

// Update Task Count
function updateTaskCount() {
    const totalTasks = tasks.length;
    const activeTasks = tasks.filter(t => !t.completed).length;
    const completedTasks = tasks.filter(t => t.completed).length;
    
    let countText = '';
    if (currentFilter === 'all') {
        countText = `${totalTasks} task${totalTasks !== 1 ? 's' : ''} (${activeTasks} active, ${completedTasks} completed)`;
    } else if (currentFilter === 'active') {
        countText = `${activeTasks} active task${activeTasks !== 1 ? 's' : ''}`;
    } else {
        countText = `${completedTasks} completed task${completedTasks !== 1 ? 's' : ''}`;
    }
    
    taskCount.textContent = countText;
}

// LocalStorage Functions
function saveTasksToStorage() {
    try {
        localStorage.setItem('taskmaster_tasks', JSON.stringify(tasks));
    } catch (error) {
        console.error('Error saving tasks to localStorage:', error);
        showNotification('Error saving tasks. Please try again.', 'error');
    }
}

function loadTasksFromStorage() {
    try {
        const storedTasks = localStorage.getItem('taskmaster_tasks');
        if (storedTasks) {
            tasks = JSON.parse(storedTasks);
        }
    } catch (error) {
        console.error('Error loading tasks from localStorage:', error);
        tasks = [];
    }
}

// Utility Functions
function formatDate(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const dateOnly = new Date(date);
    dateOnly.setHours(0, 0, 0, 0);
    const todayOnly = new Date(today);
    todayOnly.setHours(0, 0, 0, 0);
    const tomorrowOnly = new Date(tomorrow);
    tomorrowOnly.setHours(0, 0, 0, 0);
    
    if (dateOnly.getTime() === todayOnly.getTime()) {
        return 'Today';
    } else if (dateOnly.getTime() === tomorrowOnly.getTime()) {
        return 'Tomorrow';
    } else {
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
        });
    }
}

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
    }
}

function clearError(elementId) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = '';
    }
}

function validateTaskInput() {
    const taskText = taskInput.value.trim();
    if (taskText.length > 0 && taskText.length < 3) {
        showError('taskError', 'Task name must be at least 3 characters');
    } else {
        clearError('taskError');
    }
}

function validateEditTaskInput() {
    const taskText = editTaskInput.value.trim();
    if (taskText.length > 0 && taskText.length < 3) {
        showError('editTaskError', 'Task name must be at least 3 characters');
    } else {
        clearError('editTaskError');
    }
}

function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? 'var(--secondary-color)' : 'var(--danger-color)'};
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: var(--shadow-hover);
        z-index: 2000;
        animation: slideInRight 0.3s ease;
        font-weight: 600;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Keyboard Shortcuts
function handleKeyboardShortcuts(e) {
    // Escape to close modal
    if (e.key === 'Escape' && editModal.classList.contains('show')) {
        closeEditModal();
    }
    
    // Ctrl/Cmd + Enter to submit form when input is focused
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        if (document.activeElement === taskInput) {
            taskForm.dispatchEvent(new Event('submit'));
        } else if (document.activeElement === editTaskInput) {
            editForm.dispatchEvent(new Event('submit'));
        }
    }
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize app when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
