// Written for notes-app: starts Joplin's desktop screen in a browser tab (the
// app at https://transhumeta.github.io/notes-app/). See README.md, "Running
// the full screen". main.tsx loads this file once browser storage and React
// are set up.
import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import BrowserApplication from '../platform/app/application';
import Root from '../platform/app/Root';
import installKeyboardShortcuts from '../platform/app/keyboardShortcuts';
import installEventHandlerOverrides from '../platform/app/eventHandlerOverrides';
import installTouchContextMenu from '../platform/app/touchContextMenu';
import { registerBundledScript } from '../packages/app-desktop/gui/utils/loadScript';
import addSampleNotes from './sampleNotes';
import addSharedNote from './shareTarget';
import NotesSyncController from './sync';
import registerBackupUi from './sync/ui/register';
import { takeConnectLink } from './sync/connection';
import { onStorageUnavailable } from '../platform/app/storage/snapshotStore';
import shim, { ToastType } from '@joplin/lib/shim';
import { _ } from '@joplin/lib/locale';

// Allows components to use React as a global, as in Joplin's main-html.ts.
(window as unknown as { React: typeof React }).React = React;

// The emoji picker for notebook icons, loaded when a notebook dialog first
// needs it. The desktop app loads it from vendor files (see
// gui/EditFolderDialog/IconSelector.tsx and vendor/loadEmojiLib.js).
registerBundledScript('emoji-button-lib', async () => {
	const { EmojiButton } = await import('@joeattardi/emoji-button');
	(window as unknown as { EmojiButton: unknown }).EmojiButton = EmojiButton;
});
registerBundledScript('emoji-button-lib-loader');

// Joplin's prompts (new notebook, rename...) use the smalltalk library, which
// the desktop app loads with a <script> tag.
// eslint-disable-next-line @typescript-eslint/no-require-imports -- UMD build, no types
(window as unknown as { smalltalk: unknown }).smalltalk = require('smalltalk/dist/smalltalk.min.js');

const showStartupError = (error: Error) => {
	console.error(error);
	const message = document.createElement('pre');
	message.className = 'nb-startup-error';
	message.textContent = `The app couldn't start:\n\n${error?.stack || error}`;
	document.body.replaceChildren(message);
};

const main = async () => {
	// Timing marks (performance.getEntriesByType('mark')), to see where start-up time goes.
	performance.mark('notes-app:app-code-loaded');
	// A link from the phone QR code (#connect=...): read and removed from the
	// address first, before anything else reads it.
	const connectLink = takeConnectLink();
	const app = new BrowserApplication();
	let sync: NotesSyncController | null = null;
	await app.start({ seed: addSampleNotes, synchronize: cancel => sync?.synchronize(cancel) });

	// Notes from the first app and from GitHub, before the screen shows.
	sync = new NotesSyncController(app.store());
	await sync.importNotes();
	registerBackupUi(app.store());

	installEventHandlerOverrides();
	installKeyboardShortcuts();
	installTouchContextMenu();

	// Before the screen shows, so that it opens on the shared note.
	await addSharedNote(app.store().dispatch);

	// For tests and the browser console.
	(window as unknown as { joplinApp: BrowserApplication }).joplinApp = app;

	const root = createRoot(document.getElementById('react-root'));
	root.render(
		<Provider store={app.store()}>
			<Root />
		</Provider>,
	);
	document.body.classList.add('nb-ready');
	performance.mark('notes-app:ready');
	sync.start();
	if (connectLink) void sync.connectFromLink(connectLink);

	onStorageUnavailable(() => {
		void shim.showToast(_('This browser is not letting the page keep data here, so changes last until the page is closed.'), { type: ToastType.Info });
	});
};

export default function startApp() {
	return main().catch(showStartupError);
}
