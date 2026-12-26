import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { openRepository } from './data/repository.js';
import { authService } from './services/auth.js';
import { workspaceService } from './services/workspace.js';
import { createActions } from './store/actions.js';
import { createStore } from './store/store.js';
import App from './ui/App.jsx';
import { AppContext } from './ui/context.js';
import './app.css';

const repo = await openRepository();
const auth = authService(repo);
const store = createStore({ user: null, ready: false, error: '', projects: [], tasks: [] });
const actions = createActions({ store, auth, workspace: workspaceService(repo) });

createRoot(document.getElementById('root')).render(
  <StrictMode><AppContext.Provider value={{ store, actions, auth }}><App /></AppContext.Provider></StrictMode>,
);
