// Builds the app, written for notes-app:
//   src/app.js and app.css, used by src/index.html
//   src/dist/joplin-app.html, the same page in one file (--single)
//   index.html, assets/ and sw.js at the top of the repository: the version
//   GitHub Pages serves at https://transhumeta.github.io/notes-app/,
//   starting with only the Welcome notebook (--pages). (--site-dir=<folder>
//   writes them somewhere else, for tests.) Unlike
//   the single file, it is split up so that it opens quickly on slow
//   connections: a small page shows at once, code that isn't needed to start
//   loads later, and a service worker keeps a copy for later visits.
// Usage: node src/build.mjs [--dev] [--single] [--pages] [--watch]
//
// Module lookup mirrors tsconfig.json: real Joplin code in packages/ first,
// then the browser versions in platform/ for modules that weren't copied.
// Node.js and Electron modules are mapped to browser packages or to
// platform/ replacements.
import * as esbuild from 'esbuild';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const packagesDir = path.join(root, 'packages');
const platformDir = path.join(root, 'platform');
const require = createRequire(import.meta.url);

const extensions = ['.ts', '.tsx', '.js', '.jsx', '.json'];
const resolveFile = base => {
	const noJs = base.replace(/\.js$/, '');
	const candidates = [
		base,
		...extensions.map(e => base + e),
		...['.ts', '.tsx'].map(e => noJs + e),
		...extensions.map(e => path.join(base, `index${e}`)),
	];
	return candidates.find(c => existsSync(c) && statSync(c).isFile()) ?? null;
};

// Node.js built-ins and Electron, as the browser sees them.
const platformModule = name => path.join(platformDir, 'node', name);
// The sqlite-wasm package only exports its default build; the bundler build
// (which takes the WebAssembly binary as bytes) is reached by file path.
const sqliteDir = path.join(path.dirname(require.resolve('@sqlite.org/sqlite-wasm/package.json')), 'sqlite-wasm/jswasm');

const moduleMap = {
	'@sqlite.org/sqlite-wasm/sqlite-wasm/jswasm/sqlite3-bundler-friendly.mjs': path.join(sqliteDir, 'sqlite3-bundler-friendly.mjs'),
	'@sqlite.org/sqlite-wasm/sqlite-wasm/jswasm/sqlite3.wasm': path.join(sqliteDir, 'sqlite3.wasm'),
	'electron': platformModule('electron.ts'),
	'@electron/remote': platformModule('electron.ts'),
	'electron-updater': platformModule('empty.ts'),
	'fs': platformModule('fs.ts'),
	'fs-extra': platformModule('fs.ts'),
	'child_process': platformModule('empty.ts'),
	'chokidar': platformModule('empty.ts'),
	'execa': platformModule('empty.ts'),
	'crypto': platformModule('crypto.ts'),
	'os': platformModule('os.ts'),
	'node:util': platformModule('util.ts'),
	'util': platformModule('util.ts'),
	'@mixmark-io/domino': platformModule('empty.ts'),
	'path': require.resolve('path-browserify'),
	'events': require.resolve('events/'),
	'buffer': require.resolve('buffer/'),
	'url': require.resolve('url/'),
	'stream': require.resolve('stream-browserify'),
	'string_decoder': require.resolve('string_decoder/'),
	'process': require.resolve('process/browser'),
	// Mustache's ES module build only has a default export; Joplin uses the named one.
	'mustache': require.resolve('mustache/mustache.js'),
	'timers': platformModule('timers.ts'),
};

const joplinPackages = {
	'@joplin/lib': 'lib',
	'@joplin/renderer': 'renderer',
	'@joplin/utils': 'utils',
	'@joplin/editor': 'editor',
	'@joplin/fork-uslug': 'fork-uslug',
	'@joplin/fork-htmlparser2': 'fork-htmlparser2/src/index',
	'@joplin/fork-sax': 'fork-sax/lib/sax',
	'@joplin/turndown': 'turndown/src/turndown',
	'@joplin/turndown-plugin-gfm': 'turndown-plugin-gfm/src/gfm',
};

