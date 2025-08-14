class TodoApp {
  constructor() {
    this.tasks = this.loadTasks();
    this.currentFilter = 'all';
    this.init();
  }

  init() {
    this.bindEvents();
    this.render();
  }

  bindEvents() {
    // Add task events
    const taskInput = document.getElementById('taskInput');
    const addButton = document.getElementById('addButton');
    
    addButton.addEventListener('click', () => this.addTask());
    taskInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.addTask();
      }
    });

    // Filter events
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.setFilter(e.target.dataset.filter);
      });
    });

    // Clear completed tasks
    const clearButton = document.getElementById('clearCompleted');
    clearButton.addEventListener('click', () => this.clearCompleted());

    // Task list events (using event delegation)
    const taskList = document.getElementById('taskList');
    taskList.addEventListener('click', (e) => {
      const taskItem = e.target.closest('.task-item');
      if (!taskItem) return;

      const taskId = parseInt(taskItem.dataset.id);

      if (e.target.matches('.task-checkbox')) {
        this.toggleTask(taskId);
      } else if (e.target.matches('.delete-btn') || e.target.closest('.delete-btn')) {
        this.deleteTask(taskId);
      }
    });
  }

  addTask() {
    const input = document.getElementById('taskInput');
    const text = input.value.trim();
    
    if (!text) return;

    const task = {
      id: Date.now(),
      text: text,
      completed: false,
      createdAt: new Date().toISOString()
    };

    this.tasks.unshift(task);
    this.saveTasks();
    input.value = '';
    this.render();

    // Add subtle feedback
    input.focus();
  }

  toggleTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      this.saveTasks();
      this.render();
    }
  }

  deleteTask(id) {
    const taskElement = document.querySelector(`[data-id="${id}"]`);
    
    if (taskElement) {
      taskElement.classList.add('removing');
      
      setTimeout(() => {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.saveTasks();
        this.render();
      }, 300);
    }
  }

  setFilter(filter) {
    this.currentFilter = filter;
    
    // Update active filter button
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    
    this.render();
  }

  clearCompleted() {
    const completedTasks = document.querySelectorAll('.task-item.completed');
    
    if (completedTasks.length === 0) return;

    // Animate out completed tasks
    completedTasks.forEach((task, index) => {
      setTimeout(() => {
        task.classList.add('removing');
      }, index * 50);
    });

    setTimeout(() => {
      this.tasks = this.tasks.filter(t => !t.completed);
      this.saveTasks();
      this.render();
    }, completedTasks.length * 50 + 300);
  }

  getFilteredTasks() {
    switch (this.currentFilter) {
      case 'active':
        return this.tasks.filter(t => !t.completed);
      case 'completed':
        return this.tasks.filter(t => t.completed);
      default:
        return this.tasks;
    }
  }

  render() {
    this.renderTasks();
    this.updateCounter();
    this.updateClearButton();
  }

  renderTasks() {
    const taskList = document.getElementById('taskList');
    const emptyState = document.getElementById('emptyState');
    const filteredTasks = this.getFilteredTasks();

    if (filteredTasks.length === 0) {
      taskList.innerHTML = '';
      emptyState.classList.remove('hidden');
      
      // Update empty state message based on filter
      const emptyTitle = emptyState.querySelector('h3');
      const emptyText = emptyState.querySelector('p');
      
      switch (this.currentFilter) {
        case 'active':
          emptyTitle.textContent = 'No active tasks';
          emptyText.textContent = 'All caught up! Time to add some new tasks.';
          break;
        case 'completed':
          emptyTitle.textContent = 'No completed tasks';
          emptyText.textContent = 'Complete some tasks to see them here.';
          break;
        default:
          emptyTitle.textContent = 'No tasks yet';
          emptyText.textContent = 'Add a task above to get started';
      }
    } else {
      emptyState.classList.add('hidden');
      taskList.innerHTML = filteredTasks.map(task => this.createTaskHTML(task)).join('');
    }
  }

  createTaskHTML(task) {
    return `
      <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
        <div class="task-checkbox ${task.completed ? 'checked' : ''}"></div>
        <span class="task-text">${this.escapeHtml(task.text)}</span>
        <div class="task-actions">
          <button class="delete-btn" title="Delete task">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3,6 5,6 21,6"></polyline>
              <path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"></path>
              <path d="M10,11v6"></path>
              <path d="M14,11v6"></path>
              <path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1V6"></path>
            </svg>
          </button>
        </div>
      </li>
    `;
  }

  updateCounter() {
    const activeTasks = this.tasks.filter(t => !t.completed).length;
    const counter = document.getElementById('taskCounter');
    
    if (activeTasks === 0) {
      counter.textContent = 'No tasks remaining';
    } else if (activeTasks === 1) {
      counter.textContent = '1 task remaining';
    } else {
      counter.textContent = `${activeTasks} tasks remaining`;
    }
  }

  updateClearButton() {
    const clearButton = document.getElementById('clearCompleted');
    const completedTasks = this.tasks.filter(t => t.completed).length;
    
    clearButton.disabled = completedTasks === 0;
    clearButton.textContent = completedTasks > 0 
      ? `Clear Completed (${completedTasks})` 
      : 'Clear Completed';
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  saveTasks() {
    localStorage.setItem('todoTasks', JSON.stringify(this.tasks));
  }

  loadTasks() {
    try {
      const saved = localStorage.getItem('todoTasks');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Error loading tasks:', error);
      return [];
    }
  }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new TodoApp();
});

// Add some demo tasks on first visit
if (!localStorage.getItem('todoTasks')) {
  const demoTasks = [
    {
      id: Date.now() - 1000,
      text: 'Welcome to TaskFlow! Click the checkbox to mark this as complete.',
      completed: false,
      createdAt: new Date().toISOString()
    },
    {
      id: Date.now() - 2000,
      text: 'Try adding your own tasks using the input above.',
      completed: false,
      createdAt: new Date().toISOString()
    },
    {
      id: Date.now() - 3000,
      text: 'Use the filter buttons to view different task states.',
      completed: true,
      createdAt: new Date().toISOString()
    }
  ];
  localStorage.setItem('todoTasks', JSON.stringify(demoTasks));
}