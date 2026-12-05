/* Two-way sync between the notes on this device and the GitHub repository.
   Loaded by the page and by the service worker (for Background Sync). */
(function (root) {
  'use strict';

  const DB = root.NotesDB;
  const GH = root.GitHub;
  const DIR = 'notes/';
  const LOCK = 'notes-app-sync';

  /* ---------- events: this context + other tabs and the service worker ---------- */
  const listeners = new Set();
  const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('notes-app') : null;
  if (channel) channel.onmessage = (e) => deliver(e.data);

  function deliver(msg) {
    listeners.forEach((fn) => {
      try { fn(msg); } catch (err) { console.error(err); }
    });
  }
  function emit(type, detail) {
    const msg = Object.assign({ type }, detail);
    deliver(msg);
    if (channel) channel.postMessage(msg);
  }
  /* Tell other tabs / the service worker only. */
  function broadcast(type, detail) {
    if (channel) channel.postMessage(Object.assign({ type }, detail));
  }
  function on(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  /* ---------- note helpers ---------- */
  /* The main app (since December 2026) may start a note with a header (YAML front
     matter: notebook, tags, to-do). It isn't part of the title or the snippet. */
  function stripHeader(content) {
    const text = String(content || '');
    if (!text.startsWith('---\n')) return text;
    const end = text.indexOf('\n---', 3);
    if (end < 0 || (end + 4 < text.length && text[end + 4] !== '\n')) return text;
    return text.slice(end + 5);
  }

  function titleOf(content) {
    const first = stripHeader(content).split('\n').find((line) => line.trim()) || '';
    return first.replace(/^\s*#{1,6}\s+/, '').trim().slice(0, 80) || 'Untitled';
  }

  /* Sortable, readable ids: 20261128-153012-k3x9 (UTC time + random). */
  function newId() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    const stamp = `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}-${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}`;
    const rand = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => (b % 36).toString(36)).join('');
    return `${stamp}-${rand}`;
  }

  function createdFromId(id) {
    const m = /^(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})/.exec(id);
    return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) : Date.now();
  }

  const pathOf = (id) => DIR + id + '.md';

  function markAsCopy(content) {
    const lines = content.split('\n');
    const i = lines.findIndex((line) => line.trim());
    if (i === -1) return 'Conflict copy';
    lines[i] = lines[i].replace(/\s+$/, '') + ' (conflict copy)';
    return lines.join('\n');
  }

  async function pool(items, limit, fn) {
    const queue = items.slice();
    const workers = Array.from({ length: Math.min(limit, queue.length) }, async () => {
      while (queue.length) await fn(queue.shift());
    });
    await Promise.all(workers);
  }

  /* ---------- one sync at a time, across the page, other tabs and the service worker ---------- */
  /* If the lock isn't free after this long, take it over. On Android, Chrome can pause a
     background tab while it holds the lock, and a paused tab never releases it. Taking it
     over is safe: GitHub rejects any save based on an out-of-date version, so two syncs
     can't overwrite each other. */
  const LOCK_WAIT = 10000;

  let fallbackChain = Promise.resolve();
  async function withLock(fn) {
    const nav = root.navigator;
    if (!(nav && nav.locks && nav.locks.request)) {
      const next = fallbackChain.then(fn, fn);
      fallbackChain = next.catch(() => {});
      return next;
    }
    const waiting = new AbortController();
    const timer = setTimeout(() => waiting.abort(), LOCK_WAIT);
    try {
      return await nav.locks.request(LOCK, { signal: waiting.signal }, (lock) => {
        clearTimeout(timer);
        return fn(lock);
      });
    } catch (err) {
      if (!waiting.signal.aborted) throw err; // a real error from fn, not a timeout
      console.warn('Notes: the sync lock was held for over ' + LOCK_WAIT / 1000 + 's (probably by a paused tab). Taking it over.');
      return nav.locks.request(LOCK, { steal: true }, fn);
    } finally {
      clearTimeout(timer);
    }
  }

  let running = null;
  let again = false;
  let current = null; // AbortController of the sync running in this page

  /* Cancel this page's running sync, for example because the app is going into the
     background. Changes not yet sent stay marked as unsynced and go with the next sync. */
  function cancel() {
    again = false;
    if (current) current.abort();
  }

  /* Sync now. If a sync is already running, run one more pass after it. */
  function run() {
    if (running) {
      again = true;
      return running;
    }
    running = (async () => {
      try {
        do {
          again = false;
          await withLock(syncOnce);
        } while (again);
      } finally {
        running = null;
      }
    })();
    return running;
  }

  async function syncOnce() {
    const cfg = await DB.kvGet('config');
    if (!cfg) return;
    const controller = new AbortController();
    current = controller;
    emit('sync-start');
    const ctx = { cfg: { ...cfg, signal: controller.signal }, tree: null, pushAgain: false };
    try {
      await push(ctx);
      await pull(ctx);
      if (ctx.pushAgain) {
        ctx.pushAgain = false;
        await push(ctx);
      }
      await DB.kvSet('lastSync', Date.now());
      emit('sync-done');
    } catch (err) {
      emit('sync-error', { message: err.message, kind: err.kind || 'unknown' });
      throw err;
    } finally {
      if (current === controller) current = null;
    }
  }

  /* ---------- push: send changes made on this device ---------- */
  async function push(ctx) {
    const notes = await DB.getAll();
    for (const note of notes) {
      if (!note.dirty) continue;
      if (note.deleted) await pushDelete(ctx, note);
      else if (note.sha || note.content.trim()) await pushContent(ctx, note); // skip brand-new empty notes
    }
  }

  async function save(ctx, id, content, sha, message) {
    const res = await GH.putFile(ctx.cfg, pathOf(id), content, sha, message);
    ctx.tree = res.treeSha;
    // Still dirty if the note was edited (or deleted) while the request was in flight.
    // `base` remembers the version GitHub now has, for merging later edits.
    await DB.update(id, (cur) => (cur ? { ...cur, sha: res.sha, base: content, dirty: cur.deleted || cur.content !== content } : undefined));
  }

  async function pushContent(ctx, note) {
    const content = note.content;
    try {
      await save(ctx, note.id, content, note.sha, (note.sha ? 'Update note: ' : 'Add note: ') + titleOf(content));
      return;
    } catch (err) {
      const changedRemotely = err.kind === 'conflict' || (err.kind === 'notfound' && note.sha);
      if (!changedRemotely) throw err;
    }

    const remote = await GH.getFile(ctx.cfg, pathOf(note.id));
    if (remote && remote.sha === note.sha) return; // GitHub was busy with another commit; retry next sync
    if (!remote) {
      // Deleted on another device, but edited here: bring it back.
      await save(ctx, note.id, content, null, 'Add note: ' + titleOf(content));
      return;
    }
    if (remote.content === content) {
      await DB.update(note.id, (cur) => (cur ? { ...cur, sha: remote.sha, base: content, dirty: cur.deleted || cur.content !== content } : undefined));
      return;
    }

    // Changed here AND on another device. If the two changed different lines, combine them
    // (compared with the last version both had). Otherwise keep both: the other version
    // stays as the note, and this device's version becomes a "(conflict copy)" note.
    let mine = content;
    let merged = null;
    await DB.update(note.id, (cur) => {
      if (!cur) return undefined;
      mine = cur.content;
      merged = typeof cur.base === 'string' && root.merge3 ? root.merge3(cur.base, mine, remote.content) : null;
      if (merged !== null) {
        return { ...cur, content: merged, sha: remote.sha, base: remote.content, dirty: merged !== remote.content, deleted: false, updatedAt: Date.now() };
      }
      return { ...cur, content: remote.content, sha: remote.sha, base: remote.content, dirty: false, deleted: false, updatedAt: Date.now() };
    });
    if (merged !== null) {
      if (merged !== remote.content) ctx.pushAgain = true; // send the combined version
      emit('merged', { title: titleOf(merged) });
      return;
    }
    await DB.put({ id: newId(), content: markAsCopy(mine), updatedAt: Date.now(), sha: null, dirty: true, deleted: false });
    ctx.pushAgain = true;
    emit('conflict', { title: titleOf(remote.content) });
  }

  async function pushDelete(ctx, note) {
    if (note.sha) {
      try {
        const res = await GH.deleteFile(ctx.cfg, pathOf(note.id), note.sha, 'Delete note: ' + titleOf(note.content));
        ctx.tree = res.treeSha;
      } catch (err) {
        if (err.kind === 'conflict') {
          const remote = await GH.getFile(ctx.cfg, pathOf(note.id));
          if (remote && remote.sha === note.sha) return; // GitHub was busy; retry next sync
          if (remote) {
            // Edited on another device since we last saw it: keep that version instead of deleting it.
            await DB.update(note.id, (cur) => (cur && cur.deleted
              ? { ...cur, content: remote.content, sha: remote.sha, base: remote.content, deleted: false, dirty: false, updatedAt: Date.now() }
              : undefined));
            emit('restored', { title: titleOf(remote.content) });
            return;
          }
        } else if (err.kind !== 'notfound') {
          throw err;
        }
      }
    }
    // Gone from GitHub. Forget it here too, unless the user pressed Undo in the meantime.
    await DB.update(note.id, (cur) => (!cur ? undefined : cur.deleted ? null : { ...cur, sha: null, dirty: true }));
  }

  /* ---------- pull: fetch changes made on other devices ---------- */
  async function pull(ctx) {
    // After pushing, read the tree of our own last commit so we're guaranteed to see our writes.
    const tree = await GH.getTree(ctx.cfg, ctx.tree);
    const remote = new Map();
    for (const item of tree) {
      if (item.type !== 'blob' || !item.path.startsWith(DIR) || !item.path.endsWith('.md')) continue;
      const id = item.path.slice(DIR.length, -3);
      if (id && !id.includes('/')) remote.set(id, item.sha);
    }

    const locals = await DB.getAll();
    const byId = new Map(locals.map((n) => [n.id, n]));
    const firstImport = !locals.some((n) => n.sha);

    const changed = [...remote].filter(([id, sha]) => {
      const local = byId.get(id);
      return !local || (!local.dirty && local.sha !== sha);
    });
    await pool(changed, 6, async ([id, sha]) => {
      const content = await GH.getBlob(ctx.cfg, sha);
      await DB.update(id, (cur) => (cur && cur.dirty
        ? undefined // edited here while downloading: keep the local edit, it will conflict-check on push
        : { ...(cur || {}), id, content, sha, base: content, updatedAt: firstImport ? createdFromId(id) : Date.now(), dirty: false, deleted: false }));
    });

    for (const local of locals) {
      if (!local.sha || remote.has(local.id)) continue;
      // Deleted on another device.
      await DB.update(local.id, (cur) => {
        if (!cur || cur.sha !== local.sha) return undefined;
        if (cur.dirty && !cur.deleted) {
          ctx.pushAgain = true;
          return { ...cur, sha: null }; // edited here since: keep it and re-create it
        }
        return null;
      });
    }
  }

  /* ---------- check: download changes from other devices, without sending anything ----------
     One small request asks GitHub for the latest commit. Only if it changed since the last
     check are the notes downloaded. Edits on this device that haven't been sent yet are
     left alone; they go with the next full sync. Skipped if a sync is already running. */
  let checking = null;
  function check() {
    if (running || checking) return checking || Promise.resolve(false);
    checking = (async () => {
      try {
        return await tryLock(checkOnce);
      } catch (err) {
        return false; // a failed check is silent; the next full sync reports real problems
      } finally {
        checking = null;
      }
    })();
    return checking;
  }

  /* Run fn with the lock only if it's free right now; otherwise skip (resolves false). */
  function tryLock(fn) {
    const nav = root.navigator;
    if (!(nav && nav.locks && nav.locks.request)) return fn();
    return nav.locks.request(LOCK, { ifAvailable: true }, (lock) => (lock ? fn() : false));
  }

  async function checkOnce() {
    const cfg = await DB.kvGet('config');
    if (!cfg) return false;
    const controller = new AbortController();
    current = controller;
    try {
      const ctx = { cfg: { ...cfg, signal: controller.signal }, tree: null, pushAgain: false };
      const head = await GH.getHead(ctx.cfg);
      if (head === (await DB.kvGet('remoteHead'))) return false; // nothing new
      await pull(ctx);
      await DB.kvSet('remoteHead', head);
      emit('pulled');
      return true;
    } finally {
      if (current === controller) current = null;
    }
  }

  /* Run fn while no sync can start (used when connecting or disconnecting). */
  const exclusive = (fn) => withLock(fn);

  root.NotesSync = { run, check, cancel, exclusive, on, broadcast, titleOf, newId, stripHeader };
})(self);
