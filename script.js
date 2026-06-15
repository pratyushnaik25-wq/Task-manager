document.addEventListener('DOMContentLoaded', () => {
    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const taskCategory = document.getElementById('task-category');
    const taskPriority = document.getElementById('task-priority');
    const taskDate = document.getElementById('task-date');
    const taskList = document.getElementById('task-list');
    const totalTasksEl = document.getElementById('total-tasks');
    const completedTasksEl = document.getElementById('completed-tasks');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const clearCompletedBtn = document.getElementById('clear-completed');

    let tasks = JSON.parse(localStorage.getItem('proTasks')) || [];
    let currentFilter = 'all';

    // Set minimum date for date picker to today
    const today = new Date().toISOString().split('T')[0];
    taskDate.setAttribute('min', today);

    const saveTasks = () => {
        localStorage.setItem('proTasks', JSON.stringify(tasks));
        updateStats();
    };

    const updateStats = () => {
        totalTasksEl.textContent = tasks.length;
        completedTasksEl.textContent = tasks.filter(t => t.completed).length;
    };

    const escapeHTML = (str) => {
        const div = document.createElement('div');
        div.innerText = str || '';
        return div.innerHTML;
    };

    const renderTasks = () => {
        taskList.innerHTML = '';
        
        let filteredTasks = tasks;
        if (currentFilter === 'active') {
            filteredTasks = tasks.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(t => t.completed);
        }

        filteredTasks.forEach((task) => {
            const originalIndex = tasks.indexOf(task);
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            
            let dateHtml = '';
            if (task.date) {
                const dateObj = new Date(task.date);
                const dateString = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                dateHtml = `<span class="meta-badge"><i class="far fa-calendar-alt"></i> ${dateString}</span>`;
            }

            li.innerHTML = `
                <label class="checkbox-wrapper">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-index="${originalIndex}">
                    <span class="checkmark"></span>
                </label>
                
                <div class="task-content">
                    <span class="task-text">${escapeHTML(task.text)}</span>
                    <div class="task-meta">
                        <span class="meta-badge"><i class="fas fa-tag"></i> ${escapeHTML(task.category)}</span>
                        <span class="meta-badge priority-${task.priority}"><i class="fas fa-flag"></i> ${task.priority}</span>
                        ${dateHtml}
                    </div>
                </div>

                <div class="task-actions">
                    <button class="btn-icon delete" data-index="${originalIndex}" title="Delete task">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            `;
            taskList.appendChild(li);
        });
    };

    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = taskInput.value.trim();
        if (text) {
            tasks.unshift({
                text,
                category: taskCategory.value,
                priority: taskPriority.value,
                date: taskDate.value,
                completed: false,
                id: Date.now()
            });
            taskInput.value = '';
            taskDate.value = '';
            saveTasks();
            renderTasks();
        }
    });

    taskList.addEventListener('click', (e) => {
        const checkbox = e.target.closest('.task-checkbox');
        if (checkbox) {
            const index = checkbox.getAttribute('data-index');
            tasks[index].completed = checkbox.checked;
            saveTasks();
            renderTasks();
            return;
        }

        const deleteBtn = e.target.closest('.delete');
        if (deleteBtn) {
            const index = deleteBtn.getAttribute('data-index');
            // Adding a small exit animation before removing
            const li = deleteBtn.closest('.task-item');
            li.style.transform = 'translateX(100%)';
            li.style.opacity = '0';
            setTimeout(() => {
                tasks.splice(index, 1);
                saveTasks();
                renderTasks();
            }, 300);
        }
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.getAttribute('data-filter');
            renderTasks();
        });
    });

    clearCompletedBtn.addEventListener('click', () => {
        tasks = tasks.filter(t => !t.completed);
        saveTasks();
        renderTasks();
    });

    // Initial render
    updateStats();
    renderTasks();
});
