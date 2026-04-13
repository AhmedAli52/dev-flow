/* js/render.js — Page Rendering Layer */

function renderPage(page) {
  const el = document.getElementById('content-area');
  el.style.animation = 'none';
  el.offsetHeight; // reflow
  el.style.animation = 'fadeIn .2s ease';

  switch (page) {
    case 'dashboard': el.innerHTML = renderDashboard(); break;
    case 'kanban':    el.innerHTML = renderKanban(); break;
    case 'projects':  el.innerHTML = renderProjects(); break;
    case 'ai':        el.innerHTML = renderAI(); scrollAI(); break;
    case 'settings':  el.innerHTML = renderSettings(); break;
  }
}

// ===========================
// DASHBOARD
// ===========================
function renderDashboard() {
  const total = State.tasks.length;
  const done  = State.tasks.filter(t => t.status === 'done').length;
  const inProg = State.tasks.filter(t => t.status === 'in-progress').length;
  const high  = State.tasks.filter(t => t.priority === 'high' && t.status !== 'done').length;
  const recent = [...State.tasks].reverse().slice(0, 7);

  return `
  <div class="page-header">
    <div class="page-title">Good to have you back, <em>${State.user.name.split(' ')[0]}</em></div>
    <div class="page-sub">${State.projects.length} projects · ${total} tasks · ${done} completed</div>
  </div>

  <div class="stats-grid">
    <div class="stat-card sky" onclick="navigate('kanban')">
      <div class="stat-label">Total Tasks</div>
      <div class="stat-value">${total}</div>
      <div class="stat-change">↑ ${State.projects.length} projects</div>
      <div class="stat-icon">📋</div>
    </div>
    <div class="stat-card emerald" onclick="navigate('kanban')">
      <div class="stat-label">Completed</div>
      <div class="stat-value">${done}</div>
      <div class="stat-change">${total ? Math.round(done / total * 100) : 0}% rate</div>
      <div class="stat-icon">✅</div>
    </div>
    <div class="stat-card amber">
      <div class="stat-label">In Progress</div>
      <div class="stat-value">${inProg}</div>
      <div class="stat-change">Active now</div>
      <div class="stat-icon">⚡</div>
    </div>
    <div class="stat-card rose">
      <div class="stat-label">High Priority</div>
      <div class="stat-value">${high}</div>
      <div class="stat-change">Needs focus</div>
      <div class="stat-icon">🔥</div>
    </div>
  </div>

  <div class="dash-grid">
    <div class="section-card">
      <div class="section-head">
        <div class="section-title">Recent Tasks</div>
        <span class="section-link" onclick="navigate('kanban')">View kanban →</span>
      </div>
      ${recent.length === 0
        ? `<div class="empty-state"><div class="empty-icon">📭</div><div class="empty-title">No tasks yet</div><div class="empty-sub">Create your first task above</div></div>`
        : recent.map(t => {
            const proj = State.projects.find(p => p.id === t.projectId);
            return `<div class="task-row" onclick="openTaskModal('${t.id}')">
              <div class="task-check ${t.status === 'done' ? 'done' : ''}" onclick="event.stopPropagation();quickToggle('${t.id}')">${t.status === 'done' ? '✓' : ''}</div>
              <div class="task-title-sm ${t.status === 'done' ? 'done' : ''}">${t.title}</div>
              ${proj ? `<span style="font-size:10px;color:var(--text3);margin-right:4px">${proj.name.split(' ')[0]}</span>` : ''}
              <span class="priority-badge ${t.priority}">${t.priority}</span>
            </div>`;
          }).join('')
      }
    </div>

    <div class="right-col">
      <div class="section-card">
        <div class="section-head"><div class="section-title">Project Progress</div></div>
        ${State.projects.slice(0, 3).map(p => {
          const pt = State.tasks.filter(t => t.projectId === p.id);
          const dn = pt.filter(t => t.status === 'done').length;
          const pct = pt.length ? Math.round(dn / pt.length * 100) : 0;
          return `<div class="proj-prog-item">
            <div class="proj-prog-header"><span>${p.name}</span><span>${pct}%</span></div>
            <div class="prog-bar"><div class="prog-fill" style="width:${pct}%;background:${p.color}"></div></div>
          </div>`;
        }).join('') || '<div style="font-size:12px;color:var(--text3)">No projects yet</div>'}
      </div>

      <div class="section-card">
        <div class="section-head"><div class="section-title">Distribution</div></div>
        <div class="dist-grid">
          ${[
            { label: 'To Do',    s: 'todo',        color: 'var(--text3)', bg: 'var(--bg3)' },
            { label: 'Progress', s: 'in-progress',  color: '#fbbf24',     bg: 'rgba(245,158,11,.07)' },
            { label: 'Review',   s: 'review',       color: 'var(--accent3)', bg: 'rgba(14,165,233,.07)' },
            { label: 'Done',     s: 'done',         color: 'var(--green)',  bg: 'rgba(16,185,129,.07)' },
          ].map(d => `<div class="dist-item" style="background:${d.bg}">
            <div class="dist-num" style="color:${d.color}">${State.tasks.filter(t => t.status === d.s).length}</div>
            <div class="dist-label">${d.label}</div>
          </div>`).join('')}
        </div>
      </div>
    </div>
  </div>`;
}

