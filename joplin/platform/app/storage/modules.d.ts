// Type declarations for files the build inlines (see demo/app/build.mjs).
declare module '@sqlite.org/sqlite-wasm/sqlite-wasm/jswasm/sqlite3-bundler-friendly.mjs' {
	const sqlite3InitModule: (options?: Record<string, unknown>)=> Promise<unknown>;
	export default sqlite3InitModule;
}

declare module '*.wasm' {
	const bytes: Uint8Array;
	export default bytes;
}