// Joplin modules replaced in the browser builds even though they were copied.
const browserReplacements = {
	// About 190 highlighting languages (400 KB); the browser has the common 36.
	'renderer/highlight': 'renderer/highlightCommon',
};

const lookup = relPath => {
	const replacement = browserReplacements[relPath.replace(/\.(js|ts)$/, '')];
	if (replacement) return resolveFile(path.join(platformDir, replacement));
	// Real Joplin code wins; platform/ provides what wasn't copied.
	return resolveFile(path.join(packagesDir, relPath)) ?? resolveFile(path.join(platformDir, relPath));
};

const joplinResolver = {
	name: 'joplin-resolver',
	setup(build) {
		build.onResolve({ filter: /.*/ }, args => {
			if (args.kind === 'entry-point') return undefined;
			const spec = args.path;

			if (moduleMap[spec]) return { path: moduleMap[spec] };

			if (spec.startsWith('@joplin/')) {
				const match = Object.keys(joplinPackages).find(p => spec === p || spec.startsWith(`${p}/`));
				if (!match) return { errors: [{ text: `Unknown Joplin package: ${spec}` }] };
				const rest = spec.slice(match.length + 1);
				const base = joplinPackages[match];
				const relPath = rest ? path.join(base, rest) : (base.includes('/') ? base : path.join(base, 'index'));
				const found = lookup(relPath);
				if (!found) return { errors: [{ text: `No real or platform module for ${spec}` }] };
				return { path: found };
			}

			if (spec.startsWith('.') && (args.importer.startsWith(packagesDir) || args.importer.startsWith(platformDir))) {
				const fromPackages = args.importer.startsWith(packagesDir);
				const importerRel = path.relative(fromPackages ? packagesDir : platformDir, path.dirname(args.importer));
				const relPath = path.join(importerRel, spec);
				// platform/ files import their own neighbours first.
				const found = fromPackages ? lookup(relPath) : (resolveFile(path.join(platformDir, relPath)) ?? lookup(relPath));
				if (!found) return { errors: [{ text: `No real or platform module for ${relPath} (imported by ${path.relative(root, args.importer)})` }] };
				return { path: found };
			}

			return undefined;
		});
	},
};


