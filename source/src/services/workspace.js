// Business rules for projects and tasks. No UI and no IndexedDB details here.
export const STATUSES = ['todo', 'in-progress', 'review', 'done'];
export const PRIORITIES = ['low', 'medium', 'high'];

export function workspaceService(repo) {
  const mine = async (store, userId) => (await repo.all(store)).filter((x) => x.userId === userId);
  const required = (value, label) => {
    if (!value?.trim()) throw new Error(`${label} is required`);
    return value.trim();
  };
  const create = (store, userId, data) =>
    repo.put(store, { ...data, id: crypto.randomUUID(), userId, createdAt: Date.now() });

  return {
    async load(userId) {
      const byAge = (a, b) => a.createdAt - b.createdAt;
      return { projects: (await mine('projects', userId)).sort(byAge), tasks: (await mine('tasks', userId)).sort(byAge) };
    },
    createProject: (userId, { name, desc = '', color = '#0ea5e9' }) =>
      create('projects', userId, { name: required(name, 'Project name'), desc, color }),
    async deleteProject(userId, projectId) {
      for (const task of await mine('tasks', userId)) if (task.projectId === projectId) await repo.remove('tasks', task.id);
      await repo.remove('projects', projectId);
    },
    saveTask(userId, task) {
      const data = {
        ...task,
        title: required(task.title, 'Task title'),
        status: STATUSES.includes(task.status) ? task.status : 'todo',
        priority: PRIORITIES.includes(task.priority) ? task.priority : 'medium',
      };
      return task.id ? repo.put('tasks', data) : create('tasks', userId, data);
    },
    deleteTask: (id) => repo.remove('tasks', id),
  };
}
