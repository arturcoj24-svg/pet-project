import { saveTasks, loadTasks } from './storage.js';
import { renderTasks } from './ui.js';

const taskForm = document.querySelector('#taskForm');
const taskInput = document.querySelector('#taskInput');
const deadlineInput = document.querySelector('#deadlineInput');
const taskList = document.querySelector('#taskList');
const filterButtons = document.querySelectorAll('.filter-button');

let tasks = loadTasks();

let currentFilter = 'all';
let editingId = null;

function render() {
  renderTasks(tasks, currentFilter, editingId);
}

render();

// обновляем статус "просрочено" раз в минуту
setInterval(render, 60000);

taskForm.addEventListener('submit', event => {
  event.preventDefault();

  const text = taskInput.value.trim();

  if (!text) {
    return;
  }

  const task = {
    id: Date.now(),
    text: text,
    completed: false,
    deadline: deadlineInput.value || null,
  };

  tasks.push(task);

  saveTasks(tasks);

  render();

  taskInput.value = '';
  deadlineInput.value = '';
});

taskList.addEventListener('change', event => {
  if (!event.target.classList.contains('task-checkbox')) {
    return;
  }

  const taskElement = event.target.closest('.task');

  const taskId = Number(taskElement.dataset.id);

  const task = tasks.find(task => task.id === taskId);

  if (!task) {
    return;
  }

  task.completed = event.target.checked;

  saveTasks(tasks);

  render();
});

taskList.addEventListener('click', event => {
  const button = event.target.closest('button');

  if (!button) {
    return;
  }

  const taskElement = button.closest('.task');

  const taskId = Number(taskElement.dataset.id);

  const task = tasks.find(task => task.id === taskId);

  if (button.classList.contains('delete-button')) {
    tasks = tasks.filter(task => task.id !== taskId);

    saveTasks(tasks);
  }

  if (button.classList.contains('edit-button')) {
    editingId = taskId;
  }

  if (button.classList.contains('cancel-button')) {
    editingId = null;
  }

  if (button.classList.contains('save-button') && task) {
    const text = taskElement.querySelector('.edit-text').value.trim();

    if (!text) {
      return;
    }

    task.text = text;
    task.deadline = taskElement.querySelector('.edit-deadline').value || null;

    editingId = null;

    saveTasks(tasks);
  }

  if (button.classList.contains('share-button') && task) {
    shareTask(task);
    return;
  }

  render();
});

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;

    filterButtons.forEach(button => {
      button.classList.remove('active');
    });

    button.classList.add('active');

    render();
  });
});

/* ---------- Поделиться задачей ---------- */

function encode(data) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}

function decode(string) {
  return JSON.parse(decodeURIComponent(escape(atob(string))));
}

async function shareTask(task) {
  const data = { t: task.text, d: task.deadline };

  const url = `${location.origin}${location.pathname}#share=${encodeURIComponent(encode(data))}`;

  try {
    if (navigator.share) {
      await navigator.share({ title: 'Задача', text: task.text, url });
    } else {
      await navigator.clipboard.writeText(url);
      alert('Ссылка скопирована. Отправьте её другу.');
    }
  } catch {
    // пользователь закрыл окно "Поделиться"
  }
}

function checkIncomingTask() {
  if (!location.hash.startsWith('#share=')) {
    return;
  }

  try {
    const data = decode(decodeURIComponent(location.hash.slice(7)));

    const question = `Вам отправили задачу: «${data.t}». Добавить в список?`;

    if (confirm(question)) {
      tasks.push({
        id: Date.now(),
        text: String(data.t).slice(0, 300),
        completed: false,
        deadline: data.d || null,
        shared: true,
      });

      saveTasks(tasks);
      render();
    }
  } catch {
    alert('Не удалось прочитать ссылку.');
  }

  history.replaceState(null, '', location.pathname);
}

checkIncomingTask();
