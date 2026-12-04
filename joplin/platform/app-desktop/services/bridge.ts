// Written for notes-app. Joplin's desktop UI reaches Electron through
// bridge(). This is the browser version of the parts the sidebar, note list
// and note editor use: dialogs become in-page dialogs and notices, context
// menus are drawn as HTML, links open in a new tab, and there is one window
// (the page). Anything else throws a clear error instead of failing silently.
import type { Bridge } from '../../../stubs/app-desktop/bridge';
import { Menu, MenuItem, MenuItemConstructorOptions, nativeImage, shell } from '../../node/electron';
import { confirmSync, showMessageBox as showModal, showNotice } from '../../app/dialogs';
import { _ } from '@joplin/lib/locale';

interface MessageDialogOptions {
	buttons?: string[];
	title?: string;
	type?: string;
	defaultId?: number;
	cancelId?: number;
}

// Joplin's vendor/ folder (third-party scripts loaded at runtime). The
// browser build bundles the few it needs instead, so nothing is loaded from it.
const vendorDir_ = 'vendor';

// Electron's 'context-menu' event on webContents, made from the page's
// contextmenu event. Joplin's editor listens for it to show its own menu
// (cut, copy, paste, spelling) and claims the event with preventDefault().
type ContextMenuListener = (event: { preventDefault: ()=> void }, params: Record<string, unknown>)=> void;
const contextMenuListeners: ContextMenuListener[] = [];
let contextMenuInstalled = false;

const isEditableElement = (element: Element | null) => {
	if (!element) return false;
	if ((element as HTMLElement).isContentEditable) return true;
	if (element instanceof HTMLTextAreaElement) return !element.readOnly && !element.disabled;
	if (element instanceof HTMLInputElement) return !element.readOnly && !element.disabled && !['checkbox', 'radio', 'button', 'submit'].includes(element.type);
	return false;
};

// Whether a contextmenu event comes from a long press rather than a mouse.
let lastTouchTime = 0;
const isFromTouch = (event: MouseEvent) => {
	if ((event as PointerEvent).pointerType === 'touch') return true;
	return Date.now() - lastTouchTime < 1500;
};

const installContextMenuEvent = () => {
	document.addEventListener('touchstart', () => { lastTouchTime = Date.now(); }, { capture: true, passive: true });
	if (contextMenuInstalled) return;
	contextMenuInstalled = true;
	document.addEventListener('contextmenu', domEvent => {
		const target = domEvent.target as Element;
		// A long press on a phone, in text being edited, keeps the phone's own
		// menu (select, copy, paste), which works better with a finger.
		if (isFromTouch(domEvent) && isEditableElement(target)) return;
		let claimed = false;
		const event = { preventDefault: () => { claimed = true; } };
		const params = {
			x: domEvent.clientX,
			y: domEvent.clientY,
			isEditable: isEditableElement(target),
			selectionText: document.getSelection()?.toString() ?? '',
			misspelledWord: '',
			dictionarySuggestions: [] as string[],
			linkURL: target?.closest?.('a')?.getAttribute('href') ?? '',
			mediaType: target instanceof HTMLImageElement ? 'image' : 'none',
			srcURL: target instanceof HTMLImageElement ? target.src : '',
			inputFieldType: 'plainText',
		};
		for (const listener of [...contextMenuListeners]) listener(event, params);
		if (claimed) domEvent.preventDefault();
	});
};

const addContextMenuListener = (atStart: boolean) => (eventName: string, listener: ContextMenuListener) => {
	if (eventName !== 'context-menu') return;
	installContextMenuEvent();
	if (atStart) contextMenuListeners.unshift(listener); else contextMenuListeners.push(listener);
};

const removeContextMenuListener = (eventName: string, listener: ContextMenuListener) => {
	if (eventName !== 'context-menu') return;
	const index = contextMenuListeners.indexOf(listener);
	if (index >= 0) contextMenuListeners.splice(index, 1);
};

