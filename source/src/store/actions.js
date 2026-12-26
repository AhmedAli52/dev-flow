// Connects services to the store: every change is written, then reloaded and published.
export function createActions({ store, auth, workspace }) {
  const userId = () => store.getState().user.id;
  const publish = async (user) =>
    store.set({ user, ready: true, error: '', ...(user ? await workspace.load(user.id) : { projects: [], tasks: [] }) });

  const mutate = (change) => store.run(async () => {
    try {
      await change();
      await publish(store.getState().user);
      return true;
    } catch (e) {
      store.set({ error: e.message });
      return false;
    }
  });

  async function seed(id) {
    const project = await workspace.createProject(id, { name: 'E-Commerce Platform', desc: 'Sample project' });
    for (const [title, status, priority] of [['Add authentication', 'done', 'high'], ['Product catalog UI', 'in-progress', 'medium'], ['Checkout tests', 'todo', 'low']]) {
      await workspace.saveTask(id, { title, status, priority, projectId: project.id });
    }
  }

  return {
    restore: () => store.run(async () => publish(await auth.current())),
    signIn: (user, isDemo) => store.run(async () => {
      if (isDemo && (await workspace.load(user.id)).projects.length === 0) await seed(user.id);
      await publish(user);
    }),
    signOut: () => store.run(async () => { await auth.logout(); await publish(null); }),
    createProject: (data) => mutate(() => workspace.createProject(userId(), data)),
    deleteProject: (id) => mutate(() => workspace.deleteProject(userId(), id)),
    saveTask: (task) => mutate(() => workspace.saveTask(userId(), task)),
    deleteTask: (id) => mutate(() => workspace.deleteTask(id)),
  };
}
