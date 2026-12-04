// Standalone demo of Joplin's Markdown editor (packages/editor, CodeMirror 6),
// written for notes-app. It mounts the editor without any of Joplin's
// backend, using the shims in ../../shims, and drives it only through the
// editor's public interface: createEditor(), execCommand(), updateSettings(),
// updateLink() and the events it reports. This is the same interface Joplin's
// own note editor uses, so the notes app can use it the same way.

import createEditor from '@joplin/editor/CodeMirror/createEditor';
import { EditorCommandType, EditorKeymap, EditorLanguageType, EditorSettings } from '@joplin/editor/types';
import { EditorEvent, EditorEventType } from '@joplin/editor/events';
import SelectionFormatting, { defaultSelectionFormatting } from '@joplin/editor/SelectionFormatting';
import { themeIdDark, themeIdLight, themeStyle } from '@joplin/lib/theme';

const storageKeys = { text: 'joplin-editor-demo:text', options: 'joplin-editor-demo:options' };

// Browser storage can be missing or throw (private windows, sandboxed frames),
// so the demo works without it.
const storage = {
	get(key: string): string | null {
		try { return window.localStorage.getItem(key); } catch { return null; }
	},
	set(key: string, value: string) {
		try { window.localStorage.setItem(key, value); return true; } catch { return false; }
	},
	remove(key: string) {
		try { window.localStorage.removeItem(key); } catch { /* storage unavailable */ }
	},
};

const sampleNote = `# Joplin's editor, running on its own

This is Joplin's **Markdown editor** (CodeMirror 6), copied from Joplin and running in a plain web page. None of Joplin's backend is loaded: no database, no settings service, no sync.

Try the toolbar, or the shortcuts: **Ctrl+B** bold, *Ctrl+I* italic, \`Ctrl+E\` inline code, **Ctrl+K** link, **Ctrl+F** find.

## Formatting

Text can be **bold**, *italic*, ~~struck through~~, ==highlighted== or \`inline code\`.

> A block quote. Joplin dims these slightly.

## Lists and tasks

- A bulleted item
    - A nested item, indented with Tab
- Press Enter at the end of an item to continue the list

1. Numbered items
2. Renumber themselves

- [x] Ticked tasks render as checkboxes
- [ ] Click a box to tick it

## Tables

Put the cursor in the table to edit it as a grid. Tab moves between cells.

| Feature | Works here |
| --- | --- |
| Markdown syntax highlighting | Yes |
| Inline rendering of checkboxes, images and rules | Yes |
| Vim and Emacs key bindings | Yes |

## Code and maths

\`\`\`js
const greet = name => \`Hello, \${name}!\`;
\`\`\`

Inline maths like $e^{i\\pi} + 1 = 0$, or a block:

$$
\\sum_{k=1}^{n} k = \\frac{n(n+1)}{2}
$$

## Links and images

Links to headings jump inside the note: [go to Tables](#tables). Ctrl+click a web link to open it: [Joplin on GitHub](https://github.com/laurent22/joplin).

![A small inline image](data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='60'%3E%3Crect width='240' height='60' rx='8' fill='%232D5BE5'/%3E%3Ctext x='120' y='37' font-family='sans-serif' font-size='18' fill='white' text-anchor='middle'%3EInline image%3C/text%3E%3C/svg%3E)

---

Changes are kept in this browser. Use **Reset** to bring this sample back.
`;

interface DemoOptions {
	dark: boolean;
	keymap: EditorKeymap;
	inlineRendering: boolean;
	imageRendering: boolean;
	highlightActiveLine: boolean;
	spellcheck: boolean;
	readOnly: boolean;
}

const defaultOptions: DemoOptions = {
	dark: window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
	keymap: EditorKeymap.Default,
	inlineRendering: true,
	imageRendering: true,
	highlightActiveLine: false,
	spellcheck: true,
	readOnly: false,
};

const loadOptions = (): DemoOptions => {
	try {
		return { ...defaultOptions, ...JSON.parse(storage.get(storageKeys.options) ?? '{}') };
	} catch {
		return { ...defaultOptions };
	}
};

