// Written for notes-app. A Joplin database driver for web pages: SQLite
// compiled to WebAssembly (the same SQLite build Joplin's web app uses),
// running in memory on the page's own thread. After each change, a snapshot
// of the database is saved to IndexedDB (see snapshotStore.ts), and it is
// restored when the page opens again.
//
// Joplin's web app keeps its database in the browser's private file system
// (OPFS) through a worker, which needs cross-origin isolation headers. An
// in-memory database with snapshots works on any static host and from a
// single HTML file.
import type DatabaseDriver from '@joplin/lib/database-driver';
import type { DatabaseOpenOptions, SqlSelectParams } from '@joplin/lib/database-driver';
// The "bundler friendly" build of sqlite-wasm, with its WebAssembly binary
// inlined by the build (see demo/app/build.mjs).
import sqlite3InitModule from '@sqlite.org/sqlite-wasm/sqlite-wasm/jswasm/sqlite3-bundler-friendly.mjs';
import wasmBinary from '@sqlite.org/sqlite-wasm/sqlite-wasm/jswasm/sqlite3.wasm';
import { deleteSnapshot, loadSnapshot, saveSnapshot } from './snapshotStore';

interface Oo1Database {
	pointer: number;
	exec(options: { sql: string; bind?: unknown[] | null; rowMode?: 'object'; returnValue?: 'resultRows' }): unknown;
	selectObject(sql: string, bind?: unknown[] | null): Record<string, unknown> | undefined;
	selectObjects(sql: string, bind?: unknown[] | null): Record<string, unknown>[];
	changes(): number;
	close(): void;
}

interface Sqlite3 {
	oo1: { DB: new (filename: string, flags?: string)=> Oo1Database };
	capi: {
		sqlite3_js_db_export(pointer: number): Uint8Array;
		sqlite3_deserialize(pointer: number, schema: string, data: number, size: number, bufferSize: number, flags: number): number;
		sqlite3_last_insert_rowid(pointer: number): number | bigint;
		SQLITE_DESERIALIZE_FREEONCLOSE: number;
		SQLITE_DESERIALIZE_RESIZEABLE: number;
	};
	wasm: { allocFromTypedArray(bytes: Uint8Array): number };
}

type SqliteError = Error & { code?: string; resultCode?: number };

// Anything but a SELECT may change the database, so it schedules a save.
const isWrite = (sql: string) => !/^\s*SELECT\b/i.test(sql);

export default class DatabaseDriverBrowser implements DatabaseDriver {
	private sqlite3_: Sqlite3 | null = null;
	private db_: Oo1Database | null = null;
	private snapshotKey_ = '';
	private saveTimer_: ReturnType<typeof setTimeout> | null = null;
	private persistent_ = true;

	// Set to false to keep everything in memory (nothing saved between visits).
	public constructor(options: { persist?: boolean } = {}) {
		this.persistent_ = options.persist !== false;
	}

	public async open(options: DatabaseOpenOptions) {
		// sqlite-wasm reads its logging functions from this global when it
		// starts. Two of its warnings are expected here and left out: OPFS
		// storage needs COOP/COEP headers (the snapshot store is used
		// instead), and failed statements are also thrown as errors, which
		// Joplin handles (for example, its optional spellfix table).
		(globalThis as unknown as { sqlite3ApiConfig: object }).sqlite3ApiConfig = {
			warn: (...args: unknown[]) => {
				const first = String(args[0] ?? '');
				if (first.includes('OPFS') || first.startsWith('sqlite3_step() rc=')) return;
				console.warn(...args);
			},
		};

		// Bytes when the build inlined the binary, otherwise its URL.
		const wasm = typeof wasmBinary === 'string'
			// (notesAppAssetBase: where the GitHub Pages page loaded the app from.)
			? { locateFile: () => new URL(`${(globalThis as { notesAppAssetBase?: string }).notesAppAssetBase ?? process.env.NOTES_APP_ASSET_BASE ?? ''}${(wasmBinary as string).replace(/^\.\//, '')}`, document.baseURI).href }
			: { wasmBinary, locateFile: (path: string) => path };
		this.sqlite3_ = await sqlite3InitModule({
			...wasm,
			print: () => {},
			printErr: (message: string) => console.warn('[sqlite]', message),
		}) as Sqlite3;
		this.db_ = new this.sqlite3_.oo1.DB(':memory:', 'c');
		this.snapshotKey_ = `db:${options.name}`;

		if (this.persistent_) {
			const snapshot = await loadSnapshot(this.snapshotKey_);
			if (snapshot) this.restore_(snapshot);
			window.addEventListener('pagehide', () => void this.flush());
			document.addEventListener('visibilitychange', () => {
				if (document.visibilityState === 'hidden') void this.flush();
			});
		}
	}

	public async close() {
		await this.flush();
		this.db_?.close();
		this.db_ = null;
	}

	public async deleteDatabase(options: { name: string }) {
		await deleteSnapshot(`db:${options.name}`);
	}

	public sqliteErrorToJsError(error: SqliteError, sql: string = null, params: SqlSelectParams = null) {
		const message = [error.toString()];
		if (sql) message.push(sql);
		if (params) message.push(JSON.stringify(params));
		const output: SqliteError = new Error(message.join(': '));
		if (error.code) output.code = error.code;
		return output;
	}

	public async selectOne(sql: string, params: SqlSelectParams = null) {
		return this.db().selectObject(sql, params ?? undefined) ?? null;
	}

	public async selectAll(sql: string, params: SqlSelectParams = null) {
		return this.db().selectObjects(sql, params ?? undefined);
	}

	public async exec(sql: string, params: SqlSelectParams = null) {
		const rows = this.db().exec({ sql, bind: params ?? undefined, rowMode: 'object', returnValue: 'resultRows' });
		if (isWrite(sql)) this.scheduleSave_();
		return rows;
	}

	public lastInsertId() {
		return Number(this.sqlite3_.capi.sqlite3_last_insert_rowid(this.db().pointer));
	}

	public loadExtension(path: string): never {
		throw new Error(`SQLite extensions are not available in the browser (${path})`);
	}

	// Saves the database now if a save is waiting.
	public async flush() {
		if (!this.saveTimer_) return;
		clearTimeout(this.saveTimer_);
		this.saveTimer_ = null;
		await this.save_();
	}

	private db() {
		if (!this.db_) throw new Error('The database is not open');
		return this.db_;
	}

	private scheduleSave_() {
		if (!this.persistent_) return;
		if (this.saveTimer_) clearTimeout(this.saveTimer_);
		this.saveTimer_ = setTimeout(() => {
			this.saveTimer_ = null;
			void this.save_();
		}, 500);
	}

	private async save_() {
		if (!this.db_) return;
		const bytes = this.sqlite3_.capi.sqlite3_js_db_export(this.db_.pointer);
		await saveSnapshot(this.snapshotKey_, bytes);
	}

	private restore_(bytes: Uint8Array) {
		const { capi, wasm } = this.sqlite3_;
		const pointer = wasm.allocFromTypedArray(bytes);
		const rc = capi.sqlite3_deserialize(
			this.db().pointer, 'main', pointer, bytes.length, bytes.length,
			capi.SQLITE_DESERIALIZE_FREEONCLOSE | capi.SQLITE_DESERIALIZE_RESIZEABLE,
		);
		if (rc !== 0) {
			console.warn(`Could not restore the saved database (SQLite code ${rc}); starting with a new one.`);
		}
	}
}
