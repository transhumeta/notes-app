// Written for notes-app: starts Chrome for the browser tests. Uses
// Playwright's own Chromium (`npx playwright install chromium`), or the
// browser at CHROME_PATH if set.
const { chromium } = require('@playwright/test');

module.exports = () => chromium.launch(process.env.CHROME_PATH
	? { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] }
	: {});
