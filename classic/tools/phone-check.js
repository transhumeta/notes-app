// Reads the Notes app's version, sync state and recent GitHub request timings on the phone.
// Only touches the visible Notes app page; never reads or prints the token.
const PORT = process.argv[2] || '9333';
const APP = 'https://transhumeta.github.io/notes-app/classic/';

function run(wsUrl, expression, ms = 8000) {
  return new Promise((resolve) => {
    const ws = new WebSocket(wsUrl);
    const timer = setTimeout(() => { ws.close(); resolve('(no reply)'); }, ms);
    ws.onopen = () => ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }));
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id !== 1) return;
      clearTimeout(timer);
      ws.close();
      const r = m.result || {};
      resolve(r.exceptionDetails ? 'error: ' + r.exceptionDetails.text : r.result && r.result.value);
    };
    ws.onerror = () => { clearTimeout(timer); resolve('(connection error)'); };
  });
}

const STATE = `(async () => {
  const notes = await self.NotesDB.getAll();
  const last = await self.NotesDB.kvGet('lastSync');
  return {
    appVersion: (await caches.keys()).find((k) => k.startsWith('classic-shell-')) || 'unknown',
    hasTwentySecondChecks: typeof self.NotesSync.check === 'function',
    waitingNewVersion: !document.getElementById('update-banner').hidden,
    status: document.getElementById('sync-label').textContent,
    lastFullSync: last ? Math.round((Date.now() - last) / 1000) + 's ago' : 'never',
    unsentChanges: notes.filter((n) => n.dirty && (n.sha || (!n.deleted && n.content.trim()))).length,
    online: navigator.onLine,
    connection: navigator.connection ? navigator.connection.effectiveType + ', ~' + navigator.connection.rtt + 'ms round trip' : 'unknown',
  };
})()`;

// Durations of the app's recent GitHub requests, grouped by kind (paths only).
const TIMINGS = `(() => {
  const kind = (u) => {
    const p = new URL(u).pathname;
    if (p.includes('/git/ref/')) return 'check (latest commit)';
    if (p.includes('/git/trees/')) return 'list of notes';
    if (p.includes('/git/blobs/')) return 'download a note';
    if (p.includes('/contents/')) return 'upload/read one note';
    return 'other';
  };
  const groups = {};
  for (const e of performance.getEntriesByType('resource')) {
    if (!e.name.startsWith('https://api.github.com/')) continue;
    (groups[kind(e.name)] = groups[kind(e.name)] || []).push(Math.round(e.duration));
  }
  return Object.fromEntries(Object.entries(groups).map(([k, v]) => {
    v.sort((a, b) => a - b);
    return [k, v.length + ' requests, typical ' + v[Math.floor(v.length / 2)] + ' ms, slowest ' + v[v.length - 1] + ' ms'];
  }));
})()`;

const CHECK = `(async () => { const t = performance.now(); await self.NotesSync.check(); return Math.round(performance.now() - t) + ' ms'; })()`;

(async () => {
  const pages = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).filter((p) => p.type === 'page' && p.url.startsWith(APP));
  for (const p of pages) {
    if ((await run(p.webSocketDebuggerUrl, 'document.visibilityState')) !== 'visible') continue;
    console.log('state:', JSON.stringify(await run(p.webSocketDebuggerUrl, STATE), null, 1));
    console.log('recent GitHub requests:', JSON.stringify(await run(p.webSocketDebuggerUrl, TIMINGS), null, 1));
    if (await run(p.webSocketDebuggerUrl, "typeof self.NotesSync.check === 'function'")) {
      console.log('one check right now took:', await run(p.webSocketDebuggerUrl, CHECK, 30000));
    }
    return;
  }
  console.log(`No visible Notes page (found ${pages.length} hidden).`);
})();
