// Written for notes-app. In Joplin desktop, keyboard shortcuts belong to
// Electron's application menu, which sees key presses before the page does
// (Joplin's editor even ignores its own Ctrl/Cmd shortcuts so the menu can
// handle them). A web page has no application menu, so this listens for key
// presses first, turns them into Joplin accelerators with Joplin's own
// KeymapService, and runs the matching command if it is enabled.
//
// Browsers keep a few shortcuts for themselves (for example Ctrl+N, Ctrl+T
// and Ctrl+W in Chrome); those never reach the page.
import CommandService from '@joplin/lib/services/CommandService';
import KeymapService from '@joplin/lib/services/KeymapService';

// Left to the browser and the editor: clipboard and select-all work natively,
// and editor.* commands are handled by the editor's own key bindings.
const leaveToBrowser = new Set(['textCopy', 'textCut', 'textPaste', 'textSelectAll', 'pasteAsText', 'pasteAsMarkdown']);

export default function installKeyboardShortcuts(target: Window = window) {
	const onKeyDown = (event: KeyboardEvent) => {
		if (event.isComposing || event.repeat) return;
		if (!event.ctrlKey && !event.metaKey && !event.altKey && !/^F\d+$/.test(event.key)) return;

		const keymap = KeymapService.instance();
		const accelerator = keymap.domToElectronAccelerator(event);
		if (!accelerator) return;

		const commandName = keymap.getCommandNames().find(name => keymap.getAccelerator(name) === accelerator);
		if (!commandName || leaveToBrowser.has(commandName) || commandName.startsWith('editor.')) return;

		const commandService = CommandService.instance();
		if (!commandService.exists(commandName) || !commandService.isEnabled(commandName)) return;

		event.preventDefault();
		event.stopPropagation();
		void commandService.execute(commandName);
	};

	target.addEventListener('keydown', onKeyDown, true);
	return () => target.removeEventListener('keydown', onKeyDown, true);
}
