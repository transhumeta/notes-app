// Test helpers: a static server that mimics GitHub Pages, and an in-memory fake GitHub API.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.md': 'text/markdown',
};

// Serves `root` under /notes-app/ with GitHub Pages' 10-minute cache header.
function startServer(root, port) {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/notes-app') { res.writeHead(301, { Location: '/notes-app/' }); return res.end(); }
    if (!url.pathname.startsWith('/notes-app/')) { res.writeHead(404); return res.end('not found'); }
    let rel = decodeURIComponent(url.pathname.slice('/notes-app/'.length)) || 'index.html';
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.join(root, rel);
    if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); return res.end('not found'); }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'max-age=600' });
      res.end(data);
    });
  });
  return new Promise((resolve) => server.listen(port, () => resolve(server)));
}

const gitSha = (content) => {
  const buf = Buffer.from(content, 'utf8');
  return crypto.createHash('sha1').update(`blob ${buf.length}\0`).update(buf).digest('hex');
};
const b64 = (s) => Buffer.from(s, 'utf8').toString('base64').replace(/(.{60})/g, '$1\n');

class FakeGitHub {
  constructor() {
    this.owner = 'tester';
    this.repo = 'notes';
    this.token = 'good-token';
    this.private = true;
    this.offline = false;
    this.files = new Map([['README.md', '# notes\n']]);
    this.blobs = new Map();
    this.trees = new Map();
    this.commits = [];   // commit messages, oldest first
    this.log = [];       // full commits, newest first: { sha, message, date, parent, files, tree }
    this.requests = [];
    for (const c of this.files.values()) this.blobs.set(gitSha(c), c);
    this.snapshot();
  }
  // Record the current files as a new commit. Returns the tree sha.
  snapshot(message = 'Initial commit', files = []) {
    const sha = crypto.randomBytes(20).toString('hex');
    this.trees.set(sha, new Map(this.files));
    const parent = this.head || null;
    this.head = 'c' + sha.slice(1); // latest "commit" changes with every change to the repo
    this.clock = (this.clock || Date.parse('2026-11-01T09:00:00Z')) + 60000; // a minute apart
    this.log.unshift({ sha: this.head, message, date: new Date(this.clock).toISOString(), parent, files, tree: this.trees.get(sha) });
    return sha;
  }
  // Simulate another device writing to the repo.
  set(path, content, message = 'Update note (another device)') {
    const status = this.files.has(path) ? 'modified' : 'added';
    this.files.set(path, content); this.blobs.set(gitSha(content), content); this.snapshot(message, [{ filename: path, status }]);
  }
  del(path, message = 'Delete note: (another device)') { this.files.delete(path); this.snapshot(message, [{ filename: path, status: 'removed' }]); }
  notes() { return [...this.files].filter(([p]) => p.startsWith('notes/')); }

