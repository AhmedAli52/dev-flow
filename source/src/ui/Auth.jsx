import { useState } from 'react';

export default function Auth({ onAuth, auth }) {
  const [register, setRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const bind = (key) => ({ className: 'form-input', value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  async function submit(event) {
    event.preventDefault();
    try {
      await onAuth(register ? await auth.register(form.name, form.email, form.password) : await auth.login(form.email, form.password));
    } catch (e) { setError(e.message); }
  }

  async function demo() {
    const [name, email, password] = ['Demo User', 'demo@devflow.io', 'demo1234'];
    try {
      await onAuth(await auth.login(email, password).catch(() => auth.register(name, email, password)), true);
    } catch (e) { setError(e.message); }
  }

  return (
    <div id="auth-screen">
      <a href="./" className="auth-back">← Back</a>
      <div className="auth-split">
        <div className="auth-left">
          <div className="auth-brand"><span>⚡</span><span className="auth-brand-text">DevFlow</span></div>
          <div className="auth-tagline"><span className="auth-tagline-line">Your workspace</span><em className="auth-tagline-line">awaits.</em></div>
        </div>
        <div className="auth-right">
          <form className="auth-card" onSubmit={submit}>
            <div className="auth-card-title">{register ? 'Create account' : 'Sign in'}</div>
            <div className="auth-card-sub">Accounts are stored in this browser only</div>
            {register && <div className="form-group"><label className="form-label">Full Name</label><input {...bind('name')} /></div>}
            <div className="form-group"><label className="form-label">Email</label><input type="email" required {...bind('email')} /></div>
            <div className="form-group"><label className="form-label">Password</label><input type="password" required {...bind('password')} /></div>
            {error && <div className="form-error">{error}</div>}
            <button className="btn-auth">{register ? 'Create Account' : 'Sign In'} →</button>
            <div className="auth-switch">
              <button type="button" className="link" onClick={() => { setRegister(!register); setError(''); }}>{register ? 'Have an account? Sign in' : 'Create an account'}</button>
              {' · '}<button type="button" className="link" onClick={demo}>Try the demo</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
