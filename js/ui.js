const taskList = document.querySelector('#taskList');
const taskCount = document.querySelector('#taskCount');

function isOverdue(task) {
  return !task.completed && task.deadline && new Date(task.deadline) < new Date();
}

function isToday(task) {
  return task.deadline && new Date(task.deadline).toDateString() === new Date().toDateString();
}

export function renderTasks(tasks, filter, editingId = null) {
  taskList.textContent = '';

  const filteredTasks = tasks.filter(task => {
    if (filter === 'active') {
      return !task.completed;
    }

    if (filter === 'completed') {
      return task.completed;
    }

    if (filter === 'today') {
      return !task.completed && isToday(task);
    }

    if (filter === 'overdue') {
      return isOverdue(task);
    }

    if (filter === 'shared') {
      return task.shared;
    }

    return true;
  });

  // задачи с ближайшим дедлайном сверху, без дедлайна — внизу
  filteredTasks.sort((a, b) => {
    if (!a.deadline && !b.deadline) return 0;
    if (!a.deadline) return 1;
    if (!b.deadline) return -1;
    return new Date(a.deadline) - new Date(b.deadline);
  });

  filteredTasks.forEach(task => {
    const taskElement = task.id === editingId
      ? createEditElement(task)
      : createTaskElement(task);

    taskList.appendChild(taskElement);
  });

  updateTaskCount(tasks);
}

function createButton(label, className) {
  const button = document.createElement('button');

  button.textContent = label;
  button.className = className;

  return button;
}

function createTaskElement(task) {
  const li = document.createElement('li');

  li.classList.add('task');

  if (task.completed) {
    li.classList.add('completed');
  }

  if (isOverdue(task)) {
    li.classList.add('overdue');
  }

  li.dataset.id = task.id;

  const checkbox = document.createElement('input');

  checkbox.type = 'checkbox';
  checkbox.checked = task.completed;
  checkbox.classList.add('task-checkbox');

  const text = document.createElement('span');

  text.textContent = task.text;
  text.classList.add('task-text');

  li.appendChild(checkbox);
  li.appendChild(text);

  if (task.deadline) {
    const deadline = document.createElement('span');

    deadline.classList.add('task-deadline');
    deadline.textContent = new Date(task.deadline).toLocaleString('ru-RU', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

    li.appendChild(deadline);
  }

  li.appendChild(createButton('Изм.', 'edit-button'));
  li.appendChild(createButton('Отпр.', 'share-button'));
  li.appendChild(createButton('Удалить', 'delete-button'));

  return li;
}

function createEditElement(task) {
  const li = document.createElement('li');

  li.classList.add('task');
  li.dataset.id = task.id;

  const textInput = document.createElement('input');

  textInput.type = 'text';
  textInput.value = task.text;
  textInput.classList.add('edit-text');

  const deadlineInput = document.createElement('input');

  deadlineInput.type = 'datetime-local';
  deadlineInput.value = task.deadline || '';
  deadlineInput.classList.add('edit-deadline');

  li.appendChild(textInput);
  li.appendChild(deadlineInput);
  li.appendChild(createButton('Сохранить', 'save-button'));
  li.appendChild(createButton('Отмена', 'cancel-button'));

  return li;
}

function updateTaskCount(tasks) {
  const activeTasks = tasks.filter(task => !task.completed);

  taskCount.textContent = activeTasks.length;
}
