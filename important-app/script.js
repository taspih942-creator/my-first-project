// متغيرات التطبيق
let tasks = [];
let currentFilter = 'all';

// العناصر من HTML
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const remainingCount = document.getElementById('remaining-count');

// تحميل المهام من localStorage عند بدء التشغيل
document.addEventListener('DOMContentLoaded', function() {
    loadTasks();
    renderTasks();
    updateStats();
});

// دالة إضافة مهمة جديدة
function addTask() {
    const taskText = taskInput.value.trim();
    
    if (taskText === '') {
        alert('الرجاء إدخال نص المهمة');
        return;
    }
    
    const newTask = {
        id: Date.now(),
        text: taskText,
        completed: false,
        createdAt: new Date().toLocaleString()
    };
    
    tasks.push(newTask);
    saveTasks();
    renderTasks();
    updateStats();
    
    // تفريغ حقل الإدخال
    taskInput.value = '';
    taskInput.focus();
}

// دالة عرض المهام
function renderTasks() {
    taskList.innerHTML = '';
    
    // تصفية المهام حسب التحديد الحالي
    let filteredTasks = tasks;
    if (currentFilter === 'pending') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    }
    
    // إنشاء عنصر لكل مهمة
    filteredTasks.forEach(task => {
        const taskItem = document.createElement('li');
        taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
        taskItem.dataset.id = task.id;
        
        taskItem.innerHTML = `
            <div class="task-checkbox">
                <i class="fas ${task.completed ? 'fa-check-circle' : 'fa-circle'}"></i>
            </div>
            <div class="task-text" onclick="toggleTask(${task.id})">
                ${task.text}
                <small style="display: block; color: #7f8c8d; margin-top: 5px;">
                    ${task.createdAt}
                </small>
            </div>
            <div class="task-actions">
                <button class="delete-btn" onclick="deleteTask(${task.id})" title="حذف">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        taskList.appendChild(taskItem);
    });
    
    // إذا لم يكن هناك مهام
    if (filteredTasks.length === 0) {
        const emptyMessage = document.createElement('li');
        emptyMessage.className = 'empty-message';
        emptyMessage.innerHTML = `
            <div style="text-align: center; padding: 20px; color: #7f8c8d;">
                <i class="fas fa-clipboard-list" style="font-size: 3em; margin-bottom: 10px;"></i>
                <p>لا توجد مهام ${currentFilter !== 'all' ? 'في هذا القسم' : ''}</p>
            </div>
        `;
        taskList.appendChild(emptyMessage);
    }
}

// دالة تغيير حالة المهمة (مكتملة/غير مكتملة)
function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });
    
    saveTasks();
    renderTasks();
    updateStats();
}

// دالة حذف مهمة
function deleteTask(id) {
    if (confirm('هل أنت متأكد من حذف هذه المهمة؟')) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// دالة تصفية المهام
function filterTasks(filter) {
    currentFilter = filter;
    
    // تحديث الأزرار النشطة
    document.querySelectorAll('.filters button').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderTasks();
}

// دالة حذف جميع المهام المكتملة
function clearCompleted() {
    const completedCount = tasks.filter(task => task.completed).length;
    
    if (completedCount === 0) {
        alert('لا توجد مهام مكتملة للحذف');
        return;
    }
    
    if (confirm(`هل تريد حذف جميع المهام المكتملة؟ (${completedCount} مهمة)`)) {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// دالة تحديث الإحصائيات
function updateStats() {
    const pendingTasks = tasks.filter(task => !task.completed).length;
    remainingCount.textContent = pendingTasks;
}

// دالة حفظ المهام في localStorage
function saveTasks() {
    localStorage.setItem('todoTasks', JSON.stringify(tasks));
}

// دالة تحميل المهام من localStorage
function loadTasks() {
    const savedTasks = localStorage.getItem('todoTasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

// إمكانية السحب والإفلات للمهام (ميزة إضافية)
let draggedItem = null;

document.addEventListener('dragstart', function(e) {
    if (e.target.classList.contains('task-item')) {
        draggedItem = e.target;
        setTimeout(() => {
            e.target.style.display = 'none';
        }, 0);
    }
});

document.addEventListener('dragend', function(e) {
    setTimeout(() => {
        if (draggedItem) {
            draggedItem.style.display = 'flex';
            draggedItem = null;
        }
    }, 0);
});

document.addEventListener('dragover', function(e) {
    e.preventDefault();
});

document.addEventListener('drop', function(e) {
    e.preventDefault();
    if (draggedItem && e.target.classList.contains('task-item')) {
        const taskItems = Array.from(taskList.children);
        const draggedIndex = taskItems.indexOf(draggedItem);
        const targetIndex = taskItems.indexOf(e.target);
        
        if (draggedIndex !== -1 && targetIndex !== -1) {
            // إعادة ترتيب المهام في المصفوفة
            const [draggedTask] = tasks.splice(draggedIndex, 1);
            tasks.splice(targetIndex, 0, draggedTask);
            
            saveTasks();
            renderTasks();
        }
    }
});