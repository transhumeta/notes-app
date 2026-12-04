// Written for notes-app. In a sandboxed frame without its own origin, merely
// reading window.localStorage or window.sessionStorage throws. Some libraries
// in the bundle read them while loading (the emoji picker keeps recent
// emojis there), so when they can't be used they are replaced with in-memory
// versions that last until the page is closed.
class MemoryStorage implements Storage {
	private items_ = new Map<string, string>();

	public get length() {
		return this.items_.size;
	}

	public clear() {
		this.items_.clear();
	}

	public getItem(key: string) {
		return this.items_.has(key) ? this.items_.get(key) : null;
	}

	public key(index: number) {
		return [...this.items_.keys()][index] ?? null;
	}

	public removeItem(key: string) {
		this.items_.delete(key);
	}

	public setItem(key: string, value: string) {
		this.items_.set(key, String(value));
	}
}

const isUsable = (name: 'localStorage' | 'sessionStorage') => {
	try {
		const storage = window[name];
		const probe = '__notes_app_probe__';
		storage.setItem(probe, probe);
		storage.removeItem(probe);
		return true;
	} catch {
		return false;
	}
};

export default function installStorageFallback() {
	for (const name of ['localStorage', 'sessionStorage'] as const) {
		if (isUsable(name)) continue;
		try {
			Object.defineProperty(window, name, { value: new MemoryStorage(), configurable: true });
		} catch (error) {
			console.warn(`Could not replace ${name}:`, error);
		}
	}
}
