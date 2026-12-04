// Written for notes-app. Keeps one binary snapshot of the demo's database in
// the browser's IndexedDB, so notes survive a reload. Browser storage can be
// missing or refused (private windows, sandboxed frames): every call then
// resolves without storing anything, and the app runs from memory.

const dbName = 'notes-app-joplin-demo';
const storeName = 'snapshots';

// One connection for the page. Once storage has failed, it isn't tried again.
let dbPromise: Promise<IDBDatabase> | null = null;
let unavailable = false;
const unavailableListeners = new Set<()=> void>();

const openDb = () => {
	dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
		const request = indexedDB.open(dbName, 1);
		request.onupgradeneeded = () => request.result.createObjectStore(storeName);
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error);
	});
	return dbPromise;
};

const markUnavailable = (error: unknown) => {
	if (unavailable) return;
	unavailable = true;
	console.warn('Browser storage is not available; the demo will not keep changes.', error);
	for (const listener of unavailableListeners) listener();
	unavailableListeners.clear();
};

// Calls `listener` once if browser storage turns out not to be available
// (straight away if that is already known).
export const onStorageUnavailable = (listener: ()=> void) => {
	if (unavailable) listener();
	else unavailableListeners.add(listener);
};

const withStore = async <T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore)=> IDBRequest<T>): Promise<T | null> => {
	if (unavailable) return null;
	try {
		const db = await openDb();
		return await new Promise<T>((resolve, reject) => {
			const request = fn(db.transaction(storeName, mode).objectStore(storeName));
			request.onsuccess = () => resolve(request.result);
			request.onerror = () => reject(request.error);
		});
	} catch (error) {
		markUnavailable(error);
		return null;
	}
};

export const loadSnapshot = async (key: string): Promise<Uint8Array | null> => {
	const value = await withStore<unknown>('readonly', store => store.get(key));
	return value instanceof Uint8Array ? value : null;
};

// Asks the browser to keep this site's storage even when the device is low
// on space (otherwise it may clear it). Browsers decide by themselves, for
// example Chrome on Android for sites added to the home screen or used often.
let persistRequested = false;
const requestPersistentStorage = () => {
	if (persistRequested) return;
	persistRequested = true;
	try {
		void navigator.storage?.persist?.().catch(() => {});
	} catch {
		// Not available here.
	}
};

export const saveSnapshot = async (key: string, bytes: Uint8Array) => {
	const saved = (await withStore('readwrite', store => store.put(bytes, key))) !== null;
	if (saved) requestPersistentStorage();
	return saved;
};

export const deleteSnapshot = async (key: string) => {
	await withStore('readwrite', store => store.delete(key));
};
