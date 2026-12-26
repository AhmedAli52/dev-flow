// Repository layer: the only code that knows data lives in IndexedDB.
const STORES = ['users', 'projects', 'tasks', 'session'];
const done = (request) => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

export async function openRepository(factory = indexedDB, name = 'devflow') {
  const open = factory.open(name, 1);
  open.onupgradeneeded = () => STORES.forEach((s) => open.result.createObjectStore(s, { keyPath: 'id' }));
  const db = await done(open);

  // Resolve writes only after the transaction commits.
  const write = (store, run) => new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    run(tx.objectStore(store));
    tx.oncomplete = () => resolve();
    tx.onabort = tx.onerror = () => reject(tx.error);
  });
  const read = (store) => db.transaction(store, 'readonly').objectStore(store);

  return {
    get: (store, id) => done(read(store).get(id)),
    all: (store) => done(read(store).getAll()),
    put: (store, value) => write(store, (s) => s.put(value)).then(() => value),
    remove: (store, id) => write(store, (s) => s.delete(id)),
    close: () => db.close(),
  };
}