const pageWindow = {
	id: 'default',
	isDestroyed: () => false,
	isFocused: () => document.hasFocus(),
	focus: () => window.focus(),
	isVisible: () => document.visibilityState === 'visible',
	webContents: {
		paste: () => document.execCommand('paste'),
		undo: () => document.execCommand('undo'),
		redo: () => document.execCommand('redo'),
		copy: () => document.execCommand('copy'),
		cut: () => document.execCommand('cut'),
		selectAll: () => document.execCommand('selectAll'),
		openDevTools: () => {},
		closeDevTools: () => {},
		isDevToolsOpened: () => false,
		print: () => window.print(),
		on: addContextMenuListener(false),
		addListener: addContextMenuListener(false),
		prependListener: addContextMenuListener(true),
		off: removeContextMenuListener,
		removeListener: removeContextMenuListener,
	},
};

const browserBridge = {
	appId: () => 'net.cozic.joplin-desktop',
	appName: () => 'Joplin',
	rootProfileDir: () => '/profile',
	electronIsDev: () => false,
	buildDir: () => '',
	vendorDir: () => vendorDir_,
	env: () => 'prod',
	processArgv: (): string[] => [],
	getLocale: () => navigator.language.replace('-', '_'),

	electronApp: () => ({
		initialCallbackUrl: (): string | null => null,
		getContentProtocolHandler: () => ({
			allowReadAccessToFile: (_path: string) => ({ remove: () => {} }),
			getMediaAccessKey: () => '',
		}),
		getPluginProtocolHandler: () => ({
			registerContentScript: () => ({ remove: () => {} }),
		}),
		windowById: () => pageWindow,
		activeWindow: () => pageWindow,
	}),

	mainWindow: () => pageWindow,
	activeWindow: () => pageWindow,
	windowById: (_id: string) => pageWindow,
	switchToMainWindow: () => {},
	switchToWindow: (_windowId: string) => {},
	showItemInFolder: (_fullPath: string) => {
		showNotice('Showing files in a folder is not available in the browser version.');
	},

	// The browser has no file paths to choose from: dialogs report "cancelled".
	showSaveDialog: async (_options: unknown): Promise<string | undefined> => {
		showNotice('Saving to a file is not available in the browser version.');
		return undefined;
	},
	showOpenDialog: async (_options: unknown = null): Promise<string[]> => {
		showNotice('Choosing files from disk is not available in the browser version yet.');
		return [];
	},

	showErrorMessageBox: (message: string, _options: MessageDialogOptions = null) => {
		showNotice(message, 'error');
		return 0;
	},
	// Asynchronous here, unlike Electron's: the Joplin code that calls it was
	// changed to wait for the answer (see the notices in those files).
	showConfirmMessageBox: async (message: string, options: MessageDialogOptions = null) => {
		const buttons = options?.buttons ?? [_('OK'), _('Cancel')];
		const answer = await showModal(message, { buttons, defaultId: options?.defaultId ?? 0, cancelId: options?.cancelId ?? buttons.length - 1, type: 'question' });
		return answer === 0;
	},
	showMessageBox: (message: string, _options: MessageDialogOptions = {}) => (confirmSync(message) ? 0 : 1),
	showInfoMessageBox: (message: string, _options: MessageDialogOptions = {}) => {
		showNotice(message);
		return true;
	},
	// Joplin's async message box (used by shim.showMessageBox).
	showMessageBoxAsync: showModal,

	get Menu() { return Menu; },
	get MenuItem() { return MenuItem; },
	menuPopupFromTemplate: (template: (MenuItemConstructorOptions | MenuItem)[]) => {
		Menu.buildFromTemplate(template).popup({});
	},

	openExternal: async (url: string) => shell.openExternal(url),
	openItem: async (_fullPath: string) => {
		showNotice('Opening files is not available in the browser version.');
	},
	shouldUseDarkColors: () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
	addEventListener: (_name: string, _fn: ()=> void) => {},
	restart: async () => {
		window.location.reload();
	},
	createImageFromPath: (_path: string) => nativeImage.createEmpty(),
	setZoomFactor: (_zoom: number) => {},
	setLocale: (_locale: string) => {},
	setupContextMenu: () => {},
	captureException: async (error: unknown) => {
		console.error(error);
	},
};

// Anything the browser version doesn't provide fails loudly, naming the method.
const bridgeProxy = new Proxy(browserBridge, {
	get(target, property, receiver) {
		if (property in target || typeof property === 'symbol') return Reflect.get(target, property, receiver);
		return () => {
			throw new Error(`bridge().${String(property)} is not available in the browser version.`);
		};
	},
}) as unknown as Bridge;

export default function bridge(): Bridge {
	return bridgeProxy;
}
