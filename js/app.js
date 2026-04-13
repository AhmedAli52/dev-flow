/* js/app.js — Main App Controller */

// ===========================
// AUTH
// ===========================
function toggleAuth(mode) {
  const login = document.getElementById('auth-form-login');
  const reg   = document.getElementById('auth-form-register');
  if (mode === 'register') { login.classList.add('hidden'); reg.classList.remove('hidden'); }
  else                     { login.classList.remove('hidden'); reg.classList.add('hidden'); }
}

async function handleLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-pass').value;
  if (!email || !pass) return toast('Please fill all fields', 'error');
  try {
    const user = await API.auth(email, pass);
    await doLogin(user);
  } catch(e) { toast(e.message, 'error'); }
}

async function handleRegister() {
  const name  = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const pass  = document.getElementById('reg-pass').value;
  if (!name || !email || !pass) return toast('Please fill all fields', 'error');
  if (pass.length < 6) return toast('Password must be 6+ characters', 'error');
  try {
    const user = await API.auth(email, pass, name);
    await doLogin(user);
  } catch(e) { toast(e.message, 'error'); }
}

async function doLogin(user) {
  State.user = user;
  await DB.kvSet('session', user);
  if (user.id === 'user-demo') await seedDemoData();
  State.projects = await API.getProjects();
  State.tasks    = await API.getTasks();
  const key = await DB.kvGet('apiKey');
  if (key) State.apiKey = key;
  showApp();
  toast(`Welcome, ${user.name.split(' ')[0]}! 👋`, 'success');
}

function handleLogout() {
  DB.kvSet('session', null);
  State.user = null; State.projects = []; State.tasks = []; State.aiMessages = [];
  document.getElementById('app-screen').classList.add('hidden');
  document.getElementById('auth-screen').style.display = 'flex';
  toast('Signed out', 'info');
}

function showApp() {
  document.getElementById('auth-screen').style.display = 'none';
  const app = document.getElementById('app-screen');
  app.classList.remove('hidden'); app.classList.add('visible');

  const initials = State.user.avatar || State.user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  document.getElementById('header-avatar').textContent = initials;
  document.getElementById('header-name').textContent = State.user.name.split(' ')[0];

  navigate('dashboard');
}

// ===========================
// NAVIGATION
// ===========================
function navigate(page) {
  State.currentPage = page;
  document.querySelectorAll('.app-nav-item').forEach(n => n.classList.remove('active'));
  const nav = document.getElementById(`nav-${page}`);
  if (nav) nav.classList.add('active');
  // Clear search on navigate
  const si = document.getElementById('search-input');
  if (si) si.value = '';
  renderPage(page);
}

// ===========================
// TASK ACTIONS
// ===========================
async function submitTask() {
  const title = document.getElementById('mt-title').value.trim();
  if (!title) return toast('Task title required', 'error');
  const task = await API.createTask({
    title,
    desc: document.getElementById('mt-desc').value,
    projectId: document.getElementById('mt-proj').value,
    priority: document.getElementById('mt-pri').value,
    status: document.getElementById('mt-status').value,
    dueDate: document.getElementById('mt-due').value,
  });
  State.tasks.push(task);
  closeModal(); renderPage(State.currentPage);
  toast('Task created!', 'success');
}

async function saveTask(id) {
  const task = State.tasks.find(t => t.id === id);
  if (!task) return;
  task.title    = document.getElementById('et-title').value.trim() || task.title;
  task.desc     = document.getElementById('et-desc').value;
  task.status   = document.getElementById('et-status').value;
  task.priority = document.getElementById('et-pri').value;
  await API.updateTask(task);
  closeModal(); renderPage(State.currentPage);
  toast('Task updated!', 'success');
}

async function quickToggle(id) {
  const task = State.tasks.find(t => t.id === id);
  if (!task) return;
  task.status = task.status === 'done' ? 'todo' : 'done';
  await API.updateTask(task);
  renderPage(State.currentPage);
}

async function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  await API.deleteTask(id);
  State.tasks = State.tasks.filter(t => t.id !== id);
  renderPage(State.currentPage);
  toast('Task deleted', 'info');
}

// ===========================
// PROJECT ACTIONS
// ===========================
async function submitProject() {
  const name = document.getElementById('mp-name').value.trim();
  if (!name) return toast('Project name required', 'error');
  const proj = await API.createProject({
    name,
    desc: document.getElementById('mp-desc').value,
    color: document.getElementById('mp-color').value,
    dueDate: document.getElementById('mp-due').value,
  });
  State.projects.push(proj);
  closeModal(); renderPage(State.currentPage);
  toast('Project created!', 'success');
}

async function deleteProject(id) {
  if (!confirm('Delete project and all its tasks?')) return;
  await API.deleteProject(id);
  State.projects = State.projects.filter(p => p.id !== id);
  State.tasks    = State.tasks.filter(t => t.projectId !== id);
  renderPage(State.currentPage);
  toast('Project deleted', 'info');
}

// ===========================
// SETTINGS ACTIONS
// ===========================
async function saveApiKey() {
  const key = document.getElementById('apikey-input').value.trim();
  State.apiKey = key;
  await DB.kvSet('apiKey', key);
  toast('API key saved!', 'success');
  renderPage('settings');
}

async function clearAll() {
  if (!confirm('Delete ALL projects and tasks? This cannot be undone.')) return;
  for (const p of State.projects) await DB.delete('projects', p.id);
  for (const t of State.tasks)    await DB.delete('tasks', t.id);
  State.projects = []; State.tasks = [];
  renderPage(State.currentPage);
  toast('Workspace cleared', 'info');
}

// ===========================
// TOAST
// ===========================
function toast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  t.innerHTML = `<span>${icons[type] || 'ℹ'}</span> ${msg}`;
  container.appendChild(t);
  setTimeout(() => {
    t.style.opacity = '0'; t.style.transform = 'translateX(15px)'; t.style.transition = '.3s';
    setTimeout(() => t.remove(), 300);
  }, 3000);
}

// ===========================
// INIT
// ===========================
async function init() {
  await DB.init();
  const session = await DB.kvGet('session');
  if (session?.id) {
    State.user = session;
    if (session.id === 'user-demo') await seedDemoData();
    State.projects = await API.getProjects();
    State.tasks    = await API.getTasks();
    const key = await DB.kvGet('apiKey');
    if (key) State.apiKey = key;
    showApp();
  }
}

init();
