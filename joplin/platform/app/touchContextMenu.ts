// Written for notes-app. Joplin opens its menus for notebooks, tags and notes
// on a right click. On Android, Chrome turns a long press into one; Safari on
// iPhone and iPad doesn't. This makes a long press (without moving) open the
// menu where the browser doesn't, and makes sure it only opens once where it
// does. Long presses in text keep the browser's own behaviour (selecting).
const longPressDelay = 550;
const moveTolerance = 10;

const isTextTarget = (element: Element | null) => {
	if (!element?.closest) return false;
	return !!element.closest('input, textarea, [contenteditable=""], [contenteditable="true"], .cm-editor');
};

export default function installTouchContextMenu(doc: Document = document) {
	let timer: number | null = null;
	let start: { x: number; y: number } | null = null;
	let menuOpenedThisTouch = false;
	let touchStartTime = 0;

	const cancel = () => {
		if (timer !== null) window.clearTimeout(timer);
		timer = null;
		start = null;
	};

	doc.addEventListener('touchstart', (event: TouchEvent) => {
		cancel();
		menuOpenedThisTouch = false;
		touchStartTime = Date.now();
		if (event.touches.length !== 1) return;
		const touch = event.touches[0];
		const target = event.target as Element;
		if (isTextTarget(target)) return;
		start = { x: touch.clientX, y: touch.clientY };
		timer = window.setTimeout(() => {
			timer = null;
			if (menuOpenedThisTouch || !start) return;
			menuOpenedThisTouch = true;
			target.dispatchEvent(new MouseEvent('contextmenu', {
				bubbles: true, cancelable: true, view: window,
				clientX: start.x, clientY: start.y, screenX: touch.screenX, screenY: touch.screenY, button: 2,
			}));
		}, longPressDelay);
	}, { passive: true, capture: true });

	doc.addEventListener('touchmove', (event: TouchEvent) => {
		if (!start) return;
		const touch = event.touches[0];
		if (Math.abs(touch.clientX - start.x) > moveTolerance || Math.abs(touch.clientY - start.y) > moveTolerance) cancel();
	}, { passive: true, capture: true });

	doc.addEventListener('touchend', cancel, { passive: true, capture: true });
	doc.addEventListener('touchcancel', cancel, { passive: true, capture: true });

	// A trusted contextmenu event is the browser's own. If one arrives during
	// a touch whose menu was already opened (by the timer above), it is
	// dropped; if it comes first, the timer is cancelled.
	doc.addEventListener('contextmenu', (event: MouseEvent) => {
		if (!event.isTrusted) return;
		if (menuOpenedThisTouch && Date.now() - touchStartTime < 2000) {
			event.preventDefault();
			event.stopImmediatePropagation();
			return;
		}
		if (start !== null) {
			menuOpenedThisTouch = true;
			cancel();
		}
	}, { capture: true });
}
