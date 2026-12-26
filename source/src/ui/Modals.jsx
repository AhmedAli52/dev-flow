import { useState } from 'react';
import { PRIORITIES, STATUSES } from '../services/workspace.js';
import { useApp } from './context.js';

const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#f43f5e'];

function Modal({ title, onClose, onSubmit, children }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
        <div className="modal-title">{title}<button type="button" className="modal-close link" onClick={onClose}>✕</button></div>
        {children}
        <div className="modal-footer"><button type="button" className="btn-cancel" onClick={onClose}>Cancel</button><button className="btn-submit">Save</button></div>
      </form>
    </div>
  );
}

const Select = ({ label, value, onChange, options }) => (
  <div className="form-group"><label className="form-label">{label}</label>
    <select className="form-input" value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
    </select>
  </div>
);

export function TaskModal({ task, onClose }) {
  const { projects, actions } = useApp();
  const [form, setForm] = useState({ title: '', desc: '', projectId: '', priority: 'medium', status: 'todo', dueDate: '', ...task });
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <Modal title={task.id ? 'Edit Task' : 'New Task'} onClose={onClose} onSubmit={async () => { if (await actions.saveTask(form)) onClose(); }}>
      <div className="form-group"><label className="form-label">Title *</label><input className="form-input" required value={form.title} onChange={(e) => set('title')(e.target.value)} /></div>
      <div className="form-group"><label className="form-label">Description</label><textarea className="form-input" value={form.desc} onChange={(e) => set('desc')(e.target.value)} /></div>
      <div className="modal-grid">
        <Select label="Project" value={form.projectId} onChange={set('projectId')} options={[['', 'No project'], ...projects.map((p) => [p.id, p.name])]} />
        <Select label="Priority" value={form.priority} onChange={set('priority')} options={PRIORITIES.map((p) => [p, p])} />
        <Select label="Status" value={form.status} onChange={set('status')} options={STATUSES.map((s) => [s, s])} />
        <div className="form-group"><label className="form-label">Due Date</label><input type="date" className="form-input" value={form.dueDate} onChange={(e) => set('dueDate')(e.target.value)} /></div>
      </div>
    </Modal>
  );
}

export function ProjectModal({ onClose }) {
  const { actions } = useApp();
  const [form, setForm] = useState({ name: '', desc: '', color: COLORS[0] });

  return (
    <Modal title="New Project" onClose={onClose} onSubmit={async () => { if (await actions.createProject(form)) onClose(); }}>
      <div className="form-group"><label className="form-label">Name *</label><input className="form-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
      <div className="form-group"><label className="form-label">Description</label><textarea className="form-input" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} /></div>
      <div className="color-swatches">
        {COLORS.map((c) => <button type="button" key={c} aria-label={c} className={`color-swatch${form.color === c ? ' selected' : ''}`} style={{ background: c }} onClick={() => setForm({ ...form, color: c })} />)}
      </div>
    </Modal>
  );
}
