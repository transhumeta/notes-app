// Written for notes-app. The parts of Electron that Joplin's desktop UI uses,
// rebuilt for a web page:
// - clipboard: synchronous reads return what this page last copied (browsers
//   only allow asynchronous, permission-gated clipboard reads); writes also go
//   to the system clipboard.
// - Menu and MenuItem: context menus drawn as HTML at the pointer.
// - ipcRenderer, webUtils, shell: no-ops or browser equivalents.

type MenuItemClick = (menuItem: MenuItem, browserWindow?: unknown, event?: unknown)=> void;

export interface MenuItemConstructorOptions {
	id?: string;
	label?: string;
	type?: 'normal' | 'separator' | 'submenu' | 'checkbox' | 'radio';
	click?: MenuItemClick;
	enabled?: boolean;
	visible?: boolean;
	checked?: boolean;
	accelerator?: string;
	submenu?: MenuItemConstructorOptions[] | Menu;
	role?: string;
	toolTip?: string;
}

// --- Clipboard -------------------------------------------------------------

let clipboardText = '';
let clipboardHtml = '';

const writeSystemClipboard = (text: string, html = '') => {
	try {
		if (html && typeof ClipboardItem !== 'undefined') {
			void navigator.clipboard?.write([new ClipboardItem({
				'text/plain': new Blob([text], { type: 'text/plain' }),
				'text/html': new Blob([html], { type: 'text/html' }),
			})]).catch(() => navigator.clipboard?.writeText(text));
		} else {
			void navigator.clipboard?.writeText(text).catch(() => {});
		}
	} catch {
		// The page may not be allowed to write to the clipboard.
	}
};

export const clipboard = {
	readText: () => clipboardText,
	readHTML: () => clipboardHtml,
	readImage: () => nativeImage.createEmpty(),
	availableFormats: () => [
		...(clipboardText ? ['text/plain'] : []),
		...(clipboardHtml ? ['text/html'] : []),
	],
	writeText: (text: string) => {
		clipboardText = text;
		clipboardHtml = '';
		writeSystemClipboard(text);
	},
	writeHTML: (html: string) => {
		clipboardHtml = html;
		writeSystemClipboard(clipboardText, html);
	},
	write: (data: { text?: string; html?: string }) => {
		clipboardText = data.text ?? '';
		clipboardHtml = data.html ?? '';
		writeSystemClipboard(clipboardText, clipboardHtml);
	},
	writeImage: () => {
		throw new Error('Copying images is not available in the browser version.');
	},
	clear: () => {
		clipboardText = '';
		clipboardHtml = '';
	},
};

// Keep the synchronous copy in step with what the user copies in the page.
if (typeof document !== 'undefined') {
	document.addEventListener('copy', () => {
		const selection = document.getSelection()?.toString();
		if (selection) {
			clipboardText = selection;
			clipboardHtml = '';
		}
	});
}

export const nativeImage = {
	createEmpty: () => ({ isEmpty: () => true, toDataURL: () => '', toPNG: () => new Uint8Array(), getSize: () => ({ width: 0, height: 0 }) }),
	createFromPath: () => nativeImage.createEmpty(),
	createFromDataURL: (dataUrl: string) => ({ isEmpty: () => !dataUrl, toDataURL: () => dataUrl, toPNG: () => new Uint8Array(), getSize: () => ({ width: 0, height: 0 }) }),
};

// --- Context menus -----------------------------------------------------------

let lastPointer = { x: 0, y: 0 };
if (typeof window !== 'undefined') {
	const track = (event: MouseEvent) => {
		lastPointer = { x: event.clientX, y: event.clientY };
	};
	window.addEventListener('contextmenu', track, true);
	window.addEventListener('mousedown', track, true);
}

let openMenuRoot: HTMLElement | null = null;
const closeOpenMenu = () => {
	openMenuRoot?.remove();
	openMenuRoot = null;
};

const menuStyles = `
.nb-menu { position: fixed; z-index: 100000; min-width: 200px; max-width: 360px; padding: 4px;
	background: var(--joplin-background-color, #fff); color: var(--joplin-color, #222);
	border: 1px solid var(--joplin-divider-color, #ccc); border-radius: 6px;
	box-shadow: 0 6px 24px rgba(0,0,0,0.18); font: 13px/1.3 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
.nb-menu-item { display: flex; align-items: center; gap: 12px; width: 100%; padding: 6px 10px; border: 0; border-radius: 4px;
	background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.nb-menu-item:hover:not(:disabled), .nb-menu-item:focus-visible, .nb-menu-item[aria-expanded="true"] { background: var(--joplin-background-color-hover3, #e5ecfa); outline: none; }
.nb-menu-item:disabled { opacity: 0.45; cursor: default; }
.nb-menu-label { flex: 1; }
.nb-menu-check { width: 12px; }
.nb-menu-accel, .nb-menu-arrow { color: var(--joplin-color-faded, #777); font-size: 12px; }
.nb-menu-separator { height: 1px; margin: 4px 6px; background: var(--joplin-divider-color, #ddd); }
`;

