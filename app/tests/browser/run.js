// Written for notes-app: builds the demos and runs the browser tests in
// headless Chrome. Usage: npm run test:browser
// Needs Playwright's Chromium (npx playwright install chromium) or CHROME_PATH.
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const root = path.resolve(__dirname, '../..');
const shots = fs.mkdtempSync(path.join(os.tmpdir(), 'joplin-browser-tests-'));
const run = (args) => spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' }).status;

if (run([path.join(root, 'src/build.mjs'), '--single']) !== 0) process.exit(1);

const suites = [
	['editor demo', 'editor-demo.test.js', 'editor-demo/index.html'],
	['full screen, desktop', 'app.test.js', 'src/index.html'],
	['full screen, phone', 'phone.test.js', 'src/index.html'],
];

let failed = 0;
for (const [name, file, page] of suites) {
	console.log(`\n=== ${name}`);
	if (run([path.join(__dirname, file), path.join(root, page), shots]) !== 0) failed++;
}
// Backup and sync to GitHub, with a fake GitHub (builds its own copy of the site).
console.log('\n=== sync with GitHub');
if (run([path.join(__dirname, 'sync.test.js'), shots]) !== 0) failed++;

console.log(`\nScreenshots: ${shots}`);
console.log(failed ? `${failed} suite(s) FAILED` : 'All browser suites passed.');
process.exit(failed ? 1 : 0);
