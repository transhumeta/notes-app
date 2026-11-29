/* Notes: the user interface. Depends on db.js, github.js and sync.js. */
(function () {
  'use strict';

  const DB = self.NotesDB;
  const GH = self.GitHub;
  const Sync = self.NotesSync;

  const SAVE_DELAY = 300;    // ms after typing stops before saving on the device
  // Sync with GitHub every 5 minutes while the app is open (and whenever the sync button
  // is pressed). The tests set NOTES_SYNC_EVERY to a few seconds.
  const SYNC_EVERY = self.NOTES_SYNC_EVERY || 5 * 60 * 1000;
  // While the app is open, check GitHub this often (10 seconds) for changes from other devices
  // (download only; one small request when nothing changed).
  const CHECK_EVERY = self.NOTES_CHECK_EVERY || 10 * 1000;
  const narrow = window.matchMedia('(max-width: 760px)');

  const byId = (id) => document.getElementById(id);
  const els = {
    setup: byId('setup'),
    setupTitle: byId('setup-title'),
    setupDone: byId('setup-done'),
    phoneSection: byId('phone-section'),
    qrShow: byId('qr-show'),
    qrPanel: byId('qr-panel'),
    qrCode: byId('qr-code'),
    qrCountdown: byId('qr-countdown'),
    qrHide: byId('qr-hide'),
    replaceTokenBtn: byId('replace-token-btn'),
    tokenForm: byId('token-form'),
    tokenLink: byId('token-link'),
    pasteBtn: byId('paste-btn'),
    repoPicker: byId('repo-picker'),
    repoOptions: byId('repo-options'),
    repoField: byId('repo-field'),
    setupLede: byId('setup-lede'),
    setupRepo: byId('setup-repo'),
    setupToken: byId('setup-token'),
    setupError: byId('setup-error'),
    setupSubmit: byId('setup-submit'),
    setupCancel: byId('setup-cancel'),
    deviceText: byId('device-text'),
    exportBtn: byId('export-btn'),
    disconnectActions: byId('disconnect-actions'),
    setupDisconnect: byId('setup-disconnect'),
    setupWipe: byId('setup-wipe'),
    main: byId('main'),
    nudge: byId('nudge'),
    nudgeConnect: byId('nudge-connect'),
    nudgeDismiss: byId('nudge-dismiss'),
    list: byId('note-list'),
    emptyList: byId('empty-list'),
    search: byId('search'),
    newBtn: byId('new-btn'),
    syncBtn: byId('sync-btn'),
    syncLabel: byId('sync-label'),
    settingsBtn: byId('settings-btn'),
    editor: byId('editor'),
    backBtn: byId('back-btn'),
    deleteBtn: byId('delete-btn'),
    noteMeta: byId('note-meta'),
    noNote: byId('no-note'),
    updateBanner: byId('update-banner'),
    updateBtn: byId('update-btn'),
    toast: byId('toast'),
    toastMsg: byId('toast-msg'),
    toastAction: byId('toast-action'),
    sortSelect: byId('sort-select'),
    tagBar: byId('tag-bar'),
    tokenWarning: byId('token-warning'),
    tokenWarningText: byId('token-warning-text'),
    tokenWarningBtn: byId('token-warning-btn'),
    pinBtn: byId('pin-btn'),
    previewBtn: byId('preview-btn'),
    historyBtn: byId('history-btn'),
    preview: byId('preview'),
    historyPanel: byId('history-panel'),
    historyClose: byId('history-close'),
    historyStatus: byId('history-status'),
    historyList: byId('history-list'),
    historyView: byId('history-view'),
    historyViewTitle: byId('history-view-title'),
    historyRestore: byId('history-restore'),
    historyContent: byId('history-content'),
    standbyBanner: byId('standby-banner'),
    standbyBtn: byId('standby-btn'),
    connectedExtras: byId('connected-extras'),
    tokenExpiryText: byId('token-expiry-text'),
    tokenExpiryChange: byId('token-expiry-change'),
    tokenExpiryField: byId('token-expiry-field'),
    tokenExpiryInput: byId('token-expiry-input'),
    deletedBtn: byId('deleted-btn'),
    deletedPanel: byId('deleted-panel'),
    deletedStatus: byId('deleted-status'),
    deletedList: byId('deleted-list'),
  };

  const state = {
    config: null,
    notes: [],
    currentId: null,
    query: '',
    syncing: false,
    syncError: null,       // { message, kind } from the last failed sync
    lastSync: 0,
    saveTimer: null,
    saving: null,          // promise while a save is in flight
    syncTimer: null,
    lastAttempt: 0,        // when this page last tried to sync (succeeded or not)
    checkTimer: null,
    checkLoop: 0,
    reg: null,             // service worker registration
    updateRequested: false,
    editorInHistory: false,
    ignorePop: false,
    wipeArmed: false,
    busy: false,
    nudgeDismissedAt: 0,
    persistAsked: false,
    // Preferences kept on this device
    sort: 'edited',        // 'edited' | 'created' | 'title'
    pinned: new Set(),     // ids of pinned notes
    preview: false,        // show notes formatted instead of the editor
    tagFilter: null,       // show only notes with this #tag
    // Several windows/tabs: only the one you last used syncs
    pageId: Sync.newId(),
    standby: false,
    history: null,         // { id, versions: [{ sha, message, date }], selected }
  };

  const DAY = 24 * 60 * 60 * 1000;
  const TOKEN_DAYS = 366;          // what the "Create a token" link pre-fills on GitHub
  const TOKEN_WARN = 14 * DAY;     // warn this long before the token expires

  const NUDGE_SNOOZE = 7 * 24 * 60 * 60 * 1000; // "Not now" hides the backup prompt for a week

  /* ---------- helpers ---------- */

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  const current = () => state.notes.find((n) => n.id === state.currentId) || null;
  const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function isPending(note) {
    if (!state.config || !note.dirty) return false; // without GitHub there's nothing to sync to
    if (!note.sha && (note.deleted || !note.content.trim())) return false; // nothing to send
    return true;
  }
  const pendingCount = () => state.notes.filter(isPending).length;
  const noteCount = () => state.notes.filter((n) => !n.deleted && n.content.trim()).length;

  /* Ask the browser not to clear our storage when space runs low. Without GitHub,
     this device holds the only copy. Chrome decides silently; Firefox may ask once. */
  function askPersistentStorage() {
    if (state.persistAsked || !navigator.storage || !navigator.storage.persist) return;
    state.persistAsked = true;
    navigator.storage.persisted().then((granted) => granted || navigator.storage.persist()).catch(() => {});
  }

  function snippetOf(content) {
    return content
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(1)
      .filter((line) => !/^```/.test(line) && !/^([-*_])(\s*\1){2,}$/.test(line))
      .map((line) => line
        .replace(/^(#{1,6}|[-*+>]|\d+[.)])\s+/, '')
        .replace(/^\[([ xX])\]\s+/, (m, c) => (c === ' ' ? '☐ ' : '☑ '))
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/(\*\*|__|~~|`)(.+?)\1/g, '$2')
        .replace(/(^|\s)[*_]([^*_\s][^*_]*)[*_](?=\s|$|[.,;:!?])/g, '$1$2'))
      .join(' ')
      .slice(0, 160);
  }

  function relTime(ts) {
    const minutes = Math.round((Date.now() - ts) / 60000);
    if (minutes < 1) return 'just now';
    if (minutes < 60) return minutes + ' min ago';
    const hours = Math.round(minutes / 60);
    if (hours < 24) return hours + (hours === 1 ? ' hour ago' : ' hours ago');
    const d = new Date(ts);
    const now = new Date();
    if (d >= new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)) return 'yesterday';
    return d.toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric',
    });
  }

  function describeError(err, context) {
    switch (err && err.kind) {
      case 'network':
        return "Can't reach GitHub. Check your internet connection.";
      case 'auth':
        return context === 'setup'
          ? "GitHub didn't accept this token. Check that you copied all of it and that it hasn't expired."
          : 'GitHub no longer accepts your token. It may have expired. Add a new one in Settings.';
      case 'notfound':
        return "Repository not found, or the token doesn't have access to it.";
      case 'forbidden':
        return "The token isn't allowed to change this repository. Give it Contents: Read and write.";
      case 'ratelimit':
        return 'GitHub is limiting requests right now. Try again in a few minutes.';
      default:
        return 'GitHub error: ' + ((err && err.message) || 'unknown problem');
    }
  }

  /* ---------- rendering ---------- */

  function render() {
    renderList();
    renderEditor();
    renderStatus();
    renderNudge();
    renderTokenWarning();
  }

  /* ---------- token expiry ----------
     GitHub doesn't let web pages read a token's expiry date, so the app remembers when the
     token was added and assumes the one-year expiry the "Create a token" link pre-fills.
     You can correct the date in Settings. */
  const fmtDate = (ts) => new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

  function tokenExpiry() {
    const c = state.config;
    return c && c.tokenExpires ? c.tokenExpires : null;
  }

  function renderTokenWarning() {
    const exp = tokenExpiry();
    const hasError = state.syncError && state.syncError.kind === 'auth';
    const show = !!exp && !hasError && exp - Date.now() < TOKEN_WARN;
    els.tokenWarning.hidden = !show;
    if (!show) return;
    const days = Math.ceil((exp - Date.now()) / DAY);
    els.tokenWarningText.replaceChildren(
      el('strong', null, days > 0 ? `Your GitHub token expires in ${days} day${days === 1 ? '' : 's'}` : 'Your GitHub token may have expired'),
      ` (${fmtDate(exp)}). Create a new one so syncing doesn't stop.`
    );
  }

  function renderTokenExpiry() {
    const exp = tokenExpiry();
    els.tokenExpiryText.textContent = exp
      ? `Your token expires around ${fmtDate(exp)}.`
      : 'The token’s expiry date isn’t known.';
  }

  async function setTokenExpiry(ts) {
    const cfg = { ...state.config, tokenExpires: ts };
    await DB.kvSet('config', cfg);
    state.config = cfg;
    Sync.broadcast('config-changed');
  }

  function renderNudge() {
    const snoozed = Date.now() - state.nudgeDismissedAt < NUDGE_SNOOZE;
    els.nudge.hidden = !!state.config || snoozed || noteCount() === 0;
  }

  const createdAt = (n) => {
    const m = /^(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})/.exec(n.id);
    return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) : n.updatedAt;
  };
  const SORTS = {
    edited: (a, b) => b.updatedAt - a.updatedAt,
    created: (a, b) => createdAt(b) - createdAt(a) || b.updatedAt - a.updatedAt,
    title: (a, b) => Sync.titleOf(a.content).localeCompare(Sync.titleOf(b.content), undefined, { sensitivity: 'base', numeric: true }),
  };

  function visibleNotes() {
    const q = state.query.trim().toLowerCase();
    const tag = state.tagFilter;
    const sort = SORTS[state.sort] || SORTS.edited;
    return state.notes
      .filter((n) => !n.deleted && (n.content.trim() || n.id === state.currentId))
      .filter((n) => !q || n.content.toLowerCase().includes(q))
      .filter((n) => !tag || n.id === state.currentId || self.Markdown.tagsOf(n.content).includes(tag))
      .sort((a, b) => (state.pinned.has(b.id) - state.pinned.has(a.id)) || sort(a, b));
  }

  function renderList() {
    renderTags();
    const notes = visibleNotes();
    els.list.replaceChildren(...notes.map(noteItem));
    els.emptyList.hidden = notes.length > 0;
    els.emptyList.textContent = state.query.trim()
      ? 'No notes match your search.'
      : state.tagFilter ? 'No notes with this tag.' : 'No notes yet.';
  }

  /* #tags used in your notes, as filter buttons above the list. */
  function renderTags() {
    const counts = new Map();
    for (const n of state.notes) {
      if (n.deleted) continue;
      for (const t of self.Markdown.tagsOf(n.content)) counts.set(t, (counts.get(t) || 0) + 1);
    }
    if (state.tagFilter && !counts.has(state.tagFilter)) state.tagFilter = null;
    const tags = [...counts.keys()].sort();
    els.tagBar.hidden = tags.length === 0;
    els.tagBar.replaceChildren(...tags.map((t) => {
      const chip = el('button', 'tag-chip', '#' + t);
      chip.type = 'button';
      chip.dataset.tag = t;
      chip.setAttribute('aria-pressed', String(state.tagFilter === t));
      return chip;
    }));
  }

  function noteItem(note) {
    const btn = el('button', 'note-item');
    btn.type = 'button';
    btn.dataset.id = note.id;
    if (note.id === state.currentId) btn.setAttribute('aria-current', 'true');

    const when = el('span', 'note-when', capitalize(relTime(note.updatedAt)));
    if (isPending(note)) {
      const dot = el('span', 'unsynced-dot');
      dot.title = 'Not synced yet';
      when.append(dot, el('span', 'sr-only', ', not synced yet'));
    }
    const title = el('span', 'note-title');
    if (state.pinned.has(note.id)) {
      const NS = 'http://www.w3.org/2000/svg';
      const pin = document.createElementNS(NS, 'svg');
      pin.setAttribute('viewBox', '0 0 24 24');
      pin.setAttribute('class', 'pin-mark');
      pin.setAttribute('aria-hidden', 'true');
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('fill', 'currentColor');
      path.setAttribute('d', 'M16 3a1 1 0 0 1 0 2 1 1 0 0 0-1 1v4.76a2 2 0 0 0 1.11 1.79l1.78.9A2 2 0 0 1 19 15.24V16a1 1 0 0 1-1 1h-5v4a1 1 0 0 1-2 0v-4H6a1 1 0 0 1-1-1v-.76a2 2 0 0 1 1.11-1.79l1.78-.9A2 2 0 0 0 9 10.76V6a1 1 0 0 0-1-1 1 1 0 0 1 0-2z');
      pin.append(path);
      title.append(pin, el('span', 'sr-only', 'Pinned: '));
    }
    title.append(Sync.titleOf(note.content));
    btn.append(
      title,
      el('span', 'note-snippet', snippetOf(note.content) || ' '),
      when
    );
    const li = el('li');
    li.append(btn);
    return li;
  }

  function renderEditor() {
    const note = current();
    els.main.classList.toggle('show-editor', !!note);
    const previewing = !!note && state.preview;
    els.editor.hidden = !note || previewing;
    els.preview.hidden = !previewing;
    if (previewing) renderPreview(note);
    els.noNote.hidden = !!note;
    for (const b of [els.deleteBtn, els.pinBtn, els.previewBtn]) b.disabled = !note;
    els.historyBtn.disabled = !note || !state.config;
    els.pinBtn.setAttribute('aria-pressed', String(!!note && state.pinned.has(note.id)));
    els.pinBtn.setAttribute('aria-label', note && state.pinned.has(note.id) ? 'Unpin note' : 'Pin note');
    els.previewBtn.setAttribute('aria-pressed', String(state.preview));
    if (!note) els.noteMeta.textContent = '';
    else if (!note.sha && !note.content.trim()) els.noteMeta.textContent = 'New note';
    else els.noteMeta.textContent = 'Edited ' + relTime(note.updatedAt) + (isPending(note) ? ' · not synced yet' : '');
  }

  /* ---------- Markdown preview ---------- */
  let previewOf = null; // the text currently shown in the preview
  function renderPreview(note) {
    const text = els.editor.value;
    if (previewOf === text && els.preview.childNodes.length) return;
    previewOf = text;
    if (text.trim()) els.preview.replaceChildren(self.Markdown.render(text));
    else els.preview.replaceChildren(el('p', 'empty-preview', 'Nothing to preview yet.'));
  }

  async function setPreview(on) {
    if (on) await flushSave();
    state.preview = on;
    Prefs.set('preview', on);
    previewOf = null;
    renderEditor();
    if (!on && current()) els.editor.focus();
  }

  /* Ticking a checkbox in the preview ticks it in the note. */
  function onPreviewClick(e) {
    const box = e.target.closest('input[type="checkbox"][data-line]');
    if (!box) return;
    els.editor.value = self.Markdown.toggleTask(els.editor.value, Number(box.dataset.line), box.checked);
    previewOf = els.editor.value; // the checkbox already shows the new state
    saveNow();
  }

  /* ---------- pin (kept on this device) ---------- */
  function togglePin() {
    const id = state.currentId;
    if (!id) return;
    if (state.pinned.has(id)) state.pinned.delete(id);
    else state.pinned.add(id);
    Prefs.set('pinned', [...state.pinned]);
    renderList();
    renderEditor();
  }

  /* ---------- storage that doesn't answer (fix for paused tabs) ----------
     If a paused Notes tab elsewhere is holding the device storage, reads and saves here
     wait. Instead of looking frozen, say what's happening. */
  const DB_SLOW_MS = 3000;
  let dbWaits = 0;
  let dbNoticeShown = false;

  function watchDb(promise) {
    let slow = false;
    const timer = setTimeout(() => {
      slow = true;
      dbWaits++;
      renderStatus();
      if (!dbNoticeShown) {
        dbNoticeShown = true;
        showToast('Notes is waiting for another Notes window or tab. If this doesn’t clear, close the other Notes tabs in your browser.', null, null, 10000);
      }
    }, DB_SLOW_MS);
    const done = () => {
      clearTimeout(timer);
      if (!slow) return;
      dbWaits--;
      if (dbWaits === 0) {
        dbNoticeShown = false;
        hideToast();
      }
      renderStatus();
    };
    promise.then(done, done);
    return promise;
  }

  function renderStatus() {
    const pending = pendingCount();
    const err = state.syncError;
    let kind;
    let label;
    let title;
    if (dbWaits > 0) {
      kind = 'pending';
      label = 'Waiting…';
      title = 'Another Notes window or tab is busy with this device’s storage. Close other Notes tabs if this doesn’t clear.';
    } else if (!state.config) {
      kind = noteCount() ? 'local' : 'off';
      label = noteCount() ? 'Not backed up' : 'Set up sync';
      title = 'Your notes are saved only on this device. Click to back them up and sync them with GitHub.';
    } else if (state.syncing) {
      kind = 'syncing';
      label = 'Syncing…';
      title = 'Syncing with GitHub';
    } else if (!navigator.onLine || (err && err.kind === 'network')) {
      kind = 'offline';
      label = pending ? `Offline · ${pending} unsynced` : 'Offline';
      title = 'Changes are saved on this device and will sync once you are back online.';
    } else if (err) {
      kind = 'error';
      label = err.kind === 'auth' ? 'Token rejected' : 'Sync error';
      title = describeError(err);
    } else if (pending) {
      kind = 'pending';
      label = `${pending} unsynced`;
      title = 'Saved on this device. Sent to GitHub when you leave the note, or within 5 minutes. Click to sync now.';
    } else if (!state.lastSync) {
      kind = 'pending';
      label = 'Sync now';
      title = 'Sync now';
    } else {
      kind = 'ok';
      label = 'Synced';
      title = `Last synced ${relTime(state.lastSync)}. Sends your changes when you leave a note (or every 5 minutes) and checks for changes from your other devices every 10 seconds. Click to sync now.`;
    }
    els.syncBtn.dataset.state = kind;
    els.syncLabel.textContent = label;
    els.syncBtn.title = title;
  }

  /* ---------- notes ---------- */

  async function reloadNotes() {
    state.notes = await watchDb(DB.getAll());
    state.lastSync = (await watchDb(DB.kvGet('lastSync'))) || 0;
    const note = current();
    if (state.currentId && (!note || note.deleted)) {
      requestCloseEditor(); // deleted on another device
      return;
    }
    // Show changes that sync pulled in, unless the user is in the middle of typing.
    if (note && !state.saveTimer && !state.saving && els.editor.value !== note.content) {
      const { selectionStart, selectionEnd } = els.editor;
      els.editor.value = note.content;
      els.editor.setSelectionRange(Math.min(selectionStart, note.content.length), Math.min(selectionEnd, note.content.length));
    }
    render();
  }

  /* Switching notes updates the screen immediately (so nothing typed is lost);
     saving the previous note finishes in the background. flushSave() reads the
     editor synchronously, before it's swapped. */
  async function openNote(id) {
    if (id === state.currentId) return;
    const previous = state.currentId;
    state.history = null;
    els.historyPanel.hidden = true;
    const saved = flushSave();
    state.currentId = id;
    const note = current();
    els.editor.value = note ? note.content : '';
    els.editor.scrollTop = 0;
    pushEditorHistory();
    render();
    await saved;
    await discardIfEmpty(previous);
    sendIfChanged(previous);
    renderList();
  }

  async function createNote(content) {
    const previous = state.currentId;
    state.history = null;
    els.historyPanel.hidden = true;
    const saved = flushSave();
    const note = { id: Sync.newId(), content: content || '', updatedAt: Date.now(), sha: null, dirty: true, deleted: false };
    const stored = watchDb(DB.put(note)); // queued before any save of this note, so it always lands first
    state.notes.push(note);
    if (state.query) {
      state.query = '';
      els.search.value = '';
    }
    state.currentId = note.id;
    els.editor.value = note.content;
    pushEditorHistory();
    render();
    els.editor.focus();
    askPersistentStorage();
    await Promise.all([saved, stored]);
    await discardIfEmpty(previous);
    sendIfChanged(previous);
    renderList();
    if (note.content) {
      Sync.broadcast('notes-changed');
    }
  }

  /* Leaving a note you changed (back to the list, or opening/creating another note) sends
     it to GitHub straight away, instead of waiting for the 5-minute sync. */
  async function sendIfChanged(id) {
    if (!id || !state.config) return;
    const note = await DB.get(id);
    if (note && isPending(note)) syncNow();
  }

  /* A new note that was never written in is removed when you leave it. */
  async function discardIfEmpty(id) {
    if (!id) return;
    const removed = await DB.update(id, (cur) => (cur && !cur.sha && !cur.content.trim() ? null : undefined));
    if (removed === null) state.notes = state.notes.filter((n) => n.id !== id);
  }

  async function deleteCurrent() {
    const id = state.currentId;
    if (!id) return;
    await flushSave();
    const snapshot = await DB.get(id);
    if (!snapshot) return;
    // Synced notes are marked for deletion on GitHub; unsynced ones just disappear.
    await DB.update(id, (cur) => (cur ? (cur.sha ? { ...cur, deleted: true, dirty: true } : null) : undefined));
    requestCloseEditor();
    await reloadNotes();
    Sync.broadcast('notes-changed');
    if (snapshot.content.trim()) showToast('Note deleted', 'Undo', () => undoDelete(snapshot));
  }

  async function undoDelete(snapshot) {
    await DB.update(snapshot.id, (cur) => (cur
      ? { ...cur, deleted: false, dirty: cur.sha === snapshot.sha ? snapshot.dirty : true }
      : { ...snapshot, deleted: false, dirty: true, sha: null })); // already deleted on GitHub: re-create it
    await reloadNotes();
    Sync.broadcast('notes-changed');
    openNote(snapshot.id);
  }

  /* ---------- phone layout: the editor is its own screen, and Back returns to the list ---------- */

  function pushEditorHistory() {
    if (narrow.matches && state.currentId && !state.editorInHistory) {
      history.pushState({ editor: true }, '');
      state.editorInHistory = true;
    }
  }

  function requestCloseEditor() {
    if (state.editorInHistory) {
      state.editorInHistory = false;
      state.ignorePop = true;
      history.back();
    }
    closeEditor();
  }

  async function closeEditor() {
    const previous = state.currentId;
    state.history = null;
    els.historyPanel.hidden = true;
    const saved = flushSave();
    state.currentId = null;
    render();
    await saved;
    await discardIfEmpty(previous);
    sendIfChanged(previous);
    renderList();
  }

  window.addEventListener('popstate', () => {
    if (state.ignorePop) {
      state.ignorePop = false;
      return;
    }
    if (state.editorInHistory) {
      state.editorInHistory = false;
      closeEditor();
    }
  });

  narrow.addEventListener('change', () => pushEditorHistory());

  /* ---------- saving on the device, then syncing to GitHub ---------- */

  /* ---------- draft backup ----------
     Saving to the device's database takes a moment, and closing or reloading the app
     cuts off a save that's still running. So every change is also copied straight away
     (synchronously) to localStorage, and if the app starts and finds a draft that never
     made it into the database, it puts it back. */
  const DRAFT_KEY = 'notes-draft';

  function keepDraft() {
    if (!state.currentId) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ id: state.currentId, content: els.editor.value, at: Date.now() }));
    } catch (_) { /* storage full or blocked: the normal save still runs */ }
  }

  function clearDraft(id, content) {
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
      if (d && d.id === id && d.content === content) localStorage.removeItem(DRAFT_KEY);
    } catch (_) { /* ignore */ }
  }

  async function recoverDraft() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch (_) { /* ignore */ }
    if (!d || typeof d.id !== 'string' || typeof d.content !== 'string') return;
    await DB.update(d.id, (cur) => {
      if (!cur) return d.content.trim() ? { id: d.id, content: d.content, updatedAt: d.at, sha: null, dirty: true, deleted: false } : undefined;
      if (cur.deleted || cur.content === d.content || cur.updatedAt > d.at) return undefined; // nothing lost, or edited since
      return { ...cur, content: d.content, updatedAt: d.at, dirty: true };
    });
    try { localStorage.removeItem(DRAFT_KEY); } catch (_) { /* ignore */ }
  }

  /* Small preferences kept on this device. localStorage writes are instant, so they
     can't be lost by closing the app straight after a change. */
  const Prefs = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem('notes-pref-' + key);
        return v == null ? fallback : JSON.parse(v);
      } catch (_) {
        return fallback;
      }
    },
    set(key, value) {
      try { localStorage.setItem('notes-pref-' + key, JSON.stringify(value)); } catch (_) { /* ignore */ }
    },
  };

  function onInput() {
    keepDraft();
    clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(() => {
      state.saveTimer = null;
      saveNow();
    }, SAVE_DELAY);
  }

  function flushSave() {
    if (state.saveTimer) {
      clearTimeout(state.saveTimer);
      state.saveTimer = null;
      return saveNow();
    }
    return state.saving || Promise.resolve();
  }

  function saveNow() {
    const id = state.currentId;
    const content = els.editor.value;
    const task = (async () => {
      if (!id) return;
      try {
        const saved = await watchDb(DB.update(id, (cur) => (cur && !cur.deleted && cur.content !== content
          ? { ...cur, content, updatedAt: Date.now(), dirty: true }
          : undefined)));
        clearDraft(id, content); // safely in the database now
        if (!saved) return;
        const i = state.notes.findIndex((n) => n.id === id);
        if (i >= 0) state.notes[i] = saved;
        else state.notes.push(saved);
        render();
        Sync.broadcast('notes-changed');
      } catch (err) {
        console.error(err);
        showToast("Couldn't save on this device: " + err.message);
      }
    })();
    state.saving = task;
    const clear = () => { if (state.saving === task) state.saving = null; };
    task.then(clear, clear);
    return task;
  }

  /* When to sync: every 5 minutes while the app is open (counted from the last sync), or
     when you press the sync button. Typing doesn't trigger a sync. If the app was closed
     for longer than that, it's overdue, so it syncs as soon as you open it. */
  function scheduleSync() {
    clearTimeout(state.syncTimer);
    state.syncTimer = null;
    if (!state.config || state.standby || document.visibilityState === 'hidden') return;
    const last = Math.max(state.lastSync, state.lastAttempt);
    state.syncTimer = setTimeout(() => syncNow(), Math.max(0, last + SYNC_EVERY - Date.now()));
  }

  /* Check for changes from other devices now, then every 10 seconds while the app is open. */
  function startChecking() {
    stopChecking();
    if (!state.config || state.standby || document.visibilityState === 'hidden') return;
    const loop = state.checkLoop; // a newer start or a stop ends this loop
    const tick = async () => {
      if (loop !== state.checkLoop) return;
      if (navigator.onLine && !state.syncing) await Sync.check();
      if (loop === state.checkLoop) state.checkTimer = setTimeout(tick, CHECK_EVERY);
    };
    state.checkTimer = setTimeout(tick, 0);
  }

  function stopChecking() {
    state.checkLoop++;
    clearTimeout(state.checkTimer);
    state.checkTimer = null;
  }

  async function syncNow(options) {
    const manual = !!(options && options.manual);
    clearTimeout(state.syncTimer);
    state.syncTimer = null;
    await flushSave();
    if (!state.config) return;
    // Never sync from a page in the background: Chrome on Android may pause the page
    // halfway through. The next sync happens once the app is open again.
    if (document.visibilityState === 'hidden') return;
    if (state.standby) {
      if (!manual) return;
      becomeActive();
    }
    state.lastAttempt = Date.now();
    try {
      if (!navigator.onLine) {
        renderStatus();
        if (manual) showToast("You're offline. Your changes are saved on this device and will sync once you're back online.");
        return;
      }
      await Sync.run();
    } catch (err) {
      if (manual && err.kind !== 'aborted') showToast(describeError(err));
    } finally {
      scheduleSync(); // the next one, 5 minutes from now
    }
  }

  Sync.on((msg) => {
    switch (msg.type) {
      case 'sync-start':
        state.syncing = true;
        renderStatus();
        break;
      case 'sync-done':
        state.syncing = false;
        state.syncError = null;
        reloadNotes();
        break;
      case 'sync-error':
        state.syncing = false;
        // A sync cancelled because its page went into the background isn't an error.
        if (msg.kind !== 'aborted') state.syncError = { message: msg.message, kind: msg.kind };
        reloadNotes();
        break;
      case 'notes-changed':
      case 'pulled': // changes from another device were downloaded
        reloadNotes();
        break;
      case 'config-changed': // connected or disconnected in another tab
        DB.kvGet('config').then((cfg) => {
          state.config = cfg || null;
          state.syncError = null;
          reloadNotes();
          scheduleSync();
          startChecking();
        });
        break;
      case 'active': // another window or tab was just used
        if (msg.id !== state.pageId) enterStandby();
        break;
      case 'merged':
        showToast(`“${msg.title}” was also changed on another device. The changes were combined.`, null, null, 6000);
        break;
      case 'conflict':
        showToast(`“${msg.title}” was also changed on another device, so both versions were kept.`, null, null, 8000);
        break;
      case 'restored':
        showToast(`“${msg.title}” was edited on another device, so it wasn't deleted.`, null, null, 8000);
        break;
    }
  });

  /* ---------- connect / settings ---------- */

  function parseRepo(input) {
    const s = input.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/\/+$/, '');
    const m = /^([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+)$/.exec(s);
    return m ? { owner: m[1], repo: m[2] } : null;
  }

  const looksLikeToken = (s) => /^(github_pat_|gh[pousr]_)[A-Za-z0-9_]{20,}$/.test(s);
  const hasAuthProblem = () => !!state.config && !!state.syncError && ['auth', 'notfound', 'forbidden'].includes(state.syncError.kind);

  function deviceName() {
    const ua = navigator.userAgent;
    if (/Android/i.test(ua)) return 'Android';
    if (/iPhone|iPad/i.test(ua)) return 'iPhone';
    if (/Windows/i.test(ua)) return 'Windows';
    if (/CrOS/i.test(ua)) return 'Chromebook';
    if (/Macintosh|Mac OS X/i.test(ua)) return 'Mac';
    if (/Linux/i.test(ua)) return 'Linux';
    return 'device';
  }

  /* GitHub's "new fine-grained token" page with everything filled in: a name, a
     one-year expiry and read/write access to repository contents. The only thing
     left to choose on GitHub is which repository. */
  function tokenUrl() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    const stamp = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
    const params = {
      name: `Notes · ${deviceName()} · ${stamp}`.slice(0, 40),
      description: `Lets the Notes app (${location.origin}${location.pathname}) sync your notes.`,
      expires_in: '366',
      contents: 'write',
    };
    if (state.config) params.target_name = state.config.owner;
    const query = Object.entries(params).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
    return 'https://github.com/settings/personal-access-tokens/new?' + query;
  }

  /* One screen for both "connect GitHub" (not connected yet) and "settings" (connected). */
  function showSetup() {
    const connected = !!state.config;
    const authProblem = hasAuthProblem();
    const name = connected ? state.config.owner + '/' + state.config.repo : '';
    els.setupTitle.textContent = connected ? 'Settings' : 'Back up & sync';
    els.setupLede.replaceChildren();
    if (!connected) {
      els.setupLede.textContent = 'Your notes are saved on this device. Connect GitHub to back them up and sync them across your devices. It takes two steps:';
    } else if (authProblem) {
      els.setupLede.append(`GitHub no longer accepts this device's token for `, el('strong', null, name), '. Create a new one to keep syncing:');
    } else {
      els.setupLede.append('Connected to ', el('strong', null, name), '. Your notes sync automatically.');
    }
    els.setupDone.hidden = !connected;
    els.phoneSection.hidden = !connected || authProblem;
    hideQr();
    els.replaceTokenBtn.hidden = !connected || authProblem;
    els.tokenForm.hidden = connected && !authProblem;
    resetTokenForm();
    els.setupCancel.textContent = connected ? 'Cancel' : 'Not now';
    els.disconnectActions.hidden = !connected;
    els.connectedExtras.hidden = !connected;
    els.deletedPanel.hidden = true;
    els.tokenExpiryField.hidden = true;
    if (connected) renderTokenExpiry();
    els.deviceText.hidden = connected;
    if (!connected) {
      const n = noteCount();
      els.deviceText.textContent = n
        ? `${n} note${n === 1 ? ' is' : 's are'} saved only in this browser. Clearing the browser's data would delete ${n === 1 ? 'it' : 'them'}.`
        : 'Notes are saved only in this browser until you connect GitHub.';
    }
    setBusy(false);
    resetWipe();
    hideSetupError();
    els.main.hidden = true;
    els.setup.hidden = false;
    window.scrollTo(0, 0);
  }

  function showMain() {
    hideQr();
    els.setup.hidden = true;
    els.main.hidden = false;
  }

  function resetTokenForm() {
    els.setupToken.value = '';
    els.repoPicker.hidden = true;
    els.repoOptions.replaceChildren();
    els.repoField.hidden = true;
    els.setupRepo.value = '';
    els.tokenLink.href = tokenUrl();
  }

  function showSetupError(message) {
    els.setupError.textContent = message;
    els.setupError.hidden = false;
  }
  function hideSetupError() {
    els.setupError.hidden = true;
  }

  function setBusy(busy) {
    state.busy = busy;
    els.setupSubmit.disabled = busy;
    els.pasteBtn.disabled = busy;
    els.setupSubmit.textContent = busy ? 'Connecting…' : state.config ? 'Save new token' : 'Connect';
  }

  /* Step 2: the token was pasted. Work out which repository it's for, then connect. */
  async function onTokenSubmit(e) {
    if (e) e.preventDefault();
    if (state.busy) return;
    hideSetupError();
    const token = els.setupToken.value.trim();
    if (!token) return showSetupError('Paste the token you created on GitHub.');

    if (!els.repoField.hidden) { // fallback: the repository was typed in
      const parsed = parseRepo(els.setupRepo.value);
      if (!parsed) return showSetupError('Enter the repository as username/repository, for example octocat/notes.');
      return connectRepo(parsed.owner, parsed.repo, token);
    }
    if (state.config) return connectRepo(state.config.owner, state.config.repo, token); // replacing the token

    setBusy(true);
    let repos;
    try {
      repos = await GH.listRepos({ token });
    } catch (err) {
      setBusy(false);
      if (err.kind === 'forbidden' || err.kind === 'notfound') {
        els.repoField.hidden = false;
        showSetupError("Couldn't look up your repositories with this token. Enter the repository's name instead.");
        els.setupRepo.focus();
        return;
      }
      return showSetupError(describeError(err, 'setup'));
    }
    setBusy(false);

    const candidates = repos
      .filter((r) => r.private)
      .sort((a, b) => (b.name.toLowerCase() === 'notes') - (a.name.toLowerCase() === 'notes'));
    if (candidates.length === 0) {
      return showSetupError(
        "This token can't reach a private repository. Create it again on GitHub and, under Repository access, choose Only select repositories and pick your notes repository."
      );
    }
    if (candidates.length === 1) return connectRepo(candidates[0].owner.login, candidates[0].name, token);

    // The token can reach several private repositories: let the user choose.
    els.repoOptions.replaceChildren(...candidates.map((r) => {
      const btn = el('button', 'btn', r.owner.login + '/' + r.name);
      btn.type = 'button';
      btn.addEventListener('click', () => connectRepo(r.owner.login, r.name, token));
      return btn;
    }));
    els.repoPicker.hidden = false;
  }

  async function onPaste() {
    hideSetupError();
    let text = '';
    try {
      text = (await navigator.clipboard.readText()).trim();
    } catch (_) {
      /* the browser didn't allow reading the clipboard */
    }
    if (!text) {
      els.setupToken.focus();
      showSetupError("Couldn't read the clipboard. Long-press (or right-click) the box and choose Paste.");
      return;
    }
    els.setupToken.value = text;
    if (looksLikeToken(text)) onTokenSubmit();
    else showSetupError("That doesn't look like a GitHub token. Copy the token on GitHub, then press Paste again.");
  }

  /* Connect this device to owner/repo with the given token. Returns true on success. */
  async function connectRepo(owner, repoName, token, dates) {
    hideSetupError();
    const prev = state.config;
    const sameRepo = !!prev && prev.owner.toLowerCase() === owner.toLowerCase() && prev.repo.toLowerCase() === repoName.toLowerCase();
    if (prev && !sameRepo && pendingCount() > 0) {
      showSetupError(`You have unsynced changes for ${prev.owner}/${prev.repo}. Sync them before switching repositories.`);
      return false;
    }

    setBusy(true);
    try {
      const repo = await GH.getRepo({ owner, repo: repoName, token });
      if (!repo.private) {
        showSetupError('This repository is public, so anyone could read your notes. Make it private on GitHub, or use a private repository.');
        return false;
      }
      const cfg = { owner: repo.owner.login, repo: repo.name, branch: repo.default_branch || 'main', token };
      // When the token expires (see renderTokenWarning): kept if it's the same token,
      // copied from the other device for a QR setup, otherwise one year from now.
      if (prev && prev.token === token && prev.tokenExpires) {
        cfg.tokenAddedAt = prev.tokenAddedAt;
        cfg.tokenExpires = prev.tokenExpires;
      } else if (dates && dates.expires) {
        cfg.tokenAddedAt = dates.added || Date.now();
        cfg.tokenExpires = dates.expires;
      } else {
        cfg.tokenAddedAt = Date.now();
        cfg.tokenExpires = Date.now() + TOKEN_DAYS * DAY;
      }
      const target = (cfg.owner + '/' + cfg.repo).toLowerCase();
      await Sync.exclusive(async () => {
        if (prev && !sameRepo) {
          await DB.clearNotes(); // switching repositories: those notes belong to the other one
        } else if (!prev) {
          // Notes on this device that were last synced with a different repository
          // are treated as new notes for this one, so they get uploaded here.
          const syncedRepo = await DB.kvGet('syncedRepo');
          if (syncedRepo && syncedRepo !== target) {
            await DB.updateAll((n) => (n.deleted ? null : { ...n, sha: null, dirty: true }));
          }
        }
        await DB.kvSet('syncedRepo', target);
        await DB.kvSet('config', cfg);
      });
      state.config = cfg;
      state.syncError = null;
      askPersistentStorage();
      Sync.broadcast('config-changed');
      showMain();
      await reloadNotes();
      showToast(sameRepo ? 'Token updated.' : `Connected to ${cfg.owner}/${cfg.repo}.`);
      // Notes written before connecting have never been synced, so this sync uploads them.
      syncNow({ manual: true });
      startChecking();
      return true;
    } catch (err) {
      showSetupError(describeError(err, 'setup'));
      return false;
    } finally {
      setBusy(false);
    }
  }

  /* ---------- set up another device by scanning a QR code ---------- */

  /* The link carries the repository and this device's token in the #fragment,
     which browsers never send to the server. The app removes it from the address
     bar (and history) as soon as it opens. */
  function connectLink() {
    const c = state.config;
    const dates = c.tokenExpires ? `&a=${c.tokenAddedAt || ''}&x=${c.tokenExpires}` : '';
    return `${location.origin}${location.pathname}#connect=${encodeURIComponent(c.owner + '/' + c.repo)}&t=${encodeURIComponent(c.token)}${dates}`;
  }

  function takeConnectLink() {
    if (!location.hash.startsWith('#connect=')) return null;
    const params = new URLSearchParams(location.hash.slice(1));
    history.replaceState(null, '', location.pathname + location.search);
    const repo = parseRepo(params.get('connect') || '');
    const token = (params.get('t') || '').trim();
    const num = (k) => (/^\d+$/.test(params.get(k) || '') ? Number(params.get(k)) : null);
    return repo && token ? { owner: repo.owner, repo: repo.repo, token, dates: { added: num('a'), expires: num('x') } } : null;
  }

  function loadQrLibrary() {
    if (self.qrcode) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'js/vendor/qrcode.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("the QR code library didn't load"));
      document.head.append(script);
    });
  }

  function qrSvg(text) {
    const qr = self.qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    const count = qr.getModuleCount();
    const quiet = 4;
    const size = count + quiet * 2;
    let d = '';
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(row, col)) d += `M${col + quiet} ${row + quiet}h1v1h-1z`;
      }
    }
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
    svg.setAttribute('shape-rendering', 'crispEdges');
    const bg = document.createElementNS(NS, 'rect');
    bg.setAttribute('width', size);
    bg.setAttribute('height', size);
    bg.setAttribute('fill', '#ffffff');
    const dots = document.createElementNS(NS, 'path');
    dots.setAttribute('d', d);
    dots.setAttribute('fill', '#000000');
    svg.append(bg, dots);
    return svg;
  }

  let qrTimer = null;
  const QR_SECONDS = 120;

  async function showQr() {
    try {
      await loadQrLibrary();
    } catch (err) {
      showToast("Couldn't create the QR code: " + err.message);
      return;
    }
    els.qrCode.replaceChildren(qrSvg(connectLink()));
    els.qrPanel.hidden = false;
    els.qrShow.hidden = true;
    let left = QR_SECONDS;
    const tick = () => {
      els.qrCountdown.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      if (left-- <= 0) hideQr();
    };
    clearInterval(qrTimer);
    tick();
    qrTimer = setInterval(tick, 1000);
  }

  function hideQr() {
    clearInterval(qrTimer);
    qrTimer = null;
    els.qrCode.replaceChildren();
    els.qrPanel.hidden = true;
    els.qrShow.hidden = false;
  }

  function resetWipe() {
    state.wipeArmed = false;
    els.setupWipe.textContent = 'Disconnect and remove notes from this device';
  }

  /* Disconnect: notes stay here as local-only notes. We remember which repository
     they were synced with, so reconnecting to it later carries on where it left off
     (including edits and deletions made while disconnected). */
  async function disconnect(removeNotes) {
    await flushSave();
    const repoKey = (state.config.owner + '/' + state.config.repo).toLowerCase();
    await Sync.exclusive(async () => {
      if (removeNotes) {
        await DB.clearAll();
      } else {
        await DB.kvSet('syncedRepo', repoKey);
        await DB.kvDelete('config');
        await DB.kvDelete('lastSync');
      }
    });
    stopChecking();
    state.config = null;
    state.syncError = null;
    state.syncing = false;
    state.lastSync = 0;
    if (removeNotes) {
      try { localStorage.removeItem(DRAFT_KEY); } catch (_) { /* ignore */ }
      state.nudgeDismissedAt = 0;
      Prefs.set('nudgeDismissedAt', 0);
    }
    els.setupRepo.value = '';
    Sync.broadcast('config-changed');
    showMain();
    await reloadNotes();
    showToast(removeNotes ? 'Disconnected. Notes were removed from this device and are still on GitHub.' : 'Disconnected. Your notes are still on this device.');
  }

  function onWipe() {
    if (!state.wipeArmed) {
      const pending = pendingCount();
      state.wipeArmed = true;
      els.setupWipe.textContent = pending
        ? `Press again: ${pending} unsynced change${pending === 1 ? '' : 's'} will be lost`
        : 'Press again to remove notes from this device';
      return;
    }
    disconnect(true);
  }

  /* ---------- download all notes as a .zip of Markdown files ---------- */

  function fileNameFor(title, used) {
    const base = title.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '').replace(/\s+/g, ' ').replace(/^[.\s]+|[.\s]+$/g, '').slice(0, 60) || 'Untitled';
    let name = base + '.md';
    for (let i = 2; used.has(name.toLowerCase()); i++) name = `${base} (${i}).md`;
    used.add(name.toLowerCase());
    return name;
  }

  async function exportNotes() {
    await flushSave();
    const notes = (await DB.getAll())
      .filter((n) => !n.deleted && n.content.trim())
      .sort((a, b) => b.updatedAt - a.updatedAt);
    if (!notes.length) {
      showToast('There are no notes to download yet.');
      return;
    }
    const used = new Set();
    const files = notes.map((n) => ({ name: fileNameFor(Sync.titleOf(n.content), used), text: n.content }));
    const url = URL.createObjectURL(self.makeZip(files));
    const link = document.createElement('a');
    link.href = url;
    link.download = `notes-${new Date().toISOString().slice(0, 10)}.zip`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    showToast(`Downloaded ${files.length} note${files.length === 1 ? '' : 's'}.`);
  }

  /* ---------- version history of a note (from GitHub's commits) ---------- */

  const pathOfNote = (id) => 'notes/' + id + '.md';
  const fmtWhen = (iso) => new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  async function openHistory() {
    const note = current();
    if (!note || !state.config) return;
    await flushSave();
    state.history = { id: note.id, versions: [], selected: null };
    els.historyList.replaceChildren();
    els.historyView.hidden = true;
    els.historyPanel.hidden = false;
    els.historyStatus.textContent = note.sha ? 'Loading versions…' : 'This note hasn’t been synced yet, so it has no history on GitHub.';
    els.historyClose.focus();
    if (!note.sha) return;
    try {
      const versions = await GH.listCommits(state.config, pathOfNote(note.id), 30);
      if (!state.history || state.history.id !== note.id) return;
      state.history.versions = versions;
      els.historyStatus.textContent = versions.length ? `${versions.length} saved version${versions.length === 1 ? '' : 's'}, newest first. Choose one to see it.` : 'No earlier versions.';
      els.historyList.replaceChildren(...versions.map((v, i) => {
        const btn = el('button');
        btn.type = 'button';
        btn.dataset.sha = v.sha;
        btn.append(el('span', 'h-date', fmtWhen(v.date) + (i === 0 ? ' · latest' : '')), el('span', 'h-msg', v.message));
        const li = el('li');
        li.append(btn);
        return li;
      }));
    } catch (err) {
      els.historyStatus.textContent = "Couldn't load the history: " + describeError(err);
    }
  }

  async function showVersion(sha) {
    const h = state.history;
    if (!h) return;
    for (const b of els.historyList.querySelectorAll('button')) b.setAttribute('aria-current', String(b.dataset.sha === sha));
    els.historyView.hidden = false;
    els.historyViewTitle.textContent = 'Loading…';
    els.historyContent.replaceChildren();
    els.historyRestore.disabled = true;
    try {
      const file = await GH.getFile(state.config, pathOfNote(h.id), sha);
      if (state.history !== h) return;
      const v = h.versions.find((x) => x.sha === sha);
      h.selected = { sha, content: file ? file.content : '', date: v ? v.date : null };
      els.historyViewTitle.textContent = v ? 'Version from ' + fmtWhen(v.date) : 'Version';
      els.historyContent.replaceChildren(self.Markdown.render(h.selected.content));
      els.historyRestore.disabled = !file || file.content === els.editor.value;
      els.historyRestore.textContent = file && file.content === els.editor.value ? 'This is the current version' : 'Restore this version';
    } catch (err) {
      els.historyViewTitle.textContent = "Couldn't load this version: " + describeError(err);
    }
  }

  function closeHistory() {
    state.history = null;
    els.historyPanel.hidden = true;
    els.historyBtn.focus();
  }

  /* Restoring puts the old text back as a new edit, so it's sent like any change
     (and the version you replaced stays in the history). */
  async function restoreVersion() {
    const h = state.history;
    if (!h || !h.selected || h.id !== state.currentId) return;
    els.editor.value = h.selected.content;
    previewOf = null;
    await saveNow();
    closeHistory();
    showToast('Restored the version from ' + fmtWhen(h.selected.date) + '.');
    syncNow();
  }

  /* ---------- restore deleted notes ---------- */

  async function showDeleted() {
    els.deletedPanel.hidden = false;
    els.deletedList.replaceChildren();
    els.deletedStatus.textContent = 'Looking for deleted notes…';
    try {
      const commits = (await GH.listCommits(state.config, 'notes', 100)).filter((c) => c.message.startsWith('Delete note: '));
      const live = new Set(state.notes.filter((n) => !n.deleted).map((n) => n.id));
      const seen = new Set();
      const items = [];
      for (const c of commits) {
        const title = c.message.slice('Delete note: '.length);
        const key = title + '|' + c.date;
        if (seen.has(key)) continue;
        seen.add(key);
        items.push({ ...c, title });
      }
      els.deletedStatus.textContent = items.length ? 'Deleted notes, newest first:' : 'No deleted notes found.';
      els.deletedList.replaceChildren(...items.slice(0, 30).map((item) => {
        const li = el('li');
        const text = el('span', 'd-text');
        text.append(el('span', 'd-title', item.title), el('span', 'd-date', 'Deleted ' + fmtWhen(item.date)));
        const btn = el('button', 'btn small', 'Restore');
        btn.type = 'button';
        btn.addEventListener('click', () => restoreDeleted(item, btn, live));
        li.append(text, btn);
        return li;
      }));
    } catch (err) {
      els.deletedStatus.textContent = "Couldn't load deleted notes: " + describeError(err);
    }
  }

  async function restoreDeleted(item, btn, live) {
    btn.disabled = true;
    btn.textContent = 'Restoring…';
    try {
      const commit = await GH.getCommit(state.config, item.sha);
      const removed = commit.files.find((f) => f.status === 'removed' && /^notes\/[^/]+\.md$/.test(f.filename));
      if (!removed || !commit.parent) throw new Error('the deleted file was not found');
      const file = await GH.getFile(state.config, removed.filename, commit.parent);
      if (!file) throw new Error('the old version was not found');
      const id = removed.filename.slice('notes/'.length, -'.md'.length);
      if (live.has(id)) {
        btn.textContent = 'Already restored';
        return;
      }
      await DB.update(id, (cur) => ({ ...(cur || {}), id, content: file.content, updatedAt: Date.now(), sha: null, dirty: true, deleted: false }));
      live.add(id);
      btn.textContent = 'Restored';
      await reloadNotes();
      Sync.broadcast('notes-changed');
      syncNow();
    } catch (err) {
      btn.disabled = false;
      btn.textContent = 'Restore';
      showToast("Couldn't restore it: " + (err.kind ? describeError(err) : err.message));
    }
  }

  /* ---------- only the window you last used syncs ----------
     With Notes open in several windows or tabs, the one you used last does the syncing;
     the others pause and show a banner. Using a window (clicking or typing in it)
     makes it the active one again. */

  function becomeActive() {
    const wasStandby = state.standby;
    state.standby = false;
    els.standbyBanner.hidden = true;
    Sync.broadcast('active', { id: state.pageId });
    if (wasStandby) {
      reloadNotes();
      scheduleSync();
      startChecking();
    }
  }

  function enterStandby() {
    if (state.standby) return;
    state.standby = true;
    stopChecking();
    clearTimeout(state.syncTimer);
    state.syncTimer = null;
    Sync.cancel();
    flushSave();
    els.standbyBanner.hidden = document.visibilityState === 'hidden' ? true : false;
  }

  /* ---------- sending edits as the app closes ----------
     Chrome may pause the app as soon as you switch away, so a normal sync can't run then.
     Instead, unsent notes are handed to the browser with keepalive requests, which finish
     even after the page is paused or closed. The next sync confirms what arrived. */
  function sendOnClose() {
    // Runs synchronously from memory: the page may be paused right after this.
    if (!state.config || state.standby || !navigator.onLine) return;
    let budget = 60000; // browsers allow about 64 KB of keepalive requests at once
    for (const n of state.notes) {
      const open = n.id === state.currentId;
      const content = open ? els.editor.value : n.content;
      const pending = open && content !== n.content ? !!(n.sha || content.trim()) : isPending(n);
      if (!pending) continue;
      const deleting = n.deleted && !open;
      const size = deleting ? 300 : Math.ceil(new TextEncoder().encode(content).length * 1.4) + 400;
      if (size > budget) continue;
      budget -= GH.sendOnClose(state.config, deleting ? 'DELETE' : 'PUT', pathOfNote(n.id), content, n.sha,
        (deleting ? 'Delete note: ' : n.sha ? 'Update note: ' : 'Add note: ') + Sync.titleOf(content));
    }
  }

  /* ---------- app updates (service worker) ---------- */

  async function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    try {
      // updateViaCache 'none': always check GitHub Pages for a new sw.js, ignoring the HTTP cache.
      const reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
      if (!reg) return;
      state.reg = reg;
      if (reg.waiting && navigator.serviceWorker.controller) showUpdate(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const worker = reg.installing;
        if (!worker) return;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) showUpdate(worker);
        });
      });
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (state.updateRequested) location.reload();
      });
    } catch (err) {
      console.warn('Service worker not registered:', err);
    }
  }

  function showUpdate(worker) {
    els.updateBanner.hidden = false;
    els.updateBtn.onclick = async () => {
      els.updateBtn.disabled = true;
      state.updateRequested = true;
      await flushSave();
      worker.postMessage('skip-waiting');
    };
  }

  /* ---------- toast ---------- */

  let toastTimer = null;
  function showToast(message, actionLabel, onAction, ms) {
    els.toastMsg.textContent = message;
    els.toastAction.hidden = !actionLabel;
    els.toastAction.textContent = actionLabel || '';
    els.toastAction.onclick = actionLabel
      ? () => {
          hideToast();
          onAction();
        }
      : null;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, ms || 5000);
  }
  function hideToast() {
    clearTimeout(toastTimer);
    els.toast.hidden = true;
  }

  /* ---------- Android share sheet: "Share → Notes" opens the app with the shared text ---------- */

  function takeSharedText() {
    const params = new URLSearchParams(location.search);
    if (!['share_title', 'share_text', 'share_url'].some((k) => params.has(k))) return null;
    history.replaceState(null, '', location.pathname);
    const title = (params.get('share_title') || '').trim();
    const text = (params.get('share_text') || '').trim();
    const url = (params.get('share_url') || '').trim();
    const parts = [];
    if (title) parts.push(title);
    if (text && text !== title) parts.push(text);
    if (url && !text.includes(url)) parts.push(url);
    return parts.join('\n\n') || null;
  }

  /* ---------- wiring ---------- */

  els.tokenForm.addEventListener('submit', onTokenSubmit);
  els.pasteBtn.addEventListener('click', onPaste);
  els.setupToken.addEventListener('input', (e) => {
    // Pasting a whole token into the box connects straight away.
    if (e.inputType === 'insertFromPaste' && els.repoField.hidden && looksLikeToken(els.setupToken.value.trim())) onTokenSubmit();
  });
  els.tokenLink.addEventListener('click', () => {
    els.tokenLink.href = tokenUrl(); // fresh timestamp in the token's name
  });
  els.replaceTokenBtn.addEventListener('click', () => {
    els.replaceTokenBtn.hidden = true;
    els.tokenForm.hidden = false;
    resetTokenForm();
    hideSetupError();
  });
  els.setupCancel.addEventListener('click', () => {
    if (state.config && !hasAuthProblem()) {
      // Settings: just close the "replace token" form.
      els.tokenForm.hidden = true;
      els.replaceTokenBtn.hidden = false;
      resetTokenForm();
      hideSetupError();
      return;
    }
    showMain();
    render();
  });
  els.setupDone.addEventListener('click', () => {
    showMain();
    render();
  });
  els.qrShow.addEventListener('click', showQr);
  els.qrHide.addEventListener('click', hideQr);
  els.setupDisconnect.addEventListener('click', () => disconnect(false));
  els.setupWipe.addEventListener('click', onWipe);
  els.exportBtn.addEventListener('click', exportNotes);
  els.settingsBtn.addEventListener('click', async () => {
    await flushSave();
    showSetup();
  });

  els.nudgeConnect.addEventListener('click', () => showSetup());
  els.nudgeDismiss.addEventListener('click', () => {
    state.nudgeDismissedAt = Date.now();
    Prefs.set('nudgeDismissedAt', state.nudgeDismissedAt);
    renderNudge();
  });

  // Sort, tags, pin, preview, history
  els.sortSelect.addEventListener('change', () => {
    state.sort = els.sortSelect.value;
    Prefs.set('sort', state.sort);
    renderList();
  });
  els.tagBar.addEventListener('click', (e) => {
    const chip = e.target.closest('.tag-chip');
    if (!chip) return;
    state.tagFilter = state.tagFilter === chip.dataset.tag ? null : chip.dataset.tag;
    renderList();
  });
  els.pinBtn.addEventListener('click', togglePin);
  els.previewBtn.addEventListener('click', () => setPreview(!state.preview));
  els.preview.addEventListener('change', onPreviewClick);
  els.historyBtn.addEventListener('click', openHistory);
  els.historyClose.addEventListener('click', closeHistory);
  els.historyList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-sha]');
    if (btn) showVersion(btn.dataset.sha);
  });
  els.historyRestore.addEventListener('click', restoreVersion);
  els.historyPanel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeHistory();
  });

  // Token expiry and deleted notes (Settings)
  els.tokenWarningBtn.addEventListener('click', () => {
    showSetup();
    els.replaceTokenBtn.click();
  });
  els.tokenExpiryChange.addEventListener('click', () => {
    els.tokenExpiryField.hidden = false;
    const exp = tokenExpiry();
    if (exp) els.tokenExpiryInput.value = new Date(exp).toISOString().slice(0, 10);
    els.tokenExpiryInput.focus();
  });
  els.tokenExpiryInput.addEventListener('change', async () => {
    const v = els.tokenExpiryInput.value;
    if (!v) return;
    await setTokenExpiry(new Date(v + 'T12:00:00').getTime());
    renderTokenExpiry();
    els.tokenExpiryField.hidden = true;
    showToast('Token expiry date saved.');
  });
  els.deletedBtn.addEventListener('click', showDeleted);

  // Several windows: using this one makes it the one that syncs
  els.standbyBtn.addEventListener('click', becomeActive);
  for (const type of ['pointerdown', 'keydown', 'focus']) {
    window.addEventListener(type, () => { if (state.standby) becomeActive(); }, true);
  }

  els.newBtn.addEventListener('click', () => createNote(''));
  els.list.addEventListener('click', (e) => {
    const item = e.target.closest('.note-item');
    if (item) openNote(item.dataset.id);
  });
  els.search.addEventListener('input', () => {
    state.query = els.search.value;
    renderList();
  });

  els.editor.addEventListener('input', onInput);
  els.editor.addEventListener('blur', () => flushSave());
  els.backBtn.addEventListener('click', requestCloseEditor);
  els.deleteBtn.addEventListener('click', deleteCurrent);

  els.syncBtn.addEventListener('click', () => {
    if (!state.config) {
      showSetup();
      return;
    }
    const err = state.syncError;
    if (err && ['auth', 'notfound', 'forbidden'].includes(err.kind)) {
      showToast(describeError(err), 'Settings', () => showSetup(), 8000);
      return;
    }
    syncNow({ manual: true });
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      syncNow({ manual: true });
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      hideQr(); // never leave the setup code on screen in the background
      // Leaving the app: stop any running sync now, before Chrome can pause this page
      // while it holds the sync lock, and save. Unsynced changes go with the next sync.
      clearTimeout(state.syncTimer);
      state.syncTimer = null;
      stopChecking();
      Sync.cancel();
      sendOnClose(); // hand unsent edits to the browser before Chrome can pause this page
      flushSave();
    } else {
      becomeActive(); // the window you're looking at is the one that syncs
      scheduleSync(); // syncs straight away if the 5 minutes have passed while you were away
      startChecking(); // and look for changes from your other devices right away
      if (state.reg) state.reg.update().catch(() => {});
    }
  });

  // Chrome's last warning before it pauses the page: make sure no sync is left holding the lock.
  document.addEventListener('freeze', () => Sync.cancel());

  window.addEventListener('online', renderStatus);
  window.addEventListener('offline', renderStatus);

  setInterval(() => {
    if (document.visibilityState === 'visible' && !els.main.hidden) render(); // refresh "5 min ago" labels
  }, 60000);

  /* ---------- start ---------- */

  /* Opens straight to your notes. GitHub is optional: connect it any time to back up and sync. */
  async function init() {
    const link = takeConnectLink(); // first, so the token leaves the address bar immediately
    registerServiceWorker();
    const shared = takeSharedText();
    showMain(); // show the app straight away, even if storage is slow to answer
    state.config = (await watchDb(DB.kvGet('config'))) || null;
    await watchDb(recoverDraft()); // put back anything typed just before the app was last closed
    state.nudgeDismissedAt = Prefs.get('nudgeDismissedAt', null) ?? ((await watchDb(DB.kvGet('nudgeDismissedAt'))) || 0);
    state.sort = Prefs.get('sort', 'edited');
    els.sortSelect.value = state.sort;
    state.pinned = new Set(Prefs.get('pinned', []));
    state.preview = !!Prefs.get('preview', false);
    if (state.config && !state.config.tokenExpires) {
      // Connected before expiry tracking existed: assume a year from today.
      state.config = { ...state.config, tokenAddedAt: Date.now() };
      await setTokenExpiry(Date.now() + TOKEN_DAYS * DAY);
    }
    becomeActive();
    await reloadNotes();
    if (shared) await createNote(shared);
    if (link) {
      // Opened from the QR code on another device: connect to the same repository.
      showSetup();
      const connected = await connectRepo(link.owner, link.repo, link.token, link.dates);
      if (!connected && els.setupError.hidden) showSetupError("This setup code didn't work. Show a new QR code on your other device and scan it again.");
      return;
    }
    scheduleSync();
    startChecking();
  }

  init();
})();