// Builds the settings object the editor expects, the same way Joplin desktop's
// useEditorSettings() does, from the demo's options.
const buildSettings = (options: DemoOptions): EditorSettings => {
	const theme = themeStyle(options.dark ? themeIdDark : themeIdLight);
	return {
		themeData: {
			...theme,
			isDesktop: true,
			marginLeft: 0,
			marginRight: 0,
			// The text column width is set in index.html: the editor's own
			// contentMaxWidth option is a unitless number that CodeMirror drops.
			paddingBottom: 200,
		},
		language: EditorLanguageType.Markdown,
		keymap: options.keymap,
		readOnly: options.readOnly,
		markdownMarkEnabled: true,
		markdownInsertEnabled: true,
		katexEnabled: true,
		inlineRenderingEnabled: options.inlineRendering,
		tableEditingEnabled: true,
		imageRenderingEnabled: options.imageRendering,
		highlightActiveLine: options.highlightActiveLine,
		spellcheckEnabled: options.spellcheck,
		automatchBraces: true,
		autocompleteMarkup: true,
		useExternalSearch: false,
		ignoreModifiers: false,
		preferMacShortcuts: /Mac|iPhone|iPad/.test(navigator.platform),
		tabMovesFocus: false,
		indentWithTabs: true,
		editorLabel: 'Markdown editor',
	};
};

const byId = <T extends HTMLElement>(id: string) => {
	const element = document.getElementById(id);
	if (!element) throw new Error(`Missing element #${id}`);
	return element as T;
};

// "backgroundColor3" -> "background-color3", the naming Joplin uses for its
// theme CSS variables (lib/services/style/themeToCss.ts).
const camelCaseToDash = (name: string) => name.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`);

// Page colours follow the editor's theme. Some editor widgets (tables, for
// example) read Joplin's --joplin-* CSS variables, which Joplin sets on the
// page from the theme, so the demo sets them too.
const applyPageTheme = (dark: boolean) => {
	const t = themeStyle(dark ? themeIdDark : themeIdLight);
	const root = document.documentElement;
	root.dataset.theme = dark ? 'dark' : 'light';
	for (const [key, value] of Object.entries(t)) {
		if (typeof value === 'string' || typeof value === 'number') {
			root.style.setProperty(`--joplin-${camelCaseToDash(key)}`, `${value}`);
		}
	}
	root.style.setProperty('--bg', t.backgroundColor);
	root.style.setProperty('--fg', t.color);
	root.style.setProperty('--faded', t.colorFaded);
	root.style.setProperty('--divider', t.dividerColor);
	root.style.setProperty('--bar', t.backgroundColor3);
	root.style.setProperty('--hover', t.backgroundColorHover3);
	root.style.setProperty('--accent', t.color4);
	root.style.setProperty('--active', t.backgroundColor4Dimmed);
	root.style.setProperty('--raised', t.raisedBackgroundColor);
};

const countWords = (text: string) => {
	const words = text.replace(/[#>*_`~=[\]()!-]/g, ' ').match(/\S+/g);
	return words ? words.length : 0;
};

