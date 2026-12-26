import { useEffect, useState } from 'react';
import Auth from './Auth.jsx';
import { useApp } from './context.js';
import { ProjectModal, TaskModal } from './Modals.jsx';
import { Assistant, Dashboard, Kanban, Projects, TaskRow } from './Views.jsx';

const PAGES = [['dashboard', '📊 Dashboard'], ['kanban', '📋 Kanban'], ['projects', '🗂️ Projects'], ['ai', '🤖 AI Assistant']];

export default function App() {
  const { user, ready, error, tasks, actions, auth } = useApp();
  const [page, setPage] = useState('dashboard');
  const [query, setQuery] = useState('');
  const [task, setTask] = useState(null);
  const [newProject, setNewProject] = useState(false);
  const [messages, setMessages] = useState([]);

  useEffect(() => { actions.restore(); }, [actions]);

  if (!ready) return null;
  if (!user) return <Auth auth={auth} onAuth={actions.signIn} />;

  const q = query.trim().toLowerCase();
  const results = q ? tasks.filter((t) => `${t.title} ${t.desc ?? ''}`.toLowerCase().includes(q)) : [];

  return (
    <div id="app-screen" className="visible">
      <header className="app-header">
        <div className="app-header-left">
          <a href="./" className="app-logo"><span>⚡</span><span className="app-logo-text">DevFlow</span></a>
          <nav className="app-nav">{PAGES.map(([id, label]) => <button key={id} className={`app-nav-item${page === id ? ' active' : ''}`} onClick={() => { setPage(id); setQuery(''); }}>{label}</button>)}</nav>
        </div>
        <div className="app-header-right">
          <div className="header-search"><input placeholder="Search tasks..." value={query} onChange={(e) => setQuery(e.target.value)} /></div>
          <button className="header-btn ghost" onClick={() => setTask({})}>+ Task</button>
          <button className="header-btn accent" onClick={() => setNewProject(true)}>+ Project</button>
          <button className="header-btn ghost" onClick={() => { setMessages([]); actions.signOut(); }}>Sign out</button>
        </div>
      </header>
      <main className="app-main">
        {error && <div className="form-error" role="alert">{error}</div>}
        {q ? (
          <div className="section-card">
            <div className="search-heading">{results.length} result(s)</div>
            {results.map((t) => <TaskRow key={t.id} task={t} onOpen={setTask} />)}
          </div>
        ) : page === 'kanban' ? <Kanban onOpen={setTask} />
          : page === 'projects' ? <Projects onNew={() => setNewProject(true)} />
          : page === 'ai' ? <Assistant messages={messages} setMessages={setMessages} />
          : <Dashboard onOpen={setTask} />}
      </main>
      {task && <TaskModal task={task} onClose={() => setTask(null)} />}
      {newProject && <ProjectModal onClose={() => setNewProject(false)} />}
    </div>
  );
}