// ===========================
// KANBAN
// ===========================
function renderKanban() {
  const cols = [
    { id: 'todo',        label: 'To Do',       color: '#4a5670' },
    { id: 'in-progress', label: 'In Progress',  color: '#f59e0b' },
    { id: 'review',      label: 'Review',       color: '#0ea5e9' },
    { id: 'done',        label: 'Done',         color: '#10b981' },
  ];
  return `<div class="kanban-wrap">
    ${cols.map(col => {
      const ct = State.tasks.filter(t => t.status === col.id);
      return `<div class="kanban-col">
        <div class="k-col-header">
          <div class="k-col-dot" style="background:${col.color}"></div>
          <div class="k-col-title">${col.label}</div>
          <div class="k-col-count">${ct.length}</div>
        </div>
        <div class="k-col-body">
          ${ct.map(t => renderKCard(t)).join('')}
          <button class="k-add-btn" onclick="openModal('new-task','${col.id}')">+ Add task</button>
        </div>
      </div>`;
    }).join('')}
  </div>`;
}

function renderKCard(t) {
  const proj = State.projects.find(p => p.id === t.projectId);
  return `<div class="k-card" onclick="openTaskModal('${t.id}')">
    ${proj ? `<div class="k-card-proj"><span style="width:5px;height:5px;border-radius:50%;background:${proj.color};display:inline-block"></span> ${proj.name}</div>` : ''}
    <div class="k-card-title">${t.title}</div>
    <div class="k-card-meta">
      <span class="priority-badge ${t.priority}">${t.priority}</span>
      ${t.dueDate ? `<span>📅 ${formatDate(t.dueDate)}</span>` : ''}
      <span class="k-card-del" onclick="event.stopPropagation();deleteTask('${t.id}')">✕</span>
    </div>
  </div>`;
}

// ===========================
// PROJECTS
// ===========================
function renderProjects() {
  return `
  <div class="page-header">
    <div class="page-title">Projects</div>
    <div class="page-sub">${State.projects.length} active workspace${State.projects.length !== 1 ? 's' : ''}</div>
  </div>
  <div class="projects-grid">
    ${State.projects.map(p => {
      const pt = State.tasks.filter(t => t.projectId === p.id);
      const dn = pt.filter(t => t.status === 'done').length;
      const pct = pt.length ? Math.round(dn / pt.length * 100) : 0;
      return `<div class="proj-card">
        <div class="proj-accent" style="background:${p.color}"></div>
        <div class="proj-name">${p.name}</div>
        <div class="proj-desc">${p.desc || 'No description'}</div>
        <div class="proj-prog-bar"><div class="proj-prog-fill" style="width:${pct}%;background:${p.color}"></div></div>
        <div class="proj-stats">
          <span>📋 ${pt.length}</span>
          <span>✅ ${dn} done</span>
          <span>${pct}% complete</span>
        </div>
        <div class="proj-footer">
          <div class="proj-avs">
            ${['#0ea5e9','#ec4899','#10b981'].slice(0,2).map((c,i)=>`<div class="proj-av" style="background:${c}">D${i+1}</div>`).join('')}
          </div>
          <div class="proj-actions">
            <button class="proj-btn" onclick="navigate('kanban')">Tasks</button>
            <button class="proj-btn danger" onclick="deleteProject('${p.id}')">Delete</button>
          </div>
        </div>
      </div>`;
    }).join('')}
    <div class="proj-new-card" onclick="openModal('new-project')">
      <div class="proj-new-inner">
        <div class="proj-new-plus">+</div>
        <div class="proj-new-label">New Project</div>
      </div>
    </div>
  </div>`;
}

