/* Local storage for notes (IndexedDB). Loaded by both the page and the service worker. */
(function (root) {
  'use strict';

  const DB_NAME = 'notes-app';
  const DB_VERSION = 1;
  let dbPromise = null;

  function open() {
    if (!dbPromise) {
      dbPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('notes')) db.createObjectStore('notes', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
        };
        req.onsuccess = () => {
          const db = req.result;
          db.onversionchange = () => { db.close(); dbPromise = null; };
          resolve(db);
        };
        req.onerror = () => { dbPromise = null; reject(req.error); };
      });
    }
    return dbPromise;
  }

  function done(tx) {
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
    });
  }

  function result(req) {
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function read(store, fn) {
    const db = await open();
    return result(fn(db.transaction(store, 'readonly').objectStore(store)));
  }

  async function write(store, fn) {
    const db = await open();
    const tx = db.transaction(store, 'readwrite');
    fn(tx.objectStore(store));
    return done(tx);
  }

  /*
    A note looks like:
    { id, content, updatedAt, sha, dirty, deleted }
      sha     - GitHub's blob sha of the version we last synced (null = never synced)
      dirty   - changed on this device since the last sync
      deleted - deleted on this device, waiting to be deleted on GitHub
  */
  root.NotesDB = {
    getAll: () => read('notes', (s) => s.getAll()),
    get: (id) => read('notes', (s) => s.get(id)),
    put: (note) => write('notes', (s) => s.put(note)),

    /* Read-modify-write one note in a single transaction, so the page and the
       service worker can't overwrite each other's changes.
       fn(current) returns the new note, null to delete it, or undefined to leave it.
       Resolves with whatever fn returned. */
    async update(id, fn) {
      const db = await open();
      const tx = db.transaction('notes', 'readwrite');
      const store = tx.objectStore('notes');
      let out;
      const req = store.get(id);
      req.onsuccess = () => {
        out = fn(req.result);
        if (out === null) store.delete(id);
        else if (out !== undefined) store.put(out);
      };
      await done(tx);
      return out;
    },

    /* Apply fn to every note in one transaction (same return rules as update). */
    async updateAll(fn) {
      const db = await open();
      const tx = db.transaction('notes', 'readwrite');
      const req = tx.objectStore('notes').openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) return;
        const out = fn(cursor.value);
        if (out === null) cursor.delete();
        else if (out !== undefined) cursor.update(out);
        cursor.continue();
      };
      return done(tx);
    },

    kvGet: (key) => read('kv', (s) => s.get(key)),
    kvSet: (key, value) => write('kv', (s) => s.put(value, key)),
    kvDelete: (key) => write('kv', (s) => s.delete(key)),
    clearNotes: () => write('notes', (s) => s.clear()),

    async clearAll() {
      const db = await open();
      const tx = db.transaction(['notes', 'kv'], 'readwrite');
      tx.objectStore('notes').clear();
      tx.objectStore('kv').clear();
      return done(tx);
    },
  };
})(self);