const main = () => {
	let options = loadOptions();
	let formatting: SelectionFormatting = defaultSelectionFormatting;
	let text = storage.get(storageKeys.text) ?? sampleNote;
	let saveTimer: number | undefined;

	applyPageTheme(options.dark);

	const status = {
		position: byId('status-position'),
		counts: byId('status-counts'),
		saved: byId('status-saved'),
	};
	const eventLog = byId<HTMLOListElement>('event-log');

	const logEvent = (event: EditorEvent) => {
		const { kind, ...rest } = event;
		const name = EditorEventType[kind];
		let detail = JSON.stringify(rest);
		if (event.kind === EditorEventType.Change) detail = `{"value": ${event.value.length} characters}`;
		if (detail.length > 160) detail = `${detail.slice(0, 157)}...`;

		const item = document.createElement('li');
		const nameEl = document.createElement('code');
		nameEl.textContent = name;
		item.append(nameEl, ` ${detail === '{}' ? '' : detail}`);
		eventLog.prepend(item);
		while (eventLog.children.length > 40) eventLog.lastElementChild?.remove();
	};

	const updateCounts = () => {
		const lines = text.split('\n').length;
		status.counts.textContent = `${countWords(text)} words · ${text.length} characters · ${lines} lines`;
	};

	const saveNow = () => {
		window.clearTimeout(saveTimer);
		saveTimer = undefined;
		status.saved.textContent = storage.set(storageKeys.text, text) ? 'Saved in this browser' : 'Not saved (browser storage unavailable)';
	};

	// Saves once typing pauses, and straight away if the page is hidden or
	// closed first, so the last edit isn't lost.
	const scheduleSave = () => {
		status.saved.textContent = 'Saving…';
		window.clearTimeout(saveTimer);
		saveTimer = window.setTimeout(saveNow, 400);
	};
	const flushSave = () => {
		if (saveTimer !== undefined) saveNow();
	};
	window.addEventListener('pagehide', flushSave);
	document.addEventListener('visibilitychange', () => {
		if (document.visibilityState === 'hidden') flushSave();
	});

	const updateToolbarState = () => {
		const states: Record<string, boolean> = {
			[EditorCommandType.ToggleBolded]: formatting.bolded,
			[EditorCommandType.ToggleItalicized]: formatting.italicized,
			[EditorCommandType.ToggleCode]: formatting.inCode,
			[EditorCommandType.ToggleMath]: formatting.inMath,
			[EditorCommandType.ToggleHeading]: formatting.headerLevel > 0,
			[EditorCommandType.ToggleBulletedList]: formatting.inUnorderedList,
			[EditorCommandType.ToggleNumberedList]: formatting.inOrderedList,
			[EditorCommandType.ToggleCheckList]: formatting.inChecklist,
			[EditorCommandType.EditLink]: formatting.inLink,
		};
		for (const button of document.querySelectorAll<HTMLButtonElement>('[data-command]')) {
			const active = states[button.dataset.command ?? ''] ?? false;
			button.classList.toggle('active', active);
			if ((button.dataset.command ?? '') in states) button.setAttribute('aria-pressed', `${active}`);
		}
	};

	// Link dialog: the editor asks for it with an EditLink event and the page
	// sends the result back with updateLink().
	const linkDialog = byId<HTMLFormElement>('link-dialog');
	const linkText = byId<HTMLInputElement>('link-text');
	const linkUrl = byId<HTMLInputElement>('link-url');
	const showLinkDialog = () => {
		linkText.value = formatting.linkData.linkText ?? formatting.selectedText ?? '';
		linkUrl.value = formatting.linkData.linkURL ?? '';
		linkDialog.hidden = false;
		(linkText.value ? linkUrl : linkText).focus();
	};
	const hideLinkDialog = () => {
		linkDialog.hidden = true;
		control?.focus();
	};

	const onEvent = (event: EditorEvent) => {
		logEvent(event);
		switch (event.kind) {
		case EditorEventType.Change:
			text = event.value;
			updateCounts();
			scheduleSave();
			break;
		case EditorEventType.SelectionRangeChange: {
			const before = text.slice(0, event.head);
			const lineNumber = before.split('\n').length;
			const column = event.head - (before.lastIndexOf('\n') + 1) + 1;
			const selected = event.to - event.from;
			status.position.textContent = `Line ${lineNumber}, column ${column}${selected ? ` · ${selected} selected` : ''}`;
			break;
		}
		case EditorEventType.SelectionFormattingChange:
			formatting = event.formatting;
			updateToolbarState();
			break;
		case EditorEventType.UndoRedoDepthChange:
			byId<HTMLButtonElement>('undo').disabled = event.undoDepth === 0;
			byId<HTMLButtonElement>('redo').disabled = event.redoDepth === 0;
			break;
		case EditorEventType.EditLink:
			showLinkDialog();
			break;
		case EditorEventType.FollowLink:
			if (event.link.startsWith('#')) {
				void control?.execCommand(EditorCommandType.JumpToHash, event.link.substring(1));
			} else if (/^(https?|mailto):/i.test(event.link)) {
				// A link element rather than window.open(), which sandboxed
				// frames often block.
				const anchor = document.createElement('a');
				anchor.href = event.link;
				anchor.target = '_blank';
				anchor.rel = 'noopener noreferrer';
				anchor.click();
			}
			break;
		}
	};

	// Assigned once createEditor() returns; the editor can report events while
	// it is still being created.
	let control: ReturnType<typeof createEditor> | null = null;
	control = createEditor(byId('editor'), {
		settings: buildSettings(options),
		initialText: text,
		initialNoteId: 'demo-note',
		onLocalize: input => input,
		onEvent,
		onLogMessage: message => console.info('[editor]', message),
		// Pasted or dropped files would become attachments once wired to the
		// notes app. Here they are shown from a temporary in-memory URL.
		onPasteFile: async (file: File) => {
			const url = URL.createObjectURL(file);
			const label = file.name || 'pasted file';
			control?.insertText(file.type.startsWith('image/') ? `![${label}](${url})` : `[${label}](${url})`);
		},
		resolveImageSrc: async (src: string) => {
			// ":/<id>" links point to Joplin attachments, which don't exist here.
			if (src.startsWith(':/')) return '';
			return src;
		},
	});

	const editor = control;

	// Toolbar buttons run editor commands by name, like Joplin's toolbar does.
	for (const button of document.querySelectorAll<HTMLButtonElement>('[data-command]')) {
		button.addEventListener('mousedown', event => event.preventDefault()); // keep the editor's selection
		button.addEventListener('click', () => {
			void editor.execCommand(button.dataset.command);
			editor.focus();
		});
	}
	byId('undo').addEventListener('click', () => { editor.undo(); editor.focus(); });
	byId('redo').addEventListener('click', () => { editor.redo(); editor.focus(); });

	linkDialog.addEventListener('submit', event => {
		event.preventDefault();
		if (linkUrl.value.trim()) editor.updateLink(linkText.value, linkUrl.value.trim());
		hideLinkDialog();
	});
	byId('link-cancel').addEventListener('click', hideLinkDialog);
	linkDialog.addEventListener('keydown', event => {
		if (event.key === 'Escape') hideLinkDialog();
	});

	// Options are applied with updateSettings(), without recreating the editor.
	const applyOptions = (changes: Partial<DemoOptions>) => {
		options = { ...options, ...changes };
		storage.set(storageKeys.options, JSON.stringify(options));
		applyPageTheme(options.dark);
		editor.updateSettings(buildSettings(options));
	};

	const themeButton = byId<HTMLButtonElement>('toggle-theme');
	const syncThemeButton = () => {
		themeButton.textContent = options.dark ? 'Light theme' : 'Dark theme';
	};
	syncThemeButton();
	themeButton.addEventListener('click', () => {
		applyOptions({ dark: !options.dark });
		syncThemeButton();
	});

	const keymapSelect = byId<HTMLSelectElement>('keymap');
	keymapSelect.value = options.keymap;
	keymapSelect.addEventListener('change', () => {
		applyOptions({ keymap: keymapSelect.value as EditorKeymap });
		editor.focus();
	});

	const toggles: (keyof DemoOptions)[] = ['inlineRendering', 'imageRendering', 'highlightActiveLine', 'spellcheck', 'readOnly'];
	for (const key of toggles) {
		const box = byId<HTMLInputElement>(`opt-${key}`);
		box.checked = !!options[key];
		box.addEventListener('change', () => applyOptions({ [key]: box.checked }));
	}

	byId('reset').addEventListener('click', () => {
		storage.remove(storageKeys.text);
		text = sampleNote;
		editor.updateBody(sampleNote, { noteId: `demo-note-${Date.now()}` });
		editor.select(0, 0);
		editor.focus();
	});

	updateCounts();
	status.saved.textContent = storage.get(storageKeys.text) !== null ? 'Saved in this browser' : 'Sample note';
	status.position.textContent = 'Line 1, column 1';
	byId<HTMLButtonElement>('undo').disabled = true;
	byId<HTMLButtonElement>('redo').disabled = true;
	editor.focus();

	// Exposed for experimenting from the browser console, e.g.
	// joplinEditor.execCommand('textBold'), or
	// joplinEditor.updateSettings({ ...joplinEditorSettings(), readOnly: true }).
	const debugGlobals = window as unknown as { joplinEditor: typeof editor; joplinEditorSettings: ()=> EditorSettings };
	debugGlobals.joplinEditor = editor;
	debugGlobals.joplinEditorSettings = () => buildSettings(options);
};

main();
