import { useState } from 'react';
import { STATUSES } from '../services/workspace.js';
import { useApp } from './context.js';

import { askAssistant } from '../services/assistant.js';

const percentDone = (tasks) => (tasks.length ? Math.round((tasks.filter((t) => t.status === 'done').length / tasks.length) * 100) : 0);

export function TaskRow({ task, onOpen }) {
  const { actions } = useApp();
  const isDone = task.status === 'done';
  return (
    <div className="task-row" onClick={() => onOpen(task)}>
      <button className={`task-check${isDone ? ' done' : ''}`} onClick={(e) => { e.stopPropagation(); actions.saveTask({ ...task, status: isDone ? 'todo' : 'done' }); }}>{isDone ? '✓' : ''}</button>
      <div className={`task-title-sm${isDone ? ' done' : ''}`}>{task.title}</div>
      <span className={`priority-badge ${task.priority}`}>{task.priority}</span>
    </div>
  );
}

export function Dashboard({ onOpen }) {
  const { user, projects, tasks } = useApp();
  const count = (fn) => tasks.filter(fn).length;
  const stats = [
    ['sky', 'Total Tasks', tasks.length],
    ['emerald', 'Completed', count((t) => t.status === 'done')],
    ['amber', 'In Progress', count((t) => t.status === 'in-progress')],
    ['rose', 'High Priority', count((t) => t.priority === 'high' && t.status !== 'done')],
  ];
  return (
    <>
      <div className="page-header"><div className="page-title">Good to have you back, <em>{user.name.split(' ')[0]}</em></div></div>
      <div className="stats-grid">{stats.map(([c, label, n]) => <div className={`stat-card ${c}`} key={label}><div className="stat-label">{label}</div><div className="stat-value">{n}</div></div>)}</div>
      <div className="dash-grid">
        <div className="section-card">
          <div className="section-head"><div className="section-title">Recent Tasks</div></div>
          {tasks.length === 0 && <div className="empty-state"><div className="empty-title">No tasks yet</div></div>}
          {tasks.slice(-7).reverse().map((t) => <TaskRow key={t.id} task={t} onOpen={onOpen} />)}
        </div>
        <div className="section-card">
          <div className="section-head"><div className="section-title">Project Progress</div></div>
          {projects.map((p) => {
            const pct = percentDone(tasks.filter((t) => t.projectId === p.id));
            return (
              <div className="proj-prog-item" key={p.id}>
                <div className="proj-prog-header"><span>{p.name}</span><span>{pct}%</span></div>
                <div className="prog-bar"><div className="prog-fill" style={{ width: `${pct}%`, background: p.color }} /></div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

export function Kanban({ onOpen }) {
  const { tasks, projects, actions } = useApp();
  return (
    <div className="kanban-wrap">
      {STATUSES.map((status) => {
        const column = tasks.filter((t) => t.status === status);
        return (
          <div className="kanban-col" key={status} onDragOver={(e) => e.preventDefault()} onDrop={(e) => {
            const task = tasks.find((t) => t.id === e.dataTransfer.getData('text/plain'));
            if (task) actions.saveTask({ ...task, status });
          }}>
            <div className="k-col-header"><div className="k-col-title">{status}</div><div className="k-col-count">{column.length}</div></div>
            <div className="k-col-body">
              {column.map((t) => (
                <div className="k-card" key={t.id} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', t.id)} onClick={() => onOpen(t)}>
                  <div className="k-card-proj">{projects.find((p) => p.id === t.projectId)?.name}</div>
                  <div className="k-card-title">{t.title}</div>
                  <div className="k-card-meta">
                    <span className={`priority-badge ${t.priority}`}>{t.priority}</span>
                    {t.dueDate && <span>📅 {t.dueDate}</span>}
                    <button className="k-card-del link" onClick={(e) => { e.stopPropagation(); if (confirm('Delete this task?')) actions.deleteTask(t.id); }}>✕</button>
                  </div>
                </div>
              ))}
              <button className="k-add-btn" onClick={() => onOpen({ status })}>+ Add task</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Projects({ onNew }) {
  const { projects, tasks, actions } = useApp();
  return (
    <div className="projects-grid">
      {projects.map((p) => {
        const own = tasks.filter((t) => t.projectId === p.id);
        return (
          <div className="proj-card" key={p.id}>
            <div className="proj-accent" style={{ background: p.color }} />
            <div className="proj-name">{p.name}</div>
            <div className="proj-desc">{p.desc || 'No description'}</div>
            <div className="proj-stats"><span>📋 {own.length}</span><span>{percentDone(own)}% complete</span></div>
            <button className="proj-btn danger" onClick={() => { if (confirm('Delete project and all its tasks?')) actions.deleteProject(p.id); }}>Delete</button>
          </div>
        );
      })}
      <button className="proj-new-card" onClick={onNew}><div className="proj-new-inner"><div className="proj-new-plus">+</div><div className="proj-new-label">New Project</div></div></button>
    </div>
  );
}

export function Assistant({ messages, setMessages }) {
  const { projects, tasks } = useApp();
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  // The key lives only in this tab and goes only to Google.
  const [apiKey, setApiKey] = useState(() => sessionStorage.getItem('df_key') || '');

  async function send(event) {
    event.preventDefault();
    const prompt = input.trim();
    if (!prompt || busy) return;
    setInput('');
    setBusy(true);
    setMessages((m) => [...m, { role: 'user', text: prompt }]);
    let text;
    try {
      const workspace = `Projects: ${projects.map((p) => p.name).join(', ')}. Tasks: ${tasks.map((t) => `${t.title} [${t.status}]`).join('; ')}`;
      text = await askAssistant({ prompt, workspace, apiKey });
    } catch (e) { text = `Error: ${e.message}`; }
    setMessages((m) => [...m, { role: 'ai', text }]);
    setBusy(false);
  }

  return (
    <div className="ai-layout">
      <div className="ai-topbar"><div className="ai-topbar-title">DevFlow AI</div><div className="ai-topbar-sub">{apiKey ? 'Sends your project and task names to Google Gemini' : 'Demo mode. Add your own Gemini key for real answers.'}</div>
        <input className="ai-input" type="password" aria-label="Gemini API key" placeholder="Your Gemini key (optional)" value={apiKey} onChange={(e) => { setApiKey(e.target.value.trim()); sessionStorage.setItem('df_key', e.target.value.trim()); }} /></div>
      <div className="ai-msgs">
        {messages.map((m, i) => <div className={`ai-msg ${m.role}`} key={i}><div className="ai-bubble">{m.text}</div></div>)}
        {busy && <div className="ai-msg ai"><div className="ai-bubble">Thinking…</div></div>}
      </div>
      <form className="ai-input-row" onSubmit={send}>
        <input className="ai-input" placeholder="Ask about your projects…" value={input} onChange={(e) => setInput(e.target.value)} />
        <button className="ai-send" disabled={busy}>↑</button>
      </form>
    </div>
  );
}