  async handle(route) {
    const req = route.request();
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type, accept', 'access-control-allow-methods': 'GET, PUT, DELETE' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    if (this.offline) return route.abort('internetdisconnected');
    const json = (status, body) => route.fulfill({ status, headers: cors, contentType: 'application/json', body: JSON.stringify(body) });
    const url = new URL(req.url());
    const method = req.method();
    this.requests.push(`${method} ${url.pathname}${url.search}`);
    if (this.delay) await new Promise((r) => setTimeout(r, this.delay));

    if (req.headers()['authorization'] !== 'Bearer ' + this.token) return json(401, { message: 'Bad credentials' });
    if (url.pathname === '/user/repos') {
      return json(200, [{ name: this.repo, full_name: this.owner + '/' + this.repo, owner: { login: this.owner }, private: this.private }]);
    }
    const m = url.pathname.match(/^\/repos\/([^/]+)\/([^/]+)(\/.*)?$/);
    if (!m || m[1] !== this.owner || m[2] !== this.repo) return json(404, { message: 'Not Found' });
    const rest = m[3] || '';
    let mm;

    if (method === 'GET' && rest === '') {
      return json(200, { name: this.repo, owner: { login: this.owner }, private: this.private, default_branch: 'main' });
    }
    if (method === 'GET' && rest === '/commits') {
      const p = url.searchParams.get('path') || '';
      const per = Number(url.searchParams.get('per_page') || 30);
      const hits = this.log.filter((c) => !p || c.files.some((f) => f.filename === p || f.filename.startsWith(p + '/')));
      return json(200, hits.slice(0, per).map((c) => ({ sha: c.sha, commit: { message: c.message, committer: { date: c.date }, author: { date: c.date } } })));
    }
    if (method === 'GET' && (mm = rest.match(/^\/commits\/([0-9a-f]+)$/))) {
      const c = this.log.find((x) => x.sha === mm[1]);
      if (!c) return json(404, { message: 'Not Found' });
      return json(200, { sha: c.sha, parents: c.parent ? [{ sha: c.parent }] : [], files: c.files });
    }
    if (method === 'GET' && rest === '/git/ref/heads/main') {
      return json(200, { ref: 'refs/heads/main', object: { type: 'commit', sha: this.head } });
    }
    if (method === 'GET' && (mm = rest.match(/^\/git\/trees\/(.+)$/))) {
      const ref = decodeURIComponent(mm[1]);
      const files = ref === 'main' ? this.files : this.trees.get(ref);
      if (!files) return json(404, { message: 'Not Found' });
      const tree = [];
      const dirs = new Set();
      for (const [p, c] of files) {
        if (p.includes('/')) dirs.add(p.split('/')[0]);
        tree.push({ path: p, mode: '100644', type: 'blob', sha: gitSha(c) });
      }
      for (const d of dirs) tree.push({ path: d, mode: '040000', type: 'tree', sha: 'x' });
      return json(200, { sha: ref, tree, truncated: false });
    }
    if (method === 'GET' && (mm = rest.match(/^\/git\/blobs\/([0-9a-f]{40})$/))) {
      const c = this.blobs.get(mm[1]);
      if (c == null) return json(404, { message: 'Not Found' });
      return json(200, { sha: mm[1], encoding: 'base64', content: b64(c) });
    }
    if ((mm = rest.match(/^\/contents\/(.+)$/))) {
      const p = decodeURIComponent(mm[1]);
      const cur = this.files.get(p);
      if (method === 'GET') {
        const ref = url.searchParams.get('ref') || 'main';
        const at = ref === 'main' ? cur : (this.log.find((c) => c.sha === ref) || { tree: new Map() }).tree.get(p);
        if (at == null) return json(404, { message: 'Not Found' });
        return json(200, { path: p, sha: gitSha(at), encoding: 'base64', content: b64(at) });
      }
      const body = JSON.parse(req.postData() || '{}');
      if (method === 'PUT') {
        if (cur != null && !body.sha) return json(422, { message: 'Invalid request.\n\n"sha" wasn\'t supplied.' });
        if (cur != null && body.sha !== gitSha(cur)) return json(409, { message: `${p} does not match ${body.sha}` });
        if (cur == null && body.sha) return json(404, { message: 'Not Found' });
        const content = Buffer.from(body.content, 'base64').toString('utf8');
        this.files.set(p, content);
        this.blobs.set(gitSha(content), content);
        const tree = this.snapshot(body.message, [{ filename: p, status: cur == null ? 'added' : 'modified' }]);
        this.commits.push(body.message);
        return json(cur == null ? 201 : 200, { content: { path: p, sha: gitSha(content) }, commit: { sha: crypto.randomBytes(20).toString('hex'), tree: { sha: tree } } });
      }
      if (method === 'DELETE') {
        if (cur == null) return json(404, { message: 'Not Found' });
        if (body.sha !== gitSha(cur)) return json(409, { message: `${p} does not match ${body.sha}` });
        this.files.delete(p);
        const tree = this.snapshot(body.message, [{ filename: p, status: 'removed' }]);
        this.commits.push(body.message);
        return json(200, { content: null, commit: { sha: crypto.randomBytes(20).toString('hex'), tree: { sha: tree } } });
      }
    }
    return json(404, { message: 'Not Found' });
  }
}

async function waitFor(fn, what, timeout = 10000) {
  const start = Date.now();
  let last;
  while (Date.now() - start < timeout) {
    try { last = await fn(); if (last) return last; } catch (e) { last = e; }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('Timed out waiting for: ' + what + (last instanceof Error ? ' (' + last.message + ')' : ''));
}

let passed = 0;
function ok(cond, name) {
  if (!cond) throw new Error('FAILED: ' + name);
  passed++;
  console.log('  ✓ ' + name);
}
const count = () => passed;

module.exports = { startServer, FakeGitHub, waitFor, ok, count, gitSha };

// The app's current version and list of cached files, read from sw.js.
function appShell(appDir) {
  const sw = fs.readFileSync(path.join(appDir, 'sw.js'), 'utf8');
  const version = /const VERSION = '([^']+)'/.exec(sw)[1];
  const list = /const SHELL = \[([\s\S]*?)\];/.exec(sw)[1];
  const files = (list.match(/'[^']*'/g) || []).length;
  return { version, files };
}
module.exports.appShell = appShell;