const ensureStyles = () => {
	if (document.getElementById('nb-menu-styles')) return;
	const style = document.createElement('style');
	style.id = 'nb-menu-styles';
	style.textContent = menuStyles;
	document.head.appendChild(style);
};

const prettyAccelerator = (accelerator?: string) => {
	if (!accelerator) return '';
	const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
	return accelerator
		.replace(/CommandOrControl|CmdOrCtrl/g, isMac ? 'Cmd' : 'Ctrl')
		.replace(/\+/g, isMac ? '' : '+');
};

const renderMenu = (menu: Menu, x: number, y: number, parent: HTMLElement | null): HTMLElement => {
	const element = document.createElement('div');
	element.className = 'nb-menu';
	element.setAttribute('role', 'menu');

	// Unlike Electron, a submenu with nothing in it isn't shown: in the
	// browser version some of Joplin's submenus (such as Export) have no
	// items. Separators are not shown at the start, at the end or twice in a row.
	const hasVisibleItems = (m: Menu): boolean => m.items.some(i => i.visible !== false && i.type !== 'separator' && (!i.submenu || hasVisibleItems(i.submenu)));
	const visibleItems = menu.items
		.filter(item => item.visible !== false && (!item.submenu || hasVisibleItems(item.submenu)))
		.filter((item, index, items) => item.type !== 'separator' || (index > 0 && index < items.length - 1 && items[index - 1].type !== 'separator'));
	for (const item of visibleItems) {
		if (item.type === 'separator') {
			const separator = document.createElement('div');
			separator.className = 'nb-menu-separator';
			separator.setAttribute('role', 'separator');
			element.appendChild(separator);
			continue;
		}

		const button = document.createElement('button');
		button.type = 'button';
		button.className = 'nb-menu-item';
		button.setAttribute('role', item.type === 'checkbox' || item.type === 'radio' ? 'menuitemcheckbox' : 'menuitem');
		button.disabled = item.enabled === false;

		const check = document.createElement('span');
		check.className = 'nb-menu-check';
		check.textContent = item.checked ? '✓' : '';
		if (item.type === 'checkbox' || item.type === 'radio') button.setAttribute('aria-checked', `${!!item.checked}`);

		const label = document.createElement('span');
		label.className = 'nb-menu-label';
		label.textContent = (item.label ?? '').replace(/&(?!&)/g, '');

		button.append(check, label);

		if (item.submenu) {
			const arrow = document.createElement('span');
			arrow.className = 'nb-menu-arrow';
			arrow.textContent = '›';
			button.appendChild(arrow);
			button.setAttribute('aria-haspopup', 'menu');
			let child: HTMLElement | null = null;
			const openChild = () => {
				for (const other of element.querySelectorAll('[aria-expanded="true"]')) other.setAttribute('aria-expanded', 'false');
				element.querySelectorAll(':scope > .nb-submenu-host').forEach(e => e.remove());
				const rect = button.getBoundingClientRect();
				child = renderMenu(item.submenu, rect.right - 2, rect.top - 5, element);
				child.classList.add('nb-submenu-host');
				button.setAttribute('aria-expanded', 'true');
			};
			button.addEventListener('mouseenter', openChild);
			button.addEventListener('click', openChild);
		} else {
			const accel = prettyAccelerator(item.accelerator);
			if (accel) {
				const accelElement = document.createElement('span');
				accelElement.className = 'nb-menu-accel';
				accelElement.textContent = accel;
				button.appendChild(accelElement);
			}
			button.addEventListener('mouseenter', () => {
				element.querySelectorAll(':scope > .nb-submenu-host').forEach(e => e.remove());
			});
			button.addEventListener('click', () => {
				closeOpenMenu();
				if (item.type === 'checkbox') item.checked = !item.checked;
				item.click?.(item, undefined, {});
			});
		}
		element.appendChild(button);
	}

	(parent ?? document.body).appendChild(element);

	// Keep the menu inside the window.
	const rect = element.getBoundingClientRect();
	const left = Math.max(4, Math.min(x, window.innerWidth - rect.width - 4));
	const top = Math.max(4, Math.min(y, window.innerHeight - rect.height - 4));
	element.style.left = `${left}px`;
	element.style.top = `${top}px`;
	return element;
};

export class MenuItem {
	public id?: string;
	public label?: string;
	public type: MenuItemConstructorOptions['type'];
	public click?: MenuItemClick;
	public enabled: boolean;
	public visible: boolean;
	public checked: boolean;
	public accelerator?: string;
	public submenu?: Menu;
	public role?: string;
	public toolTip?: string;

