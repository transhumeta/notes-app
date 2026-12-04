// Runs every test suite against the app in this folder. Usage: npm test
// Each suite starts its own local server and a fake GitHub; nothing touches the real one.
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const APP = path.resolve(__dirname, '..');
const SHOTS = fs.mkdtempSync(path.join(os.tmpdir(), 'notes-app-shots-'));

// The PWA test edits sw.js to simulate publishing an update, so it runs on a copy.
function appCopy() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'notes-app-copy-'));
  const skip = new Set(['.git', 'node_modules', 'tests', 'tools', 'joplin']);
  for (const name of fs.readdirSync(APP)) {
    if (!skip.has(name)) fs.cpSync(path.join(APP, name), path.join(dir, name), { recursive: true });
  }
  return dir;
}

const suites = [
  ['merge', 'merge.test.js', []],
  ['app', 'app.test.js', [APP, SHOTS]],
  ['timing', 'timing.test.js', [APP]],
  ['two devices', 'two-devices.test.js', [APP, SHOTS]],
  ['paused tabs', 'paused-tabs.test.js', [APP, SHOTS]],
  ['features', 'features.test.js', [APP, SHOTS]],
  ['PWA', 'pwa.test.js', () => [appCopy()]],
];

const only = process.argv[2];
let failed = 0;
for (const [name, file, args] of suites) {
  if (only && !name.includes(only) && !file.includes(only)) continue;
  if (!fs.existsSync(path.join(__dirname, file))) continue;
  console.log(`\n=== ${name}`);
  const res = spawnSync(process.execPath, [path.join(__dirname, file), ...(typeof args === 'function' ? args() : args)], { stdio: 'inherit' });
  if (res.status !== 0) failed++;
}
console.log(failed ? `\n${failed} suite(s) FAILED` : '\nAll suites passed.');
console.log(`Screenshots: ${SHOTS}`);
process.exitCode = failed ? 1 : 0;