// ===========================
// AI ASSISTANT
// ===========================
function renderAI() {
  const msgs = State.aiMessages;
  return `<div class="ai-layout">
    <div class="ai-topbar">
      <div class="ai-status"></div>
      <div>
        <div class="ai-topbar-title">DevFlow AI</div>
        <div class="ai-topbar-sub">Context-aware developer assistant</div>
      </div>
      <span class="gemini-pill">⬡ Gemini 2.0 Flash</span>
    </div>
    <div class="ai-chips">
      ${['Plan my sprint','Review priorities','Architecture advice','Debug strategy','Break down a feature','Write task descriptions'].map(c =>
        `<div class="ai-chip" onclick="aiChipSend('${c}')">${c}</div>`
      ).join('')}
    </div>
    <div class="ai-msgs" id="ai-msgs">
      ${msgs.length === 0
        ? `<div class="ai-msg ai">
            <div class="ai-av ai-side">🤖</div>
            <div class="ai-bubble">
              Hey <strong>${State.user.name.split(' ')[0]}</strong>! I'm DevFlow AI, powered by Gemini 2.0 Flash.<br><br>
              I know your workspace — ${State.projects.length} project${State.projects.length !== 1 ? 's' : ''}, ${State.tasks.length} task${State.tasks.length !== 1 ? 's' : ''}, ${State.tasks.filter(t=>t.status==='done').length} done. Ask me anything about your work. 🚀
            </div>
          </div>`
        : msgs.map(m => `<div class="ai-msg ${m.role}">
            <div class="ai-av ${m.role === 'user' ? 'user-side' : 'ai-side'}">${m.role === 'user' ? (State.user.avatar || 'U') : '🤖'}</div>
            <div class="ai-bubble" style="white-space:pre-wrap">${m.content}</div>
          </div>`).join('')
      }
    </div>
    <div class="ai-input-row">
      <input class="ai-input" id="ai-input" placeholder="Ask anything about your projects..." onkeydown="if(event.key==='Enter')aiSend()">
      <button class="ai-send" onclick="aiSend()">↑</button>
    </div>
  </div>`;
}

function scrollAI() {
  setTimeout(() => {
    const el = document.getElementById('ai-msgs');
    if (el) el.scrollTop = el.scrollHeight;
  }, 80);
}

async function aiSend() {
  const input = document.getElementById('ai-input');
  const msg = input?.value?.trim();
  if (!msg) return;
  input.value = '';

  State.aiMessages.push({ role: 'user', content: msg });
  renderPage('ai');

  // Typing indicator
  const container = document.getElementById('ai-msgs');
  const typing = document.createElement('div');
  typing.className = 'ai-msg ai'; typing.id = 'ai-typing';
  typing.innerHTML = `<div class="ai-av ai-side">🤖</div><div class="ai-bubble"><div class="typing-dots"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div></div>`;
  container?.appendChild(typing);
  container.scrollTop = container.scrollHeight;

  const response = await callGemini(msg);
  typing?.remove();

  State.aiMessages.push({ role: 'ai', content: response });
  renderPage('ai');
}

function aiChipSend(text) {
  const input = document.getElementById('ai-input');
  if (input) { input.value = text; aiSend(); }
}

