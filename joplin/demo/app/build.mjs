// Builds the standalone Joplin app demo, written for notes-app:
//   demo/app/app.js and app.css, used by demo/app/index.html
//   demo/app/dist/joplin-app.html, the same page in one file (--single)
//   joplin/index.html, that page for GitHub Pages, starting with only the
//   Welcome notebook (--pages)
// Usage: node demo/app/build.mjs [--dev] [--single] [--pages] [--watch]
//
// Module lookup mirrors tsconfig.json: real Joplin code in packages/ first,
// then the browser versions in platform/ for modules that weren't copied.
// Node.js and Electron modules are mapped to browser packages or to
// platform/ replacements.
import * as esbuild from 'esbuild';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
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

const lookup = relPath => {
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

const buildCss = async () => {
	const sass = require('sass');
	const compiled = sass.compile(path.join(packagesDir, 'app-desktop/style.scss'), {
		silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'slash-div'],
		logger: sass.Logger.silent,
	});
	const imports = vendorStylesheets.map(file => `@import ${JSON.stringify(file)};`).join('\n');
	await esbuild.build({
		stdin: { contents: `${imports}\n${compiled.css}`, loader: 'css', resolveDir: root, sourcefile: 'style.css' },
		outfile: path.join(here, 'app.css'),
		bundle: true,
		minify: !process.argv.includes('--dev'),
		loader: fontLoaders,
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
	if (process.argv.includes('--pages')) {
		const notice = '<!-- Generated by `npm run build:pages` (demo/app/build.mjs) from the code in this folder: edit that, not this file. -->\n';
		writeFileSync(path.join(root, 'index.html'), output.replace('<!DOCTYPE html>\n', () => `<!DOCTYPE html>\n${notice}`));
		console.info('index.html written for GitHub Pages');
	}
	console.info(`dist/joplin-app.html: ${(output.length / 1024 / 1024).toFixed(1)} MB`);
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
	legalComments: 'linked',
	jsx: 'transform',
	loader: { '.js': 'jsx', '.wasm': 'binary', '.css': 'text', '.woff2': 'dataurl', '.woff': 'dataurl', '.ttf': 'dataurl' },
	define: {
		'process.env.NODE_ENV': '"production"',
		// Which sample notes a new browser starts with (demo/app/sampleNotes.ts).
		'process.env.NOTES_APP_SAMPLES': process.argv.includes('--pages') ? '"welcome"' : '"all"',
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
	await Promise.all([buildCss(), esbuild.build(options)]);
	if (process.argv.includes('--single') || process.argv.includes('--pages')) writeSingleFile();
}
