/* js/api.js — Backend API Layer */

const State = {
  user: null,
  projects: [],
  tasks: [],
  currentPage: 'dashboard',
  apiKey: '',
  aiMessages: []
};

const API = {
  // ---- AUTH ----
  async auth(email, pass, name = null) {
    await delay(350);
    // Demo account
    if (email === 'demo@devflow.io' && pass === 'demo1234') {
      return { id: 'user-demo', name: 'Alex Rivera', email, role: 'Full-Stack Dev', avatar: 'AR' };
    }
    const users = await DB.getAll('users');
    const existing = users.find(u => u.email === email);
    if (name) {
      if (existing) throw new Error('Email already registered');
      const user = {
        id: `user-${Date.now()}`,
        name, email, pass, role: 'Developer',
        avatar: name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
      };
      await DB.put('users', user);
      return user;
    } else {
      if (!existing || existing.pass !== pass) throw new Error('Invalid credentials');
      return existing;
    }
  },

  // ---- PROJECTS ----
  async getProjects() {
    const all = await DB.getAll('projects');
    return all.filter(p => p.userId === State.user.id);
  },

  async createProject(data) {
    const p = {
      id: `proj-${Date.now()}`,
      userId: State.user.id,
      createdAt: new Date().toISOString(),
      ...data
    };
    await DB.put('projects', p);
    return p;
  },

  async deleteProject(id) {
    await DB.delete('projects', id);
    const tasks = (await DB.getAll('tasks')).filter(t => t.projectId === id);
    for (const t of tasks) await DB.delete('tasks', t.id);
  },

  // ---- TASKS ----
  async getTasks() {
    const all = await DB.getAll('tasks');
    return all.filter(t => t.userId === State.user.id);
  },

  async createTask(data) {
    const t = {
      id: `task-${Date.now()}`,
      userId: State.user.id,
      createdAt: new Date().toISOString(),
      status: 'todo',
      ...data
    };
    await DB.put('tasks', t);
    return t;
  },

  async updateTask(task) {
    task.updatedAt = new Date().toISOString();
    await DB.put('tasks', task);
    return task;
  },

  async deleteTask(id) {
    await DB.delete('tasks', id);
  }
};

// ---- SEED DEMO DATA ----
async function seedDemoData() {
  const existing = await DB.getAll('projects');
  if (existing.filter(p => p.userId === 'user-demo').length > 0) return;

  const projs = [
    { name: 'E-Commerce Platform', color: '#0ea5e9', desc: 'Full-stack Next.js + Node.js shop with Stripe payments & Redis caching' },
    { name: 'AI Dashboard', color: '#10b981', desc: 'Real-time analytics with ML predictions & WebSocket updates' },
    { name: 'Mobile API v2', color: '#f59e0b', desc: 'RESTful API refactor with GraphQL subscription layer' },
  ];
  const pIds = [];
  for (const p of projs) {
    const proj = await API.createProject(p);
    pIds.push(proj.id);
  }

  const tasks = [
    { title: 'Implement JWT auth middleware', projectId: pIds[0], priority: 'high', status: 'done', desc: 'Refresh token rotation with Redis blacklist' },
    { title: 'Product catalog responsive UI', projectId: pIds[0], priority: 'medium', status: 'in-progress', desc: 'Grid with filters and infinite scroll' },
    { title: 'Set up Redis caching layer', projectId: pIds[0], priority: 'high', status: 'todo', desc: 'Cache product queries and sessions' },
    { title: 'Checkout unit tests', projectId: pIds[0], priority: 'low', status: 'todo', desc: 'Jest + Supertest integration' },
    { title: 'Build ML prediction endpoint', projectId: pIds[1], priority: 'high', status: 'in-progress', desc: 'Python FastAPI with scikit-learn model' },
    { title: 'WebSocket real-time updates', projectId: pIds[1], priority: 'medium', status: 'todo', desc: 'Socket.IO with namespaced rooms' },
    { title: 'Migrate to PostgreSQL', projectId: pIds[2], priority: 'high', status: 'done', desc: 'Zero-downtime migration from MySQL' },
    { title: 'GraphQL subscriptions', projectId: pIds[2], priority: 'medium', status: 'in-progress', desc: 'PubSub with Redis adapter' },
    { title: 'API rate limiting', projectId: pIds[2], priority: 'low', status: 'done', desc: 'Redis sliding window throttle' },
  ];
  for (const t of tasks) await API.createTask(t);
}

// ---- HELPERS ----
function delay(ms) { return new Promise(r => setTimeout(r, ms)); }
function formatDate(d) {
  if (!d) return '';
  try { return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  catch { return d; }
}
function uid() { return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`; }
