// Real end-to-end sync test with an Android phone (USB debugging on) and the real notes repo.
// Run: adb forward tcp:9333 localabstract:chrome_devtools_remote, open Notes on the phone, then
// node tools/phone-sync-test.js 9333. Creates two notes named "Sync test from ...", times the
// sync both ways, then deletes them. Needs the gh CLI signed in to the repo owner.
// Only touches the visible Notes app page; never reads or prints the token.
const { execFileSync } = require('child_process');
const PORT = process.argv[2] || '9333';
const APP = 'https://transhumeta.github.io/notes-app/classic/';
const REPO = 'repos/transhumeta/notes';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const gh = (...args) => execFileSync('gh', ['api', ...args], { encoding: 'utf8' });

function run(wsUrl, expression, ms = 15000) {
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
      resolve(r.exceptionDetails ? 'error: ' + (r.exceptionDetails.exception ? r.exceptionDetails.exception.description : r.exceptionDetails.text) : r.result && r.result.value);
    };
    ws.onerror = () => { clearTimeout(timer); resolve('(connection error)'); };
  });
}

async function visiblePage() {
  for (let i = 0; i < 20; i++) {
    const pages = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).filter((p) => p.type === 'page' && p.url.startsWith(APP));
    for (const p of pages) if ((await run(p.webSocketDebuggerUrl, 'document.visibilityState', 3000)) === 'visible') return p;
    await sleep(1000);
  }
  throw new Error('Notes is not open on the phone screen');
}

const version = (ws) => run(ws, "caches.keys().then((k) => k.find((x) => x.startsWith('classic-shell-')) || '?')");
const titles = (ws) => run(ws, "[...document.querySelectorAll('.note-title')].map((e) => e.textContent)");

(async () => {
  let page = await visiblePage();
  console.log('phone app version:', await version(page.webSocketDebuggerUrl));

  // 1. Update to the published version (same as tapping Reload on the banner).
  for (let i = 0; i < 20 && (await version(page.webSocketDebuggerUrl)) !== 'classic-shell-v11'; i++) {
    await run(page.webSocketDebuggerUrl, "navigator.serviceWorker.getRegistration().then((r) => r && r.update())");
    await sleep(2000);
    const banner = await run(page.webSocketDebuggerUrl, "!document.getElementById('update-banner').hidden");
    if (banner === true) {
      console.log('update banner shown: pressing Reload');
      await run(page.webSocketDebuggerUrl, "document.getElementById('update-btn').click()");
      await sleep(5000);
      page = await visiblePage();
    }
  }
  const ws = page.webSocketDebuggerUrl;
  console.log('phone app version now:', await version(ws));
  console.log('connected to:', await run(ws, "self.NotesDB.kvGet('config').then((c) => c ? c.owner + '/' + c.repo : 'not connected')"));
  await sleep(3000);
  console.log('status:', await run(ws, "document.getElementById('sync-label').textContent"));

  // 2. Phone -> GitHub: write a note on the phone, go back to the list, time until it's on GitHub.
  const stamp = new Date().toISOString().slice(11, 19);
  const phoneTitle = `Sync test from phone ${stamp}`;
  await run(ws, "document.getElementById('new-btn').click()");
  await sleep(800);
  await run(ws, `(() => { const e = document.getElementById('editor'); e.value = ${JSON.stringify(phoneTitle + '\nCreated by Claude to test syncing. Safe to delete.')}; e.dispatchEvent(new Event('input')); })()`);
  await sleep(600);
  let t0 = Date.now();
  await run(ws, "document.getElementById('back-btn').click()");
  let phoneSha = null;
  for (let i = 0; i < 60 && !phoneSha; i++) {
    const commits = JSON.parse(gh(`${REPO}/commits?per_page=5`));
    if (commits.some((c) => c.commit.message.startsWith('Add note: ' + phoneTitle))) phoneSha = true;
    else await sleep(1000);
  }
  console.log(phoneSha ? `phone -> GitHub: ${((Date.now() - t0) / 1000).toFixed(1)}s` : 'phone -> GitHub: NOT ARRIVED within 60s');

  // 3. GitHub ("the computer") -> phone: add a note through the API, time until the phone lists it.
  const d = new Date();
  const p2 = (n) => String(n).padStart(2, '0');
  const id = `${d.getUTCFullYear()}${p2(d.getUTCMonth() + 1)}${p2(d.getUTCDate())}-${p2(d.getUTCHours())}${p2(d.getUTCMinutes())}${p2(d.getUTCSeconds())}-test`;
  const pcTitle = `Sync test from computer ${stamp}`;
  const body = Buffer.from(pcTitle + '\nCreated by Claude to test syncing. Safe to delete.').toString('base64');
  const put = JSON.parse(gh('-X', 'PUT', `${REPO}/contents/notes/${id}.md`, '-f', `message=Add note: ${pcTitle}`, '-f', `content=${body}`));
  t0 = Date.now();
  let arrived = false;
  for (let i = 0; i < 60 && !arrived; i++) {
    arrived = ((await titles(ws)) || []).includes(pcTitle);
    if (!arrived) await sleep(1000);
  }
  console.log(arrived ? `GitHub -> phone: ${((Date.now() - t0) / 1000).toFixed(1)}s (no button pressed on the phone)` : 'GitHub -> phone: NOT ARRIVED within 60s');

  // 4. Clean up: delete the phone's test note on the phone, and the other one on GitHub.
  await run(ws, `(() => { const b = [...document.querySelectorAll('.note-item')].find((x) => x.textContent.includes(${JSON.stringify(phoneTitle)})); if (b) b.click(); })()`);
  await sleep(800);
  await run(ws, "document.getElementById('delete-btn').click()");
  await sleep(800);
  await run(ws, "document.getElementById('sync-btn').click()");
  gh('-X', 'DELETE', `${REPO}/contents/notes/${id}.md`, '-f', `message=Delete note: ${pcTitle}`, '-f', `sha=${put.content.sha}`);
  let clean = false;
  for (let i = 0; i < 40 && !clean; i++) {
    const files = JSON.parse(gh(`${REPO}/git/trees/main?recursive=1`)).tree.map((f) => f.path);
    const list = (await titles(ws)) || [];
    const onPhone = list.filter((t) => t.startsWith('Sync test from')).length;
    const testFilesLeft = JSON.parse(gh(`${REPO}/commits?per_page=10`)).filter((c) => c.commit.message.startsWith('Delete note: Sync test from')).length;
    clean = onPhone === 0 && testFilesLeft >= 2 && !files.includes(`notes/${id}.md`);
    if (!clean) await sleep(1500);
  }
  console.log(clean ? 'cleanup: both test notes deleted (on the phone and on GitHub)' : 'cleanup: NOT confirmed, check for notes named "Sync test from"');
  console.log('status at end:', await run(ws, "document.getElementById('sync-label').textContent"));
})().catch((e) => { console.error('ERROR:', e.message); process.exitCode = 1; });
