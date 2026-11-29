/* Minimal GitHub REST API client. Loaded by both the page and the service worker. */
(function (root) {
  'use strict';

  const API = 'https://api.github.com';

  class GitHubError extends Error {
    /* kind: network | auth | forbidden | notfound | conflict | empty | ratelimit | http */
    constructor(message, status, kind) {
      super(message);
      this.name = 'GitHubError';
      this.status = status;
      this.kind = kind;
    }
  }

  const repoPath = (cfg) => `/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}`;
  const filePath = (path) => path.split('/').map(encodeURIComponent).join('/');

  async function request(cfg, method, url, body) {
    let res;
    try {
      res = await fetch(API + url, {
        method,
        // GitHub lets browsers cache API responses for 60s; we always want the current state.
        cache: 'no-store',
        headers: Object.assign(
          { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + cfg.token },
          body ? { 'Content-Type': 'application/json' } : {}
        ),
        body: body ? JSON.stringify(body) : undefined,
        signal: cfg.signal, // lets a sync be cancelled when the app goes into the background
      });
    } catch (err) {
      if (err && err.name === 'AbortError') throw new GitHubError('Sync cancelled', 0, 'aborted');
      throw new GitHubError("Can't reach GitHub", 0, 'network');
    }
    if (res.ok) return res.status === 204 ? null : res.json();

    let data = null;
    try { data = await res.json(); } catch (_) { /* not JSON */ }
    const message = (data && data.message) || res.statusText || 'HTTP ' + res.status;
    let kind = 'http';
    if (res.status === 401) kind = 'auth';
    else if (res.status === 429 || (res.status === 403 && res.headers.get('x-ratelimit-remaining') === '0')) kind = 'ratelimit';
    else if (res.status === 403) kind = 'forbidden';
    else if (res.status === 404) kind = 'notfound';
    else if (res.status === 409 && /empty/i.test(message)) kind = 'empty';
    else if (res.status === 409) kind = 'conflict';
    else if (res.status === 422 && /sha/i.test(message)) kind = 'conflict';
    throw new GitHubError(message, res.status, kind);
  }

  function encodeBase64(text) {
    const bytes = new TextEncoder().encode(text);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(bin);
  }

  function decodeBase64(b64) {
    const bin = atob(String(b64 || '').replace(/\s/g, ''));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  root.GitHub = {
    GitHubError,

    getRepo: (cfg) => request(cfg, 'GET', repoPath(cfg)),

    /* Repositories the token can see (used to find the notes repository automatically). */
    listRepos: (cfg) => request(cfg, 'GET', '/user/repos?per_page=100&sort=updated'),

    /* The sha of the branch's latest commit, or null for an empty repo. One small request,
       used to check whether anything changed since we last looked. */
    async getHead(cfg) {
      try {
        const data = await request(cfg, 'GET', `${repoPath(cfg)}/git/ref/heads/${filePath(cfg.branch)}`);
        return data && data.object ? data.object.sha : null;
      } catch (err) {
        if (err.kind === 'empty' || err.kind === 'notfound') return null;
        throw err;
      }
    },

    /* Every file in the repo. `ref` is a branch name or a tree sha. */
    async getTree(cfg, ref) {
      try {
        const data = await request(cfg, 'GET', `${repoPath(cfg)}/git/trees/${filePath(ref || cfg.branch)}?recursive=1`);
        return data.tree || [];
      } catch (err) {
        if (err.kind === 'empty') return [];
        throw err;
      }
    },

    async getBlob(cfg, sha) {
      const data = await request(cfg, 'GET', `${repoPath(cfg)}/git/blobs/${sha}`);
      return decodeBase64(data.content);
    },

    /* { content, sha } or null if the file doesn't exist. `ref` (optional) reads an older
       version: a commit sha. */
    async getFile(cfg, path, ref) {
      try {
        const data = await request(cfg, 'GET', `${repoPath(cfg)}/contents/${filePath(path)}?ref=${encodeURIComponent(ref || cfg.branch)}`);
        return { content: decodeBase64(data.content), sha: data.sha };
      } catch (err) {
        if (err.kind === 'notfound') return null;
        throw err;
      }
    },

    /* Commits that changed `path` (a file or a folder), newest first:
       [{ sha, message, date }] */
    async listCommits(cfg, path, perPage) {
      const data = await request(cfg, 'GET', `${repoPath(cfg)}/commits?sha=${encodeURIComponent(cfg.branch)}&path=${encodeURIComponent(path)}&per_page=${perPage || 30}`);
      return data.map((c) => ({ sha: c.sha, message: (c.commit.message || '').split('\n')[0], date: c.commit.committer ? c.commit.committer.date : c.commit.author.date }));
    },

    /* One commit's changed files and parent: { files: [{ filename, status }], parent } */
    async getCommit(cfg, sha) {
      const data = await request(cfg, 'GET', `${repoPath(cfg)}/commits/${encodeURIComponent(sha)}`);
      return { files: (data.files || []).map((f) => ({ filename: f.filename, status: f.status })), parent: data.parents && data.parents[0] ? data.parents[0].sha : null };
    },

    /* Send a save or delete that the browser finishes even if the page is closed or paused
       (fetch keepalive). Fire and forget: the next sync checks what actually happened.
       Keepalive requests are limited to about 64 KB in total, so the caller keeps count. */
    sendOnClose(cfg, method, path, content, sha, message) {
      const body = { message, branch: cfg.branch };
      if (method === 'PUT') body.content = encodeBase64(content);
      if (sha) body.sha = sha;
      const json = JSON.stringify(body);
      try {
        fetch(API + `${repoPath(cfg)}/contents/${filePath(path)}`, {
          method,
          keepalive: true,
          headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + cfg.token, 'Content-Type': 'application/json' },
          body: json,
        }).catch(() => {});
      } catch (_) { /* too large or not supported: the next sync sends it */ }
      return json.length;
    },

    /* Create (sha = null) or update a file. Fails with kind 'conflict' if it changed since `sha`. */
    async putFile(cfg, path, content, sha, message) {
      const body = { message, content: encodeBase64(content), branch: cfg.branch };
      if (sha) body.sha = sha;
      const data = await request(cfg, 'PUT', `${repoPath(cfg)}/contents/${filePath(path)}`, body);
      return { sha: data.content.sha, treeSha: data.commit && data.commit.tree ? data.commit.tree.sha : null };
    },

    async deleteFile(cfg, path, sha, message) {
      const data = await request(cfg, 'DELETE', `${repoPath(cfg)}/contents/${filePath(path)}`, { message, sha, branch: cfg.branch });
      return { treeSha: data && data.commit && data.commit.tree ? data.commit.tree.sha : null };
    },
  };
})(self);