	public constructor(options: MenuItemConstructorOptions) {
		this.id = options.id;
		this.label = options.label;
		this.type = options.type ?? (options.submenu ? 'submenu' : 'normal');
		this.click = options.click;
		this.enabled = options.enabled !== false;
		this.visible = options.visible !== false;
		this.checked = !!options.checked;
		this.accelerator = options.accelerator;
		this.role = options.role;
		this.toolTip = options.toolTip;
		if (options.submenu) {
			this.submenu = options.submenu instanceof Menu ? options.submenu : Menu.buildFromTemplate(options.submenu);
		}
	}
}

export class Menu {
	public items: MenuItem[] = [];

	public static buildFromTemplate(template: (MenuItemConstructorOptions | MenuItem)[]) {
		const menu = new Menu();
		for (const entry of template) menu.append(entry instanceof MenuItem ? entry : new MenuItem(entry));
		return menu;
	}

	public static setApplicationMenu() {}
	public static getApplicationMenu(): Menu | null { return null; }

	public append(item: MenuItem) {
		this.items.push(item);
	}

	public insert(position: number, item: MenuItem) {
		this.items.splice(position, 0, item);
	}

	public getMenuItemById(id: string): MenuItem | null {
		for (const item of this.items) {
			if (item.id === id) return item;
			const found = item.submenu?.getMenuItemById(id);
			if (found) return found;
		}
		return null;
	}

	public popup(options: { x?: number; y?: number; callback?: ()=> void } = {}) {
		closeOpenMenu();
		ensureStyles();
		const x = options.x ?? lastPointer.x;
		const y = options.y ?? lastPointer.y;
		const root = document.createElement('div');
		openMenuRoot = root;
		document.body.appendChild(root);
		const element = renderMenu(this, x, y, root);
		(element.querySelector('.nb-menu-item:not(:disabled)') as HTMLElement | null)?.focus({ preventScroll: true });

		const dismiss = (event: Event) => {
			if (event instanceof KeyboardEvent && event.key !== 'Escape') return;
			if (event.type === 'mousedown' && root.contains(event.target as Node)) return;
			closeOpenMenu();
			cleanup();
			options.callback?.();
		};
		const cleanup = () => {
			window.removeEventListener('mousedown', dismiss, true);
			window.removeEventListener('keydown', dismiss, true);
			window.removeEventListener('blur', dismiss);
		};
		setTimeout(() => {
			window.addEventListener('mousedown', dismiss, true);
			window.addEventListener('keydown', dismiss, true);
			window.addEventListener('blur', dismiss);
		}, 0);
	}

	public closePopup() {
		closeOpenMenu();
	}
}

// --- IPC, files, shell ---------------------------------------------------------

type IpcListener = (event: unknown, ...args: unknown[])=> void;
const ipcListeners = new Map<string, Set<IpcListener>>();

// There is no main process: messages go nowhere and nothing arrives, except
// "appClose", which the page sends itself when it is being closed.
export const ipcRenderer = {
	on: (channel: string, listener: IpcListener) => {
		if (!ipcListeners.has(channel)) ipcListeners.set(channel, new Set());
		ipcListeners.get(channel).add(listener);
		return ipcRenderer;
	},
	once: (channel: string, listener: IpcListener) => ipcRenderer.on(channel, listener),
	removeListener: (channel: string, listener: IpcListener) => {
		ipcListeners.get(channel)?.delete(listener);
		return ipcRenderer;
	},
	removeAllListeners: (channel: string) => {
		ipcListeners.delete(channel);
		return ipcRenderer;
	},
	off: (channel: string, listener: IpcListener) => ipcRenderer.removeListener(channel, listener),
	send: (_channel: string, ..._args: unknown[]) => {},
	invoke: async (_channel: string, ..._args: unknown[]) => null as unknown,
	sendSync: (_channel: string, ..._args: unknown[]) => null as unknown,
	emit: (channel: string, ...args: unknown[]) => {
		for (const listener of ipcListeners.get(channel) ?? []) listener({}, ...args);
	},
};

export const webUtils = {
	// Files dropped into a browser page have no path on disk.
	getPathForFile: (_file: File) => '',
};

// From @electron/remote. Only the paths Joplin's copied commands ask for.
export const app = {
	getPath: (name: string) => (name === 'exe' ? 'joplin' : `/${name}`),
	getAppPath: () => '/app',
	getVersion: () => '3.8.5',
	getLocale: () => navigator.language,
};

export const shell = {
	openExternal: async (url: string) => {
		const anchor = document.createElement('a');
		anchor.href = url;
		anchor.target = '_blank';
		anchor.rel = 'noopener noreferrer';
		anchor.click();
	},
	openPath: async () => 'Opening files is not available in the browser version.',
	showItemInFolder: () => {},
};

export const webFrame = {
	setZoomFactor: () => {},
	getZoomFactor: () => 1,
};

const electron = { clipboard, nativeImage, Menu, MenuItem, ipcRenderer, webUtils, shell, webFrame };
export default electron;
