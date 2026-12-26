// Observer pattern: views subscribe; the store notifies them after every change.
export function createStore(initial) {
  let state = initial;
  let queue = Promise.resolve();
  const listeners = new Set();

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    set(patch) {
      state = { ...state, ...patch };
      listeners.forEach((listener) => listener());
    },
    // Runs writes one at a time so quick clicks cannot apply out of order.
    run(action) {
      const result = queue.then(action);
      queue = result.catch(() => {});
      return result;
    },
  };
}
