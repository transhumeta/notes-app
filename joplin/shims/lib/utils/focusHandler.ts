// Shim for @joplin/lib/utils/focusHandler, written for notes-app. Same
// behaviour as Joplin's: focus or blur an element and log where the request
// came from, which helps when tracking down focus bugs.
import Logger from '@joplin/utils/Logger';

const logger = Logger.create('focusHandler');

interface FocusOptions {
	preventScroll: boolean;
}

type MaybeFocusable = {
	focus?: (...args: unknown[])=> void;
	blur?: (...args: unknown[])=> void;
};

const toggleFocus = (source: string, element: unknown, action: 'focus' | 'blur', options: FocusOptions | null) => {
	if (!element) {
		logger.warn(`Tried action "${action}" on an undefined element: ${source}`);
		return;
	}

	const focusable = element as MaybeFocusable;
	const fn = focusable[action];
	if (typeof fn !== 'function') {
		logger.warn(`Element does not have a "${action}" method: ${source}`);
		return;
	}

	logger.debug(`Action "${action}" from "${source}"`);
	if (options) {
		fn.call(focusable, options);
	} else {
		fn.call(focusable);
	}
};

export const focus = (source: string, element: unknown, options: FocusOptions | null = null) => {
	toggleFocus(source, element, 'focus', options);
};

export const blur = (source: string, element: unknown) => {
	toggleFocus(source, element, 'blur', null);
};