// ===========================
// SETTINGS
// ===========================
function renderSettings() {
  return `
  <div class="page-header">
    <div class="page-title">Settings</div>
    <div class="page-sub">Manage your account and preferences</div>
  </div>
  <div class="settings-wrap">
    <div class="settings-block">
      <div class="settings-block-title">🤖 AI Configuration</div>
      <p style="font-size:13px;color:var(--text2);margin-bottom:.9rem;line-height:1.7">
        Connect Gemini 2.0 Flash to activate the AI assistant. Get a free key at
        <a href="https://aistudio.google.com" target="_blank" style="color:var(--accent3)">aistudio.google.com</a>
      </p>
      <div style="display:flex;gap:.5rem;margin-bottom:.6rem">
        <input type="password" class="form-input" id="apikey-input" value="${State.apiKey}" placeholder="AIza..." style="flex:1">
        <button class="btn-submit" onclick="saveApiKey()">Save</button>
      </div>
      ${State.apiKey
        ? `<span class="api-ok">✓ Active — AI assistant is live</span>`
        : `<div style="font-size:11px;color:var(--text3)">Without a key, smart fallback responses are used.</div>`
      }
    </div>

    <div class="settings-block">
      <div class="settings-block-title">👤 Profile</div>
      <div class="settings-row">
        <div><div class="settings-row-label">Name</div></div>
        <div class="settings-row-val">${State.user?.name}</div>
      </div>
      <div class="settings-row">
        <div><div class="settings-row-label">Email</div></div>
        <div class="settings-row-val">${State.user?.email}</div>
      </div>
      <div class="settings-row">
        <div><div class="settings-row-label">Role</div></div>
        <div class="settings-row-val">${State.user?.role || 'Developer'}</div>
      </div>
    </div>

    <div class="settings-block">
      <div class="settings-block-title">📊 Workspace</div>
      <div class="settings-row">
        <div><div class="settings-row-label">Projects</div></div>
        <div style="font-size:13px;color:var(--accent3);font-weight:600">${State.projects.length}</div>
      </div>
      <div class="settings-row">
        <div><div class="settings-row-label">Total Tasks</div></div>
        <div style="font-size:13px;color:var(--accent3);font-weight:600">${State.tasks.length}</div>
      </div>
      <div class="settings-row">
        <div><div class="settings-row-label">Completed</div></div>
        <div style="font-size:13px;color:var(--green);font-weight:600">${State.tasks.filter(t => t.status === 'done').length}</div>
      </div>
      <div class="settings-row" style="border:none">
        <div>
          <div class="settings-row-label" style="color:var(--red)">Clear All Data</div>
          <div class="settings-row-desc">Removes all projects and tasks permanently</div>
        </div>
        <button class="btn-danger-sm" onclick="clearAll()">Clear</button>
      </div>
    </div>

    <div class="settings-block" style="border-color:rgba(14,165,233,.2)">
      <div class="settings-block-title">ℹ️ About DevFlow</div>
      <div style="font-size:13px;color:var(--text2);line-height:1.9">
        <strong style="color:var(--text)">DevFlow v2.0.0</strong><br>
        <span style="font-family:var(--mono);font-size:11px;color:var(--text3)">
          Frontend · Vanilla JS + CSS3 (no framework)<br>
          Database · IndexedDB with Repository pattern<br>
          AI Layer · Gemini 2.0 Flash (context-aware)<br>
          Auth · Persistent sessions via IndexedDB<br>
          Pattern · MVC + Repository + Service Layer
        </span>
      </div>
    </div>

    <div style="padding:.6rem 0">
      <button class="btn-danger-sm" onclick="handleLogout()" style="width:100%;justify-content:center;display:flex">Sign Out</button>
    </div>
  </div>`;
}

// ===========================
// MODALS
// ===========================
function openModal(type, defaultStatus = 'todo') {
  const overlay = document.getElementById('modal-overlay');
  const content = document.getElementById('modal-content');
  overlay.classList.remove('hidden');

  if (type === 'new-task') {
    content.innerHTML = `
    <div class="modal-title">New Task <div class="modal-close" onclick="closeModal()">✕</div></div>
    <div class="form-group"><label class="form-label">Title *</label><input type="text" id="mt-title" class="form-input" placeholder="e.g. Implement rate limiting"></div>
    <div class="form-group"><label class="form-label">Description</label><textarea id="mt-desc" class="form-input" placeholder="Task details..."></textarea></div>
    <div class="modal-grid">
      <div class="form-group"><label class="form-label">Project</label>
        <select id="mt-proj" class="form-input">
          <option value="">No project</option>
          ${State.projects.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label class="form-label">Priority</label>
        <select id="mt-pri" class="form-input">
          <option value="low">Low</option><option value="medium" selected>Medium</option><option value="high">High</option>
        </select>
      </div>
      <div class="form-group"><label class="form-label">Status</label>
        <select id="mt-status" class="form-input">
          <option value="todo" ${defaultStatus==='todo'?'selected':''}>To Do</option>
          <option value="in-progress" ${defaultStatus==='in-progress'?'selected':''}>In Progress</option>
          <option value="review" ${defaultStatus==='review'?'selected':''}>Review</option>
          <option value="done" ${defaultStatus==='done'?'selected':''}>Done</option>
        </select>
      </div>
      <div class="form-group"><label class="form-label">Due Date</label><input type="date" id="mt-due" class="form-input"></div>
    </div>
    <div class="modal-footer">
      <button class="btn-cancel" onclick="closeModal()">Cancel</button>
      <button class="btn-submit" onclick="submitTask()">Create Task</button>
    </div>`;
  }
  else if (type === 'new-project') {
    const colors = ['#0ea5e9','#10b981','#f59e0b','#8b5cf6','#ec4899','#f43f5e','#06b6d4','#14b8a6'];
    content.innerHTML = `
    <div class="modal-title">New Project <div class="modal-close" onclick="closeModal()">✕</div></div>
    <div class="form-group"><label class="form-label">Name *</label><input type="text" id="mp-name" class="form-input" placeholder="e.g. E-Commerce Platform"></div>
    <div class="form-group"><label class="form-label">Description</label><textarea id="mp-desc" class="form-input" placeholder="What are you building?"></textarea></div>
    <div class="form-group">
      <label class="form-label">Accent Color</label>
      <div class="color-swatches" id="color-swatches">
        ${colors.map((c, i) => `<div class="color-swatch ${i===0?'selected':''}" style="background:${c}" data-color="${c}" onclick="pickColor('${c}')"></div>`).join('')}
      </div>
      <input type="hidden" id="mp-color" value="${colors[0]}">
    </div>
    <div class="form-group"><label class="form-label">Due Date</label><input type="date" id="mp-due" class="form-input"></div>
    <div class="modal-footer">
      <button class="btn-cancel" onclick="closeModal()">Cancel</button>
      <button class="btn-submit" onclick="submitProject()">Create Project</button>
    </div>`;
  }
}

