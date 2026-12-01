// Adapted for notes-app on 2026-11-30 from Joplin d3e0bc8ffd06,
// app-desktop/utils/window/eventHandlerOverrides.js (AGPL-3.0-or-later).
// Joplin's links and list items are buttons with their own click handlers,
// so the browser's own handling (following links, opening dropped files,
// middle-click) is turned off, as in the desktop app.
export default function installEventHandlerOverrides(doc: Document = document) {
	doc.addEventListener('dragover', event => event.preventDefault());
	doc.addEventListener('drop', event => event.preventDefault());
	doc.addEventListener('auxclick', event => event.preventDefault());
	doc.addEventListener('click', (event) => {
		const target = event.target as HTMLElement;
		// Not on labels and inputs, which would break checkboxes.
		if (['LABEL', 'INPUT'].includes(target?.nodeName)) return;
		event.preventDefault();
	});
}
