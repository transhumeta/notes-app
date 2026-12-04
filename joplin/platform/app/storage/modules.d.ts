// Type declarations for files the build inlines (see demo/app/build.mjs).
declare module '@sqlite.org/sqlite-wasm/sqlite-wasm/jswasm/sqlite3-bundler-friendly.mjs' {
	const sqlite3InitModule: (options?: Record<string, unknown>)=> Promise<unknown>;
	export default sqlite3InitModule;
}

// The single-file build inlines the WebAssembly binary (bytes); the GitHub
// Pages build ships it as a file next to the page (its URL).
declare module '*.wasm' {
	const wasm: Uint8Array | string;
	export default wasm;
}
