// Written for notes-app: starts Joplin's desktop screen in a browser tab with
// the sample notes. See README.md, "Running the full screen".
// Must come first: some modules use browser storage or ask the shim for
// React as soon as they load.
import '../../platform/app/installStorageFallback';
import '../../packages/app-desktop/utils/initReact';
import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import BrowserApplication from '../../platform/app/application';
import Root from '../../platform/app/Root';
import installKeyboardShortcuts from '../../platform/app/keyboardShortcuts';
import installEventHandlerOverrides from '../../platform/app/eventHandlerOverrides';
import installTouchContextMenu from '../../platform/app/touchContextMenu';
import { registerBundledScript } from '../../packages/app-desktop/gui/utils/loadScript';
import { EmojiButton } from '@joeattardi/emoji-button';
import addSampleNotes from './sampleNotes';
import { onStorageUnavailable } from '../../platform/app/storage/snapshotStore';
import shim, { ToastType } from '@joplin/lib/shim';
import { _ } from '@joplin/lib/locale';

// Allows components to use React as a global, as in Joplin's main-html.ts.
(window as unknown as { React: typeof React }).React = React;

// The emoji picker for notebook icons. The desktop app loads it from vendor
// files (see gui/EditFolderDialog/IconSelector.tsx and vendor/loadEmojiLib.js).
(window as unknown as { EmojiButton: typeof EmojiButton }).EmojiButton = EmojiButton;
registerBundledScript('emoji-button-lib');
registerBundledScript('emoji-button-lib-loader');

// Joplin's prompts (new notebook, rename...) use the smalltalk library, which
// the desktop app loads with a <script> tag.
// eslint-disable-next-line @typescript-eslint/no-require-imports -- UMD build, no types
(window as unknown as { smalltalk: unknown }).smalltalk = require('smalltalk/dist/smalltalk.min.js');

const showStartupError = (error: Error) => {
	console.error(error);
	const message = document.createElement('pre');
	message.className = 'nb-startup-error';
	message.textContent = `The demo couldn't start:\n\n${error?.stack || error}`;
	document.body.replaceChildren(message);
};

const main = async () => {
	const app = new BrowserApplication();
	await app.start({ seed: addSampleNotes });

	installEventHandlerOverrides();
	installKeyboardShortcuts();
	installTouchContextMenu();

	// For tests and the browser console.
	(window as unknown as { joplinApp: BrowserApplication }).joplinApp = app;

	const root = createRoot(document.getElementById('react-root'));
	root.render(
		<Provider store={app.store()}>
			<Root />
		</Provider>,
	);
	document.body.classList.add('nb-ready');

	onStorageUnavailable(() => {
		void shim.showToast(_('This browser is not letting the page keep data here, so changes last until the page is closed.'), { type: ToastType.Info });
	});
};

main().catch(showStartupError);
