/* js/db.js — IndexedDB Repository Layer */

const DB = {
  name: 'devflow_db', version: 2, db: null,

  async init() {
    return new Promise((res, rej) => {
      const req = indexedDB.open(this.name, this.version);
      req.onupgradeneeded = e => {
        const db = e.target.result;
        ['users', 'projects', 'tasks'].forEach(s => {
          if (!db.objectStoreNames.contains(s))
            db.createObjectStore(s, { keyPath: 'id' });
        });
        if (!db.objectStoreNames.contains('kv'))
          db.createObjectStore('kv', { keyPath: 'key' });
      };
      req.onsuccess = e => { this.db = e.target.result; res(); };
      req.onerror = () => rej(req.error);
    });
  },

  async get(store, key) {
    return new Promise(res => {
      try {
        const tx = this.db.transaction(store, 'readonly');
        const req = tx.objectStore(store).get(key);
        req.onsuccess = () => res(req.result ?? null);
        req.onerror = () => res(null);
      } catch { res(null); }
    });
  },

  async getAll(store) {
    return new Promise(res => {
      try {
        const tx = this.db.transaction(store, 'readonly');
        const req = tx.objectStore(store).getAll();
        req.onsuccess = () => res(req.result || []);
        req.onerror = () => res([]);
      } catch { res([]); }
    });
  },

  async put(store, data) {
    return new Promise(res => {
      try {
        const tx = this.db.transaction(store, 'readwrite');
        tx.objectStore(store).put(data);
        tx.oncomplete = () => res(data);
        tx.onerror = () => res(null);
      } catch { res(null); }
    });
  },

  async delete(store, key) {
    return new Promise(res => {
      try {
        const tx = this.db.transaction(store, 'readwrite');
        tx.objectStore(store).delete(key);
        tx.oncomplete = () => res(true);
        tx.onerror = () => res(false);
      } catch { res(false); }
    });
  },

  async kvGet(key) {
    const r = await this.get('kv', key);
    return r ? r.value : null;
  },

  async kvSet(key, value) {
    return this.put('kv', { key, value });
  }
};
