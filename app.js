'use strict';

// --- State ---
let todos = JSON.parse(localStorage.getItem('todos') || '[]');
let filter = 'all';

// --- DOM refs ---
const form   = document.getElementById('form');
const input  = document.getElementById('input');
const list   = document.getElementById('list');
const footer = document.getElementById('footer');
const count  = document.getElementById('count');
const clear  = document.getElementById('clear');
const dateEl = document.getElementById('date');

// --- Init ---
dateEl.textContent = new Date().toLocaleDateString('ja-JP', {
  year: 'numeric', month: 'long', day: 'numeric', weekday: 'short'
});

render();

// --- Event listeners ---
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  todos.unshift({ id: crypto.randomUUID(), text, completed: false });
  input.value = '';
  save();
  render();
});

list.addEventListener('change', (e) => {
  if (!e.target.matches('.checkbox')) return;
  const id = e.target.closest('.todo-item').dataset.id;
  toggle(id);
});

list.addEventListener('click', (e) => {
  const item = e.target.closest('.todo-item');
  if (!item) return;

  if (e.target.matches('.btn-delete')) {
    remove(item.dataset.id, item);
  }
});

list.addEventListener('dblclick', (e) => {
  if (!e.target.matches('.todo-text')) return;
  startEdit(e.target);
});

list.addEventListener('keydown', (e) => {
  if (!e.target.matches('.todo-text')) return;
  if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); }
  if (e.key === 'Escape') { e.target.blur(); render(); }
});

list.addEventListener('blur', (e) => {
  if (!e.target.matches('.todo-text[contenteditable="true"]')) return;
  finishEdit(e.target);
}, true);

clear.addEventListener('click', () => {
  todos = todos.filter(t => !t.completed);
  save();
  render();
});

document.querySelectorAll('.filter').forEach(btn => {
  btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

// --- Helpers ---
function toggle(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) { todo.completed = !todo.completed; save(); render(); }
}

function remove(id, itemEl) {
  itemEl.classList.add('removing');
  itemEl.addEventListener('transitionend', () => {
    todos = todos.filter(t => t.id !== id);
    save();
    render();
  }, { once: true });
}

function startEdit(el) {
  el.contentEditable = 'true';
  el.focus();
  // Move caret to end
  const range = document.createRange();
  range.selectNodeContents(el);
  range.collapse(false);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}

function finishEdit(el) {
  el.contentEditable = 'false';
  const id = el.closest('.todo-item').dataset.id;
  const text = el.textContent.trim();
  if (!text) {
    todos = todos.filter(t => t.id !== id);
  } else {
    const todo = todos.find(t => t.id === id);
    if (todo) todo.text = text;
  }
  save();
  render();
}

function save() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

function filtered() {
  if (filter === 'active')    return todos.filter(t => !t.completed);
  if (filter === 'completed') return todos.filter(t =>  t.completed);
  return todos;
}

function render() {
  const items = filtered();
  const active = todos.filter(t => !t.completed).length;
  const hasCompleted = todos.some(t => t.completed);

  // Count
  count.textContent = `${active} 件残り`;

  // Clear button visibility
  clear.style.visibility = hasCompleted ? 'visible' : 'hidden';

  // Footer visibility
  footer.style.display = todos.length ? 'flex' : 'none';

  // List
  if (items.length === 0) {
    list.innerHTML = `<li class="empty">${
      filter === 'completed' ? '完了済みのタスクはありません' :
      filter === 'active'    ? '未完了のタスクはありません' :
                               'タスクを追加してみましょう'
    }</li>`;
    return;
  }

  list.innerHTML = items.map(todo => `
    <li class="todo-item${todo.completed ? ' completed' : ''}" data-id="${todo.id}">
      <input type="checkbox" class="checkbox"${todo.completed ? ' checked' : ''} aria-label="完了にする">
      <span class="todo-text" title="ダブルクリックで編集">${escHtml(todo.text)}</span>
      <button class="btn-delete" aria-label="削除">✕</button>
    </li>
  `).join('');
}

function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