function openTaskModal(taskId) {
  const task = State.tasks.find(t => t.id === taskId);
  if (!task) return;
  const proj = State.projects.find(p => p.id === task.projectId);
  const overlay = document.getElementById('modal-overlay');
  const content = document.getElementById('modal-content');
  overlay.classList.remove('hidden');
  content.innerHTML = `
  <div class="modal-title">
    <span style="display:flex;align-items:center;gap:8px">
      <span class="priority-badge ${task.priority}">${task.priority}</span> Edit Task
    </span>
    <div class="modal-close" onclick="closeModal()">✕</div>
  </div>
  <div class="form-group"><label class="form-label">Title</label><input type="text" id="et-title" class="form-input" value="${task.title}"></div>
  <div class="form-group"><label class="form-label">Description</label><textarea id="et-desc" class="form-input">${task.desc || ''}</textarea></div>
  <div class="modal-grid">
    <div class="form-group"><label class="form-label">Status</label>
      <select id="et-status" class="form-input">
        ${['todo','in-progress','review','done'].map(s => `<option value="${s}" ${task.status===s?'selected':''}>${s}</option>`).join('')}
      </select>
    </div>
    <div class="form-group"><label class="form-label">Priority</label>
      <select id="et-pri" class="form-input">
        ${['low','medium','high'].map(p => `<option value="${p}" ${task.priority===p?'selected':''}>${p}</option>`).join('')}
      </select>
    </div>
  </div>
  ${proj ? `<div style="font-size:12px;color:var(--text3);margin-bottom:.5rem">Project: <strong style="color:${proj.color}">${proj.name}</strong></div>` : ''}
  <div class="modal-footer">
    <button class="btn-danger-sm" onclick="deleteTask('${task.id}');closeModal()">Delete</button>
    <button class="btn-cancel" onclick="closeModal()">Cancel</button>
    <button class="btn-submit" onclick="saveTask('${task.id}')">Save Changes</button>
  </div>`;
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}

function pickColor(color) {
  document.querySelectorAll('.color-swatch').forEach(s => {
    s.classList.toggle('selected', s.dataset.color === color);
  });
  document.getElementById('mp-color').value = color;
}

// ===========================
// SEARCH
// ===========================
function handleSearch(query) {
  if (!query.trim()) { renderPage(State.currentPage); return; }
  const q = query.toLowerCase();
  const results = State.tasks.filter(t =>
    t.title.toLowerCase().includes(q) || (t.desc || '').toLowerCase().includes(q)
  );
  const el = document.getElementById('content-area');
  el.innerHTML = `
  <div class="search-heading">Found <strong>${results.length}</strong> result${results.length !== 1 ? 's' : ''} for "<em>${query}</em>"</div>
  <div class="section-card" style="margin-top:.75rem">
    ${results.length === 0
      ? `<div class="empty-state"><div class="empty-icon">🔍</div><div class="empty-title">No results</div></div>`
      : results.map(t => {
          const proj = State.projects.find(p => p.id === t.projectId);
          return `<div class="task-row" onclick="openTaskModal('${t.id}')">
            <div class="task-check ${t.status === 'done' ? 'done' : ''}">✓</div>
            <div style="flex:1">
              <div class="task-title-sm ${t.status === 'done' ? 'done' : ''}">${t.title}</div>
              ${proj ? `<div style="font-size:11px;color:var(--text3)">${proj.name}</div>` : ''}
            </div>
            <span class="priority-badge ${t.priority}">${t.priority}</span>
          </div>`;
        }).join('')
    }
  </div>`;
}
