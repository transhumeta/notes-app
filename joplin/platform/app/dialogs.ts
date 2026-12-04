// Written for notes-app. In-page replacements for Electron's native dialogs:
// - showMessageBox(): a modal with buttons, resolving to the index of the
//   button pressed (Joplin's shim.showMessageBox contract).
// - showNotice(): a short message in the corner that disappears by itself.
// They use Joplin's --joplin-* theme variables, so they follow the theme.

export interface MessageBoxOptions {
	title?: string;
	buttons?: string[];
	type?: 'question' | 'error' | 'info' | string;
	defaultId?: number;
	cancelId?: number;
}

const styles = `
.nb-modal-backdrop { position: fixed; inset: 0; z-index: 100001; display: flex; align-items: center; justify-content: center;
	background: rgba(0,0,0,0.35); }
.nb-modal { width: min(460px, calc(100vw - 32px)); max-height: calc(100vh - 64px); overflow: auto; padding: 20px 22px 16px;
	background: var(--joplin-background-color, #fff); color: var(--joplin-color, #222); border-radius: 8px;
	box-shadow: 0 12px 40px rgba(0,0,0,0.25); font: 14px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
.nb-modal h2 { margin: 0 0 8px; font-size: 16px; font-weight: 600; }
.nb-modal p { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.nb-modal-buttons { display: flex; justify-content: flex-end; gap: 8px; margin-top: 18px; flex-wrap: wrap; }
.nb-modal-buttons button { min-height: 34px; padding: 6px 14px; border-radius: 5px; font: inherit; cursor: pointer;
	border: 1px solid var(--joplin-divider-color, #ccc); background: var(--joplin-background-color, #fff); color: inherit; }
.nb-modal-buttons button.primary { background: var(--joplin-color4, #2d5be5); border-color: var(--joplin-color4, #2d5be5); color: #fff; }
.nb-modal-buttons button:focus-visible { outline: 2px solid var(--joplin-color4, #2d5be5); outline-offset: 2px; }
.nb-notices { position: fixed; right: 16px; bottom: 16px; z-index: 100002; display: flex; flex-direction: column; gap: 8px;
	max-width: min(420px, calc(100vw - 32px)); }
.nb-notice { padding: 10px 14px; border-radius: 6px; font: 13px/1.4 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
	background: var(--joplin-background-color3, #f4f5f6); color: var(--joplin-color, #222);
	border: 1px solid var(--joplin-divider-color, #ddd); box-shadow: 0 4px 16px rgba(0,0,0,0.15); }
.nb-notice.error { border-color: var(--joplin-color-error, #d00); }
`;

const ensureStyles = () => {
	if (document.getElementById('nb-dialog-styles')) return;
	const style = document.createElement('style');
	style.id = 'nb-dialog-styles';
	style.textContent = styles;
	document.head.appendChild(style);
};

const defaultTitle = (type?: string) => {
	if (type === 'error') return 'Error';
	if (type === 'question') return 'Please confirm';
	return '';
};

export const showMessageBox = (message: string, options: MessageBoxOptions = {}): Promise<number> => {
	ensureStyles();
	const buttons = options.buttons?.length
		? options.buttons
		: (options.type === 'question' ? ['OK', 'Cancel'] : ['OK']);
	const cancelId = options.cancelId ?? (buttons.length > 1 ? buttons.length - 1 : 0);
	const defaultId = options.defaultId ?? 0;

	return new Promise(resolve => {
		const previousFocus = document.activeElement as HTMLElement | null;
		const backdrop = document.createElement('div');
		backdrop.className = 'nb-modal-backdrop';
		const modal = document.createElement('div');
		modal.className = 'nb-modal';
		modal.setAttribute('role', options.type === 'error' ? 'alertdialog' : 'dialog');
		modal.setAttribute('aria-modal', 'true');

		const title = options.title ?? defaultTitle(options.type);
		if (title) {
			const heading = document.createElement('h2');
			heading.textContent = title;
			modal.appendChild(heading);
		}
		const text = document.createElement('p');
		text.textContent = message;
		modal.appendChild(text);

		const row = document.createElement('div');
		row.className = 'nb-modal-buttons';
		const finish = (index: number) => {
			backdrop.remove();
			document.removeEventListener('keydown', onKey, true);
			previousFocus?.focus?.();
			resolve(index);
		};
		const buttonElements = buttons.map((label, index) => {
			const button = document.createElement('button');
			button.type = 'button';
			button.textContent = label;
			if (index === defaultId) button.className = 'primary';
			button.addEventListener('click', () => finish(index));
			return button;
		});
		// Show the default button last, where the eye expects the main action.
		const ordered = buttonElements.filter((_b, i) => i !== defaultId).concat(buttonElements[defaultId] ?? []);
		row.append(...ordered);
		modal.appendChild(row);

		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				event.preventDefault();
				event.stopPropagation();
				finish(cancelId);
			}
		};
		document.addEventListener('keydown', onKey, true);

		backdrop.appendChild(modal);
		document.body.appendChild(backdrop);
		(buttonElements[defaultId] ?? buttonElements[0])?.focus();
	});
};

export const showNotice = (message: string, type: 'info' | 'error' = 'info') => {
	ensureStyles();
	let container = document.querySelector<HTMLElement>('.nb-notices');
	if (!container) {
		container = document.createElement('div');
		container.className = 'nb-notices';
		container.setAttribute('role', 'status');
		container.setAttribute('aria-live', 'polite');
		document.body.appendChild(container);
	}
	const notice = document.createElement('div');
	notice.className = `nb-notice ${type}`;
	notice.textContent = message;
	container.appendChild(notice);
	setTimeout(() => notice.remove(), type === 'error' ? 8000 : 4000);
};

// Electron's confirm dialogs are synchronous and some of Joplin's code relies
// on that, so this uses the browser's own confirm(). Some sandboxed previews
// block it; it then returns false at once, and a notice explains why nothing
// happened.
export const confirmSync = (message: string): boolean => {
	const started = Date.now();
	let result = false;
	try {
		result = window.confirm(message);
	} catch {
		result = false;
	}
	if (!result && Date.now() - started < 30) {
		showNotice('This page is not allowed to show confirmation dialogs here, so the action was cancelled. Open the demo in its own tab to use it.', 'error');
	}
	return result;
};
