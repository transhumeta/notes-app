// Written for notes-app: the entry point of the browser app. Some of Joplin's
// modules use browser storage or ask the shim for React as soon as they load,
// so those two are set up here first, and the rest of the app (startApp.tsx)
// is loaded after. (When the build splits the code into several files, the
// order of plain imports isn't guaranteed.)
import '../../platform/app/installStorageFallback';
import '../../packages/app-desktop/utils/initReact';

performance.mark('notes-app:entry-start');
void import('./startApp').then(module => module.default(), (error: Error) => {
	console.error(error);
	const message = document.createElement('pre');
	message.className = 'nb-startup-error';
	message.textContent = `The app couldn't load. Check your connection and reload the page.\n\n${error?.stack || error}`;
	document.body.replaceChildren(message);
});
