// Written for notes-app: builds the GitHub Pages version and commits it, in
// two commits, so that the page can load its files from jsDelivr.
//
// jsDelivr serves the files of a public GitHub repository at a given commit
// (https://www.jsdelivr.com/?docs=gh), much faster than GitHub Pages in some
// places. A commit can't name its own hash, so:
//   1. build, and commit assets/ (with a page that loads them from GitHub Pages);
//   2. build again, with the page loading the same files from jsDelivr at
//      that commit (and from GitHub Pages if jsDelivr can't be reached), and
//      commit the page.
// Then push both commits: git push
//
// Usage: npm run publish:pages [-- --trailer="Co-authored-by: ..."]
// (--trailer lines go at the end of both commit messages.)
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(here, '..');
const repoDir = path.resolve(appDir, '..');
const git = (...args) => execFileSync('git', args, { cwd: repoDir, encoding: 'utf8' }).trim();
const build = (...args) => execFileSync(process.execPath, [path.join(here, 'build.mjs'), '--pages', ...args], { cwd: appDir, stdio: 'inherit' });
const outputs = ['index.html', 'sw.js', 'assets'];
const trailers = process.argv.filter(a => a.startsWith('--trailer=')).map(a => a.slice('--trailer='.length));
const message = text => (trailers.length ? `${text}\n\n${trailers.join('\n')}` : text);

if (git('status', '--porcelain', '--', 'app')) {
	console.error('Commit or put aside your other changes in app/ first: the page is built from the committed code.');
	process.exit(1);
}

const remote = git('remote', 'get-url', 'origin');
const repo = remote.match(/github\.com[/:]([^/]+\/[^/.]+)(\.git)?$/)?.[1];
if (!repo) throw new Error(`Not a GitHub remote: ${remote}`);

build();
git('add', '-A', '--', ...outputs);
if (git('diff', '--cached', '--name-only')) git('commit', '-q', '-m', message('Site: build the files in assets/'));
const commit = git('rev-parse', 'HEAD');

build(`--cdn=https://cdn.jsdelivr.net/gh/${repo}@${commit}/assets/`);
if (git('status', '--porcelain', '--', 'assets')) throw new Error('The second build changed assets/: the build is not reproducible.');
git('add', '--', 'index.html', 'sw.js');
git('commit', '-q', '-m', message(`Site: load the files from jsDelivr (${commit.slice(0, 7)})`));

console.info(`\nDone: two commits. Push them with: git push\nThe page will load its files from https://cdn.jsdelivr.net/gh/${repo}@${commit.slice(0, 7)}/assets/`);