// Stylesheets: Joplin's style.scss, compiled with Sass, plus the stylesheets
// the desktop app loads from node_modules (see the end of style.scss). Fonts
// are inlined so that the page works as a single file. Of each font only the
// most compact format is kept (all current browsers read WOFF2).
const fontFormats = [['woff2', 'woff2'], ['woff', 'woff'], ['ttf', 'truetype']];
const keepOneFontSource = css => css.replace(/@font-face\s*\{[^}]*\}/g, block => {
	const urls = [...block.matchAll(/url\((['"]?)([^'")]+)\1\)/g)].map(m => m[2].split(/[?#]/)[0]);
	for (const [extension, format] of fontFormats) {
		const url = urls.find(u => u.endsWith(`.${extension}`));
		if (!url) continue;
		const body = block.slice(block.indexOf('{') + 1, block.lastIndexOf('}'))
			.replace(/src\s*:[^;]*;?/g, '').trim().replace(/;?$/, ';');
		return `@font-face{${body}src:url("${url}") format("${format}")}`;
	}
	return block;
});

// roboto-fontface declares each weight twice (as "Roboto" and as
// "Roboto-Thin" and so on) and in six weights; Joplin uses "Roboto".
const robotoWeights = ['300', '400', '500', '700'];
const keepJoplinRobotoFaces = css => css.replace(/@font-face\s*\{[^}]*\}/g, block => {
	const family = (block.match(/font-family:\s*['"]?([^'";]+)/) || [])[1];
	const weight = (block.match(/font-weight:\s*(\d+)/) || [])[1];
	return family === 'Roboto' && robotoWeights.includes(weight) ? block : '';
});

const fontSources = {
	name: 'font-sources',
	setup(build) {
		build.onLoad({ filter: /\.css$/ }, args => {
			let css = readFileSync(args.path, 'utf8');
			if (args.path.includes('roboto-fontface')) css = keepJoplinRobotoFaces(css);
			return { contents: keepOneFontSource(css), loader: 'css' };
		});
	},
};

const fontLoaders = { '.woff2': 'dataurl', '.woff': 'dataurl', '.ttf': 'dataurl', '.eot': 'empty', '.svg': 'dataurl', '.png': 'dataurl' };

// The note viewer (the preview pane) is Joplin's gui/note-viewer/index.html,
// shown in a srcdoc frame. Joplin's build puts its scripts and the
// renderer's assets in files next to it; here they go inline:
// - lib.js, made the same way as app-desktop/tools/compileScripts.js;
// - scrollmap.js, and mark.js (search highlights), which the page loads itself;
// - the stylesheets the renderer asks for (as copied by
//   renderer/Tools/buildAssets.js), keyed by the path the page receives.
// Mermaid diagrams and ABC notation need large scripts and aren't included.
const viewerStylesheets = {
	'pluginAssets/katex/katex.css': require.resolve('katex/dist/katex.min.css'),
	'pluginAssets/highlight.js/atom-one-light.css': require.resolve('highlight.js/styles/atom-one-light.css'),
	'pluginAssets/highlight.js/atom-one-dark-reasonable.css': require.resolve('highlight.js/styles/atom-one-dark-reasonable.css'),
};

// Script text that can go inside <script></script>: "</script" would end the
// element, and "<!--" followed by "<script" would change how the HTML parser
// reads the rest. "\x3C" is "<" in JavaScript strings, templates and regular
// expressions, which is where these sequences occur. (writeSingleFile checks
// that the result still parses.)
const escapeScriptText = source => source.replace(/<(\/script|!--)/gi, '\\x3C$1');
const inlineScript = source => `<script>\n${escapeScriptText(source)}\n</script>`;

const buildNoteViewerPage = async () => {
	const assets = {};
	for (const [assetPath, file] of Object.entries(viewerStylesheets)) {
		const result = await esbuild.build({
			entryPoints: [file],
			bundle: true,
			write: false,
			minify: true,
			outdir: path.join(here, 'dist'),
			loader: fontLoaders,
			plugins: [fontSources],
			logLevel: 'warning',
		});
		assets[assetPath] = result.outputFiles.find(f => f.path.endsWith('.css')).text;
	}

	const read = relPath => readFileSync(path.join(packagesDir, relPath), 'utf8');
	const lib = [read('lib/string-utils-common.js'), read('lib/markJsUtils.js'), read('lib/renderers/webviewLib.js')].join('\n');
	const assetsScript = `window.joplinViewerAssets = ${JSON.stringify(assets).replace(/<\//g, '<\\/')};`;
	const markJs = readFileSync(require.resolve('mark.js/dist/mark.min.js'), 'utf8');

	const page = read('app-desktop/gui/note-viewer/index.html');
	const libTag = '<script src="./lib.js"></script>';
	const scrollmapTag = '<script src="./scrollmap.js"></script>';
	if (!page.includes(libTag) || !page.includes(scrollmapTag)) throw new Error('The note viewer page no longer has the expected script tags');
	return page
		.replace(libTag, () => [inlineScript(assetsScript), inlineScript(markJs), inlineScript(lib)].join('\n'))
		.replace(scrollmapTag, () => inlineScript(read('app-desktop/gui/note-viewer/scrollmap.js')));
};

const noteViewerPage = {
	name: 'note-viewer-page',
	setup(build) {
		build.onResolve({ filter: /^notes-app:note-viewer-page$/ }, () => ({ path: 'note-viewer-page', namespace: 'notes-app' }));
		build.onLoad({ filter: /.*/, namespace: 'notes-app' }, async () => ({
			contents: await buildNoteViewerPage(),
			loader: 'text',
		}));
	},
};

const vendorStylesheets = [
	path.join(packagesDir, 'app-desktop/style/icons/style.css'),
	require.resolve('@fortawesome/fontawesome-free/css/all.min.css'),
	require.resolve('smalltalk/css/smalltalk.css'),
	require.resolve('roboto-fontface/css/roboto/roboto-fontface.css'),
	require.resolve('@xyflow/react/dist/style.css'),
];

const pages = process.argv.includes('--pages');
// The GitHub Pages site is the top of the repository (app/ is one folder in it).
const siteDirArg = process.argv.find(a => a.startsWith('--site-dir='));
const siteDir = siteDirArg ? path.resolve(siteDirArg.slice('--site-dir='.length)) : path.resolve(root, '..');
const pagesAssetsDir = path.join(siteDir, 'assets');

const buildCss = async () => {
	const sass = require('sass');
	const compiled = sass.compile(path.join(packagesDir, 'app-desktop/style.scss'), {
		silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'slash-div'],
		logger: sass.Logger.silent,
	});
	const imports = vendorStylesheets.map(file => `@import ${JSON.stringify(file)};`).join('\n');
	return esbuild.build({
		stdin: { contents: `${imports}\n${compiled.css}`, loader: 'css', resolveDir: root, sourcefile: 'style.css' },
		...(pages
			// Fonts as files: the browser downloads only those a page uses.
			? { outdir: pagesAssetsDir, entryNames: 'app-[hash]', assetNames: '[name]-[hash]', loader: { ...fontLoaders, '.woff2': 'file', '.woff': 'file', '.ttf': 'file', '.svg': 'file', '.png': 'file' }, metafile: true }
			: { outfile: path.join(here, 'app.css'), loader: fontLoaders }),
		bundle: true,
		minify: !process.argv.includes('--dev'),
		plugins: [fontSources],
		logLevel: 'info',
	});
};

// Puts app.css and app.js into index.html, for hosts that serve a single file.
const writeSingleFile = () => {
	const html = readFileSync(path.join(here, 'index.html'), 'utf8');
	const css = readFileSync(path.join(here, 'app.css'), 'utf8');
	const js = escapeScriptText(readFileSync(path.join(here, 'app.js'), 'utf8'));
	try {
		new Function(js); // eslint-disable-line no-new-func -- parses without running
	} catch (error) {
		throw new Error(`app.js no longer parses after escaping it for inlining: ${error.message}`);
	}
	// Licence notices of the bundled libraries, which esbuild collects.
	const legal = readFileSync(path.join(here, 'app.js.LEGAL.txt'), 'utf8');
	// The licence notice goes in first: the script and stylesheet contain
	// "</html>" and similar text of their own.
	const output = html
		.replace('</html>', () => `<!--\nLicence notices of the bundled libraries:\n\n${legal.replace(/--/g, '- -')}\n-->\n</html>`)
		.replace('<link rel="stylesheet" href="app.css">', () => `<style>\n${css}\n</style>`)
		.replace('<script src="app.js"></script>', () => `<script>\n${js}\n</script>`);
	mkdirSync(path.join(here, 'dist'), { recursive: true });
	writeFileSync(path.join(here, 'dist', 'joplin-app.html'), output);
	console.info(`dist/joplin-app.html: ${(output.length / 1024 / 1024).toFixed(1)} MB`);
};

// The GitHub Pages site: index.html (small, so the loading screen shows at
// once), the files in assets/, and sw.js, which keeps a copy of them in the
// browser so that later visits open at once, also offline.
//
// With --cdn=<URL of assets/ on a CDN>, the page loads the files in assets/
// from that CDN, and from GitHub Pages if the CDN can't be reached. (GitHub
// Pages can be very slow in some places; jsDelivr serves the same files
// from the repository. See publish-pages.mjs.)
const cdnArg = process.argv.find(a => a.startsWith('--cdn='));
const cdnBase = cdnArg ? cdnArg.slice('--cdn='.length).replace(/\/?$/, '/') : '';

const writePagesSite = (cssMeta, jsMeta) => {
	const outputName = (meta, test) => path.basename(Object.keys(meta.outputs).find(test));
	const cssFile = outputName(cssMeta, f => f.endsWith('.css'));
	// (Lazy-loaded chunks count as entry points too: match the app's own.)
	const isAppEntry = f => (jsMeta.outputs[f].entryPoint ?? '').endsWith('src/main.tsx');
	const jsFile = outputName(jsMeta, isAppEntry);
	const wasmFile = outputName(jsMeta, f => f.endsWith('.wasm'));
	const build = createHash('sha256').update(cssFile + jsFile + wasmFile + cdnBase).digest('hex').slice(0, 12);
	const bases = [cdnBase, 'assets/'].filter(Boolean);

	// Everything needed to open the app (and the preview): the entry, the
	// start-up code it loads, and what those import, so that the app opens
	// offline after the first visit. Other chunks are saved when first used.
	const startUp = new Set();
	const visit = file => {
		if (startUp.has(file)) return;
		startUp.add(file);
		for (const i of jsMeta.outputs[file].imports ?? []) {
			if (i.external) continue;
			const target = jsMeta.outputs[i.path];
			const neededAtStart = i.kind === 'import-statement'
				|| (i.kind === 'dynamic-import' && /demo\/app\/startApp\.tsx$|noteViewerPage|note-viewer-page/.test(target?.entryPoint ?? ''));
			if (neededAtStart) visit(i.path);
		}
	};
	visit(Object.keys(jsMeta.outputs).find(isAppEntry));
	// The fonts the screen always uses (others are saved when first used).
	const coreFonts = Object.keys(cssMeta.outputs)
		.filter(f => /\/(Roboto-(Regular|Medium|Bold)|fa-solid-900|fa-regular-400|icomoon)-[A-Z0-9]+\.(woff2|woff|ttf)$/.test(f))
		.map(f => path.basename(f));
	// Tells the browser about every file needed to start, so that it fetches
	// them all at once instead of discovering them one after another (each
	// discovery costing a round trip, which is slow on a slow connection).
	// (Not the SQLite binary: once the service worker is in control, Chrome
	// can't match a preload of it to the request, and fetches it twice.)
	// Only on a first visit: once the service worker is in control the files
	// come from its saved copy, and Chrome can't match a preload to them (it
	// fetches them twice).
	const preloadList = [
		...[...startUp].map(f => ['modulepreload', path.basename(f), null]),
		['preload', wasmFile, 'fetch'],
		...coreFonts.filter(f => f.endsWith('.woff2')).map(f => ['preload', f, 'font']),
	];
	const preloads = `<script>
if (!navigator.serviceWorker || !navigator.serviceWorker.controller) {
	for (const [rel, file, as] of ${JSON.stringify(preloadList)}) {
		const link = document.createElement('link');
		Object.assign(link, { rel, href: ${JSON.stringify(bases[0])} + file, crossOrigin: 'anonymous' });
		if (as) link.as = as;
		document.head.append(link);
	}
}
</script>`;

	const notice = '<!-- Generated by `npm run build:pages` (app/src/build.mjs): edit app/src/index.html and the code in app/, not this file. -->';
	const loader = `
// Loads the app from the first of these places that answers. The app reads
// notesAppAssetBase to find its other files (the SQLite binary).
const bases = ${JSON.stringify(bases)};
for (const base of bases) {
	try {
		globalThis.notesAppAssetBase = base;
		await import(new URL(base + ${JSON.stringify(jsFile)}, document.baseURI).href);
		break;
	} catch (error) {
		console.warn('Could not load the app from', base, error);
		if (base === bases[bases.length - 1]) {
			document.getElementById('nb-loading').textContent = "The app couldn't load. Check your connection and reload the page.";
		}
	}
}
// The offline copy is saved once the app has started, so that it doesn't
// compete with the first download.
if ('serviceWorker' in navigator) {
	const register = () => navigator.serviceWorker.register('sw.js').catch(() => {});
	const observer = new MutationObserver(() => {
		if (!document.body.classList.contains('nb-ready')) return;
		observer.disconnect();
		setTimeout(register, 2000);
	});
	observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
}`;
	const cssLink = cdnBase
		? `<link rel="stylesheet" href="${cdnBase}${cssFile}" onerror="this.onerror=null;this.href='assets/${cssFile}'">`
		: `<link rel="stylesheet" href="assets/${cssFile}">`;
	const html = readFileSync(path.join(here, 'index.html'), 'utf8')
		.replace('<!DOCTYPE html>\n', () => `<!DOCTYPE html>\n${notice}\n`)
		// Installing: the manifest and icons are at the top of the repository.
		.replace('<link rel="icon" href="data:,">', () => [
			'<meta name="description" content="Notes in your browser: notebooks, tags, and a Markdown editor with preview. Works offline.">',
			'<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">',
			'<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">',
			'<link rel="manifest" href="manifest.webmanifest">',
			'<link rel="icon" href="icons/icon.svg" type="image/svg+xml">',
			'<link rel="apple-touch-icon" href="icons/icon-192.png">',
			preloads,
		].join('\n'))
		// The stylesheet after the loading message, so that it shows while the stylesheet loads.
		.replace('<link rel="stylesheet" href="app.css">\n', '')
		// The first visit downloads about 2 MB; later ones use the saved copy.
		.replace('<div id="nb-loading">Opening your notes…</div>', () => [
			'<div id="nb-loading"><div>',
			'<div class="nb-loading-title">Opening your notes…</div>',
			'<div class="nb-loading-note" hidden>The first visit downloads the app (about 2 MB). After that it opens straight away, even offline.</div>',
			'</div></div>',
			"<script>if (!navigator.serviceWorker || !navigator.serviceWorker.controller) document.querySelector('.nb-loading-note').hidden = false;</script>",
		].join('\n'))
		.replace('<div id="react-root"></div>', () => `<div id="react-root"></div>\n${cssLink}`)
		.replace('<script src="app.js"></script>', () => `<script type="module">${loader}\n</script>`);
	writeFileSync(path.join(siteDir, 'index.html'), html);

	const coreAssets = [cssFile, wasmFile, ...[...startUp].map(f => path.basename(f)), ...coreFonts];

	writeFileSync(path.join(siteDir, 'sw.js'), `// Generated by \`npm run build:pages\` (app/src/build.mjs).
// Keeps a copy of the app in the browser, so that it opens at once after the
// first visit, also offline. Notes aren't stored here: they are in the app's
// own database (IndexedDB).
const CACHE = 'app-${build}';
// Older copies to remove: earlier builds, the first app when it was at this
// address (now in classic/, with its own service worker and copy), and this
// app when it was at joplin/.
const OLD_CACHES = ['app-', 'notes-shell-', 'joplin-'];
// Folders that are separate pages with their own service workers.
const OTHER_PAGES = ['classic/', 'joplin/'];
// Where the page loads its files from (see index.html), in order.
const BASES = ${JSON.stringify(bases.map(b => (b === 'assets/' ? 'assets/' : b)))};
const CORE_ASSETS = ${JSON.stringify(coreAssets)};

const assetUrl = (base, name) => new URL(base + name, self.registration.scope).href;
const isAsset = url => BASES.some(base => url.startsWith(new URL(base, self.registration.scope).href));

self.addEventListener('install', event => {
	event.waitUntil((async () => {
		const cache = await caches.open(CACHE);
		// 'reload': not the browser's own saved copy, which can be an older
		// page (GitHub Pages lets browsers keep pages for 10 minutes).
		await cache.add(new Request('./', { cache: 'reload' }));
		// The files from the first place that has them all.
		for (const base of BASES) {
			try {
				await cache.addAll(CORE_ASSETS.map(name => assetUrl(base, name)));
				break;
			} catch (error) {
				// Try the next place.
			}
		}
		await self.skipWaiting();
	})());
});

self.addEventListener('activate', event => {
	event.waitUntil((async () => {
		const keys = await caches.keys();
		await Promise.all(keys.filter(k => k !== CACHE && OLD_CACHES.some(prefix => k.startsWith(prefix))).map(k => caches.delete(k)));
		await self.clients.claim();
	})());
});

self.addEventListener('fetch', event => {
	const request = event.request;
	if (request.method !== 'GET') return;
	const url = new URL(request.url);
	const sameOrigin = url.origin === self.location.origin;
	if (!sameOrigin && !isAsset(request.url)) return;
	const scopePath = new URL(self.registration.scope).pathname;
	if (sameOrigin && OTHER_PAGES.some(dir => url.pathname === scopePath + dir.slice(0, -1) || url.pathname.startsWith(scopePath + dir))) return;
	event.respondWith((async () => {
		const cache = await caches.open(CACHE);
		if (request.mode === 'navigate') {
			// The saved page at once; a newer one, if any, for the next visit.
			const cached = await cache.match('./');
			// The page itself, checked with GitHub Pages ('no-cache': the
			// browser's own copy only if the server says it is still current).
			const update = fetch(new Request(self.registration.scope, { cache: 'no-cache' })).then(response => {
				if (response.ok) void cache.put('./', response.clone());
				return response;
			});
			if (cached) {
				event.waitUntil(update.catch(() => {}));
				return cached;
			}
			return update;
		}
		// Asset files have their content's hash in their name, so a saved copy is always right.
		const cached = await cache.match(request);
		if (cached) return cached;
		const response = await fetch(request);
		if (response.ok && isAsset(request.url)) void cache.put(request, response.clone());
		return response;
	})());
});
`);

	const files = Object.keys(jsMeta.outputs).filter(f => !f.endsWith('.LEGAL.txt')).length;
	console.info(`GitHub Pages site written: index.html, sw.js and ${files} files in assets/${cdnBase ? ` (loaded from ${cdnBase}, or from GitHub Pages)` : ''}`);
};

const options = {
	entryPoints: [path.join(here, 'main.tsx')],
	outfile: path.join(here, 'app.js'),
	bundle: true,
	format: 'iife',
	platform: 'browser',
	target: 'es2020',
	minify: !process.argv.includes('--dev'),
	sourcemap: process.argv.includes('--dev') ? 'inline' : false,
	metafile: process.argv.includes('--analyze'),
	legalComments: 'linked',
	jsx: 'transform',
	loader: { '.js': 'jsx', '.wasm': 'binary', '.css': 'text', '.woff2': 'dataurl', '.woff': 'dataurl', '.ttf': 'dataurl' },
	...(pages ? {
		// Code that isn't needed to start (other editors, programming
		// languages, the emoji picker) goes in chunks loaded when used, and
		// the SQLite binary is a file rather than text in the script.
		outfile: undefined,
		outdir: pagesAssetsDir,
		format: 'esm',
		splitting: true,
		entryNames: 'app-[hash]',
		chunkNames: 'chunk-[hash]',
		assetNames: '[name]-[hash]',
		metafile: true,
		loader: { '.js': 'jsx', '.wasm': 'file', '.css': 'text', '.woff2': 'dataurl', '.woff': 'dataurl', '.ttf': 'dataurl' },
	} : {}),
	define: {
		'process.env.NODE_ENV': '"production"',
		// Which sample notes a new browser starts with (src/sampleNotes.ts).
		// (--all-samples gives the Pages build the full set, for its tests.)
		'process.env.NOTES_APP_SAMPLES': process.argv.includes('--pages') && !process.argv.includes('--all-samples') ? '"welcome"' : '"all"',
		// Where files the code refers to (the SQLite binary) are, from the page.
		'process.env.NOTES_APP_ASSET_BASE': pages ? '"assets/"' : '""',
		'process.browser': 'true',
		'global': 'globalThis',
	},
	inject: [path.join(platformDir, 'node', 'globals.ts')],
	plugins: [noteViewerPage, joplinResolver],
	logLevel: 'info',
	logLimit: 0,
};

if (process.argv.includes('--watch')) {
	await buildCss();
	const ctx = await esbuild.context(options);
	await ctx.watch();
} else {
	if (pages) rmSync(pagesAssetsDir, { recursive: true, force: true });
	const [cssResult, result] = await Promise.all([buildCss(), esbuild.build(options)]);
	if (result.metafile && !pages) writeFileSync(path.join(here, 'dist', 'meta.json'), JSON.stringify(result.metafile));
	if (pages) {
		if (process.argv.includes('--analyze')) writeFileSync(path.join(here, 'dist', 'meta-pages.json'), JSON.stringify(result.metafile));
		writePagesSite(cssResult.metafile, result.metafile);
	}
	else if (process.argv.includes('--single')) writeSingleFile();
}
