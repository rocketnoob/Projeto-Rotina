let tasks = JSON.parse(localStorage.getItem('nexus_tasks')) || [
    { id: 1, text: "Beber água ao acordar", completed: false },
    { id: 2, text: "Ler 10 páginas", completed: false },
    { id: 3, text: "Exercício físico (30 min)", completed: false }
];


let audioCtx;
let lastProgress = -1; 


function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function playSound(type) {
    initAudio();
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    if (type === 'task') {
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(800, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        oscillator.start(audioCtx.currentTime);
        oscillator.stop(audioCtx.currentTime + 0.1);
    } else if (type === 'complete') {
        
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(440, audioCtx.currentTime); // Nota La
        oscillator.frequency.setValueAtTime(554.37, audioCtx.currentTime + 0.1); // Nota Do#
        oscillator.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.2); // Nota Mi
        
        gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime + 0.3);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.8);
        
        oscillator.start(audioCtx.currentTime);
        oscillator.stop(audioCtx.currentTime + 0.8);
    }
}

function saveTasks() {
    localStorage.setItem('nexus_tasks', JSON.stringify(tasks));
}

function updateProgress() {
    const fillElement = document.getElementById('progress-fill');
    const textElement = document.getElementById('progress-text');

    if (tasks.length === 0) {
        fillElement.style.width = '0%';
        textElement.innerText = '0%';
        fillElement.style.backgroundColor = 'var(--accent-color)';
        fillElement.style.boxShadow = '0 0 10px var(--accent-glow)';
        lastProgress = 0;
        return;
    }

    const completedTasks = tasks.filter(task => task.completed).length;
    const progressPercentage = Math.round((completedTasks / tasks.length) * 100);
    
    fillElement.style.width = progressPercentage + '%';
    textElement.innerText = progressPercentage + '%';

    if (progressPercentage === 100) {
        fillElement.style.backgroundColor = 'var(--success-color)';
        fillElement.style.boxShadow = '0 0 15px rgba(46, 160, 67, 0.6)';
        
        
        if (lastProgress !== 100 && lastProgress !== -1) {
            setTimeout(() => playSound('complete'), 200); 
        }
    } else {
        fillElement.style.backgroundColor = 'var(--accent-color)';
        fillElement.style.boxShadow = '0 0 10px var(--accent-glow)';
    }
    
    lastProgress = progressPercentage;
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        
       
        if (task.completed) {
            playSound('task');
        }
        
        saveTasks();
        renderTasks();
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
}

function addTask() {
    const input = document.getElementById('task-input');
    const text = input.value.trim();
    
    if (text !== "") {
        const newTask = {
            id: Date.now(),
            text: text,
            completed: false
        };
        tasks.push(newTask);
        input.value = "";
        saveTasks();
        renderTasks();
    }
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        addTask();
    }
}

function resetDay() {
    if (tasks.length === 0) return;
    
    if (confirm("Deseja iniciar um novo dia? Isso desmarcará todas as tarefas concluídas.")) {
        tasks.forEach(task => {
            task.completed = false;
        });
        saveTasks();
        renderTasks();
    }
}

function renderTasks() {
    const listElement = document.getElementById('task-list');
    listElement.innerHTML = '';

    const sortedTasks = [...tasks].sort((a, b) => a.completed - b.completed);

    sortedTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        li.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} onclick="toggleTask(${task.id})">
            <span class="task-text" onclick="toggleTask(${task.id})">${task.text}</span>
            <button class="delete-btn" onclick="deleteTask(${task.id})">×</button>
        `;
        listElement.appendChild(li);
    });

    updateProgress();
}

renderTasks();