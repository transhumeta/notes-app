// Written for notes-app. Run all browser tests with: npm run test:browser
// Drives the editor demo in headless Chrome and checks that the editor works.
// Usage: node tests/browser/editor-demo.test.js <path to index.html> <screenshot dir>
const { chromium } = require('@playwright/test');
const launch = require('./launch');
const path = require('path');

const [page_, shotDir] = process.argv.slice(2);
const url = (/^https?:/.test(page_) ? page_ : 'file://' + path.resolve(page_));
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`); };

(async () => {
	const browser = await launch();
	const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
	const page = await context.newPage();
	const KEY_DELAY = 25;
	const errors = [];
	page.on('pageerror', e => errors.push('pageerror: ' + e.message));
	page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`console.${m.type()}: ${m.text()}`); });

	await page.goto(url);
	await page.waitForSelector('.cm-editor .cm-content', { timeout: 10000 });
	check('editor mounts', true);

	const docText = () => page.evaluate(() => window.joplinEditor.editor.state.doc.toString());
	const initial = await docText();
	check('sample note loaded', initial.startsWith("# Joplin's editor"), `${initial.length} chars`);

	// Markdown highlighting: headings get their own class
	const headingCount = await page.locator('.cm-content .cm-headerLine, .cm-content [class*="h1"], .cm-content .tok-heading').count();
	check('markdown is highlighted', headingCount > 0, `${headingCount} heading elements`);

	// Inline rendering: checkboxes and images
	const checkboxes = await page.locator('.cm-content input[type=checkbox]').count();
	check('checkboxes render inline', checkboxes >= 2, `${checkboxes} found`);
	const images = await page.locator('.cm-content img').count();
	check('inline image renders', images >= 1, `${images} found`);

	await page.screenshot({ path: path.join(shotDir, '1-loaded-light.png') });

	// Typing at the end, then bold via toolbar
	// Click at the end of the last line, like a person would.
	await page.locator('.cm-scroller').evaluate(el => { el.scrollTop = el.scrollHeight; });
	await page.waitForTimeout(100);
	await page.locator('.cm-content .cm-line').last().click({ position: { x: 600, y: 5 } });
	await page.keyboard.press('End', { delay: KEY_DELAY });
	await page.keyboard.press('Enter', { delay: KEY_DELAY });
	await page.keyboard.type('Typed by the test ', { delay: KEY_DELAY });
	let t = await docText();
	check('typing inserts text', t.endsWith('Typed by the test '));

	await page.click('[data-command="textBold"]');
	await page.keyboard.type('bold', { delay: KEY_DELAY });
	t = await docText();
	check('toolbar Bold wraps new text', t.endsWith('**bold**'), JSON.stringify(t.slice(-12)));
	const boldActive = await page.locator('[data-command="textBold"].active').count();
	check('Bold button shows as active inside bold text', boldActive === 1);

	// Keyboard shortcut for italic on a selection
	await page.keyboard.press('End', { delay: KEY_DELAY });
	await page.keyboard.press('Enter', { delay: KEY_DELAY });
	await page.keyboard.type('make me italic', { delay: KEY_DELAY });
	for (let i = 0; i < 'italic'.length; i++) await page.keyboard.press('Shift+ArrowLeft', { delay: KEY_DELAY });
	await page.keyboard.press('Control+i', { delay: KEY_DELAY });
	t = await docText();
	check('Ctrl+I italicises the selection', t.endsWith('make me *italic*'), JSON.stringify(t.slice(-18)));

	// Checklist toggle on a new line
	await page.keyboard.press('End', { delay: KEY_DELAY });
	await page.keyboard.press('Enter', { delay: KEY_DELAY });
	await page.keyboard.type('a task', { delay: KEY_DELAY });
	await page.click('[data-command="textCheckbox"]');
	t = await docText();
	check('Tasks button makes a checklist item', /\n- \[ \] a task$/.test(t), JSON.stringify(t.slice(-14)));

	// List continuation
	await page.keyboard.press('End', { delay: KEY_DELAY });
	await page.keyboard.press('Enter', { delay: KEY_DELAY });
	await page.keyboard.type('second task', { delay: KEY_DELAY });
	t = await docText();
	check('Enter continues the checklist', /- \[ \] a task\n- \[ \] second task$/.test(t), JSON.stringify(t.slice(-32)));

	// Undo / redo
	const beforeUndo = await docText();
	await page.click('#undo');
	const afterUndo = await docText();
	check('Undo button reverts the last change', afterUndo !== beforeUndo);
	await page.click('#redo');
	check('Redo button restores it', (await docText()) === beforeUndo);

	// Link dialog round trip: EditLink event -> page form -> updateLink()
	await page.keyboard.press('End', { delay: KEY_DELAY });
	await page.keyboard.press('Enter', { delay: KEY_DELAY });
	await page.keyboard.press('Enter', { delay: KEY_DELAY });
	await page.keyboard.type('Joplin', { delay: KEY_DELAY });
	for (let i = 0; i < 'Joplin'.length; i++) await page.keyboard.press('Shift+ArrowLeft', { delay: KEY_DELAY });
	await page.keyboard.press('Control+k', { delay: KEY_DELAY });
	await page.waitForSelector('#link-dialog:not([hidden])', { timeout: 3000 });
	const prefilled = await page.inputValue('#link-text');
	check('Ctrl+K opens the link dialog prefilled with the selection', prefilled === 'Joplin', JSON.stringify(prefilled));
	await page.fill('#link-url', 'https://joplinapp.org');
	await page.click('#link-dialog button[type=submit]');
	t = await docText();
	check('saving the dialog inserts the link', t.includes('[Joplin](https://joplinapp.org)'), JSON.stringify(t.slice(-40)));

	// Search panel
	await page.click('[data-command="textSearch"]');
	const searchPanel = await page.locator('.cm-search, .cm-panel.cm-search').count();
	check('Find opens the search panel', searchPanel >= 1);
	await page.keyboard.press('Escape', { delay: KEY_DELAY });

	// Heading link jump: FollowLink -> JumpToHash
	await page.evaluate(() => { const v = window.joplinEditor.editor; v.dispatch({ selection: { anchor: 0 } }); });
	await page.evaluate(() => window.joplinEditor.jumpToHash('tables'));
	const cursorLine = await page.evaluate(() => { const s = window.joplinEditor.editor.state; return s.doc.lineAt(s.selection.main.head).text; });
	check('jumping to #tables moves the cursor to that heading', cursorLine === '## Tables', JSON.stringify(cursorLine));

	// Ctrl+click on an in-note link: FollowLink event -> page -> JumpToHash
	await page.evaluate(() => { const v = window.joplinEditor.editor; const at = v.state.doc.toString().indexOf('[go to Tables]'); v.dispatch({ selection: { anchor: at }, scrollIntoView: true }); });
	await page.waitForTimeout(150);
	await page.evaluate(() => { const v = window.joplinEditor.editor; v.dispatch({ selection: { anchor: 0 } }); });
	const link = page.locator('.cm-content .cm-line', { hasText: 'go to Tables' }).locator('text=go to Tables').first();
	await link.click({ modifiers: ['Control'] });
	await page.waitForTimeout(150);
	const linkLine = await page.evaluate(() => { const s = window.joplinEditor.editor.state; return s.doc.lineAt(s.selection.main.head).text; });
	check('Ctrl+click on [go to Tables] jumps to the heading', linkLine === '## Tables', JSON.stringify(linkLine));

	// Status bar and event log
	const position = await page.textContent('#status-position');
	check('status bar tracks the cursor', /^Line \d+, column \d+/.test(position), position);
	const counts = await page.textContent('#status-counts');
	check('status bar counts words', /\d+ words/.test(counts), counts);
	const events = await page.locator('#event-log li').count();
	check('editor events are logged', events > 5, `${events} events`);

	// Saved to browser storage
	await page.waitForTimeout(600);
	const saved = await page.evaluate(() => localStorage.getItem('joplin-editor-demo:text'));
	check('text is saved in browser storage', saved && saved.includes('[Joplin](https://joplinapp.org)'));

	// Dark theme via updateSettings()
	await page.click('#toggle-theme');
	await page.waitForTimeout(200);
	const bg = await page.evaluate(() => getComputedStyle(document.querySelector('.cm-editor')).backgroundColor);
	check('dark theme applies to the editor', bg === 'rgb(29, 32, 36)', bg);
	await page.screenshot({ path: path.join(shotDir, '2-edited-dark.png') });

	// Vim key bindings
	await page.selectOption('#keymap', 'vim');
	await page.waitForTimeout(150);
	await page.evaluate(() => { const v = window.joplinEditor.editor; v.dispatch({ selection: { anchor: 0 } }); v.focus(); });
	await page.keyboard.press('Escape', { delay: KEY_DELAY });
	const vimPanel = await page.locator('.cm-vim-panel, .cm-fat-cursor').count();
	check('Vim mode is active', vimPanel >= 1, `${vimPanel} vim elements`);
	await page.keyboard.type('dd', { delay: KEY_DELAY });
	t = await docText();
	check('Vim "dd" deletes the first line', !t.startsWith("# Joplin's editor"), JSON.stringify(t.slice(0, 30)));
	await page.selectOption('#keymap', 'default');

	// Read-only
	await page.check('#opt-readOnly');
	await page.waitForTimeout(100);
	const beforeRO = await docText();
	await page.evaluate(() => window.joplinEditor.editor.focus());
	await page.keyboard.type('should not appear', { delay: KEY_DELAY });
	check('read-only blocks typing', (await docText()) === beforeRO);
	await page.uncheck('#opt-readOnly');

	// Reload keeps the text
	await page.reload();
	await page.waitForSelector('.cm-editor .cm-content');
	const reloaded = await docText();
	check('text survives a reload', reloaded === beforeRO);

	// Reset restores the sample
	await page.click('#reset');
	check('Reset restores the sample note', (await docText()) === initial);
	await page.screenshot({ path: path.join(shotDir, '3-after-reload-dark.png') });

	const relevantErrors = errors.filter(e => !/favicon/.test(e));
	check('no errors or warnings in the console', relevantErrors.length === 0, relevantErrors.slice(0, 5).join(' | '));

	await browser.close();
	const failed = results.filter(r => !r.ok);
	console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
	process.exit(failed.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
