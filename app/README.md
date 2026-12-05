# The app: Joplin's screen in the browser (AI removed)

This folder is the notes app at https://transhumeta.github.io/notes-app/. It holds a copy of the desktop screen of [Joplin](https://github.com/laurent22/joplin) (sidebar, note list, note editor and preview), taken from commit `d3e0bc8ffd062541113397856bb7efb80112cca2` (29 November 2026), with what it needs to run in a browser. Everything to do with AI has been removed. The built page is at the top of the repository (`index.html`, `sw.js`, `assets/`); see [Checking it](#checking-it).

**Status:**

- **The Markdown editor runs on its own.** Open `editor-demo/index.html` to try it. See [Running the editor on its own](#running-the-editor-on-its-own).
- **Backup and sync with GitHub**, through the first app's sync. See [Backup and sync](#backup-and-sync-srcsync).
- **The full screen runs in a browser tab, with sample notes.** Joplin's own data models, settings, commands, app state and Markdown renderer run on a SQLite database in the page, kept in the browser between visits. See [Running the full screen](#running-the-full-screen).

## What's here

| Folder | Contents |
| --- | --- |
| `packages/editor/` | Joplin's `@joplin/editor` package, copied whole: the CodeMirror 6 Markdown editor and the ProseMirror rich-text editor, their commands, search, and plugin hooks. It depends on only a few Joplin modules. |
| `packages/fork-uslug/` | Joplin's small slug function (turns heading text into `#anchor` names), copied whole. MIT licence, see its `LICENSE`. |
| `packages/app-desktop/gui/Sidebar/` | The sidebar: notebooks, tags, "All notes", note counts, expand and collapse, keyboard navigation, drag and drop. |
| `packages/app-desktop/gui/NoteEditor/` | The note editor screen: title bar, toolbar, the editor body (CodeMirror 6, CodeMirror 5, TinyMCE, plain text, whiteboard), the Markdown preview, status bar, tag bar, note lock panel, saving, and resource (attachment) handling. |
| `packages/app-desktop/` (other files) | The smaller components those two use, kept at their original paths so imports work unchanged: `Button`, `ToolbarButton`, `NoteToolbar`, `NoteTextViewer` and the `note-viewer/` iframe page, `ResizableLayout`, `ItemList`, `TagList`, `PasswordInput`, `ErrorBoundary` and a few hooks and utilities. |
| `packages/app-desktop/gui/MainScreen*`, `NoteList*`, dialogs | The rest of the main screen: the note list and its header and controls, search, the notebook, note properties and tag dialogs, notifications and the window-level commands. |
| `packages/app-desktop/style.scss` | Stylesheet entry point for the copied components (compiles with Dart Sass). |
| `packages/lib/` | The parts of `@joplin/lib` the screen runs on: data models (notes, notebooks, tags, revisions), the database and its migrations, settings, the Redux reducer, `CommandService`, `KeymapService`, search, trash and sort order. |
| `packages/renderer/`, `turndown*`, `fork-*`, `utils/` | Joplin's Markdown renderer (used by the preview) and the smaller packages it and the models use, copied whole. |
| `platform/` | Browser versions of what the copied code expects from Node.js, Electron and Joplin's desktop start-up, written for notes-app: the start-up and Redux store (`app/application.ts`), the database driver and browser storage (`app/storage/`), a memory file system, dialogs, keyboard shortcuts and a stand-in for Electron's menus and bridge. Each file says what it replaces. See [How the browser version is put together](#how-the-browser-version-is-put-together). |
| `stubs/` | Type-only declarations (`.d.ts`) for the 59 Joplin modules the copied code imports but that aren't part of the browser version (plugins, sync targets, Electron's main process, for example). Each file starts with a `STUB` comment. |
| `shims/` | Small working versions of the Joplin modules the editor needs at runtime, written for notes-app: logging, focus helpers, theme colours, and a few string, URL and time helpers. Each file says what it covers. |
| `src/` | The app's own start-up code, written for notes-app: the page (`index.html`), `main.tsx` and `startApp.tsx`, the sample notes, sharing from Android (`shareTarget.ts`), and the build and publish scripts. |
| `editor-demo/` | A standalone page that runs the Markdown editor: `index.html`, its script `main.ts`, and the built `editor-demo.js`. |
| `LICENSE` | Joplin's licence (AGPL-3.0-or-later). |

Tests for the screen were not copied, because they need Joplin's database test harness. The editor package's own tests are included and run against the shims (see below).

Not copied: the settings screens, the Rich Text editor's TinyMCE files, the plugin system, sync, encryption set-up, import and export, and Electron's main process.

## What was removed (AI)

| File | Change |
| --- | --- |
| `gui/MainLayoutPane.tsx` | Removed the AI chat panel. |
| `gui/NoteToolbar/NoteToolbar.tsx` | Removed the AI chat toolbar button. |
| `gui/NoteEditor/EditorWindow.tsx` | Removed the chat panel from the window layout. |
| `utils/layout/layoutKeyToLabel.ts` | Removed the "AI Chat" panel label. |
| `gui/NoteEditor/utils/useSearchMarkers.ts` | Removed highlighting of semantic (embedding) search matches. |
| `gui/NoteEditor/NoteBody/CodeMirror/v6/Editor.tsx`, `.../utils/useEditorSearchExtension.ts` | Removed filtering of semantic search keywords. |
| `stubs/` | Left out the AI chat panel, AI services, embeddings, the MCP server and the plugin `joplin.ai` API. Removed AI settings, chat and embedding database types, and semantic search from the search engine declarations. |

Each changed file has a `Modified for notes-app` line at the top, as the AGPL requires. The AI settings and their comments are also removed from Joplin's settings list (`lib/models/settings/builtInMetadata.ts`). The two database migrations that created AI tables are kept as empty steps, so that database version numbers match Joplin's. Joplin's OCR feature is still referenced in the setting declarations, since it isn't part of the AI layer.

## Checking it

```
cd app
npm install
npm run typecheck   # all copied code and the browser layer, plus the editor demo against the shims
npm test            # Joplin's own tests for the editor and slug packages
npm run build:app   # builds the full screen as a page in src/ (see below)
npm run test:browser # builds it and runs the browser tests: editor demo, full screen on desktop and on a phone
npm run build:pages # writes index.html, sw.js and assets/ at the top of the repository: what GitHub Pages serves
npm run publish:pages # builds those and commits them (two commits, see below); then: git push
```

`test:browser` uses Playwright's Chromium (`npx playwright install chromium` once), or the Chrome at `CHROME_PATH`.

**After changing anything the page uses, commit your changes, run `npm run publish:pages`, then `git push`**: GitHub Pages serves the built files as they are. The live page starts a new browser with the Welcome notebook only; the local builds add three more sample notebooks.

The GitHub Pages build is split up so that it opens quickly on a slow connection, unlike the single-file demo (9 MB, 3.7 MB compressed):

- `index.html` is 3 KB, so the loading screen shows at once.
- The code is in pieces (`assets/`): what start-up needs (about 1.4 MB compressed), and what loads only when used: the Rich Text and legacy Markdown editors, programming-language support in the editor, the emoji picker, and the preview page.
- The SQLite engine (`.wasm`, 0.4 MB compressed) and the fonts are files of their own, and code highlighting covers the 36 most common languages (`platform/renderer/highlightCommon.ts`).
- `sw.js` keeps a copy of the start-up files in the browser, saved once the app has started. A first visit downloads about 2 MB; later visits open in about a second, also offline. The page says so on the first visit.
- **The files in `assets/` load from [jsDelivr](https://www.jsdelivr.com), with GitHub Pages as the fallback.** GitHub Pages can be very slow in some places: measured from the computer this was built for, it couldn't deliver a 1.7 MB file in 20 seconds, while jsDelivr took 2.4 seconds. jsDelivr serves the files of a public GitHub repository at a given commit, and a commit can't contain its own hash, so `publish:pages` commits twice: first `assets/`, then the page pointing to that commit on jsDelivr (`src/publish-pages.mjs`). If the repository becomes private, jsDelivr can't serve it and the page falls back to GitHub Pages by itself.

The split build uses JavaScript modules, which browsers don't run from a file: to try it locally, serve the folder with a web server. The tests accept a web address in place of a file: `node tests/browser/app.test.js http://localhost:8080/ <screenshot dir>` (build with `node src/build.mjs --pages --all-samples --site-dir=<folder>` for the sample notes they expect, and serve that folder).

`npm install` uses `.npmrc`, which skips install scripts (so Electron's binary isn't downloaded; only its types are needed) and accepts the same peer-dependency mismatches Joplin's yarn setup accepts. The type check uses Joplin's own compiler settings and covers every copied source file.

`npm test` runs Joplin's 403 tests for `packages/editor` and `packages/fork-uslug` (45 files), with Joplin modules resolved to `shims/`. They all pass, which also checks that the shims behave like Joplin's real modules. Tests run in two worker processes because one upstream test file leaves a timer running after it finishes.

## Running the editor on its own

Open `editor-demo/index.html` in a browser. It works straight from the file, with no server and no build step, because the built script (`editor-demo.js`) is committed. It shows Joplin's Markdown editor with:

- a formatting toolbar
- light and dark themes
- Vim and Emacs key bindings
- inline checkboxes, images and tables
- find and replace
- a link dialog
- a status bar
- a log of the events the editor reports

Text and options are kept in the browser's local storage.

To change the demo, edit `editor-demo/main.ts` and rebuild:

```
npm run build:editor-demo
```

### How the notes app would use it

The demo talks to the editor only through the editor's public interface, which is the same one Joplin's note editor uses:

```ts
import createEditor from '@joplin/editor/CodeMirror/createEditor';

const editor = createEditor(element, {
	settings,              // theme colours, key bindings, which features are on
	initialText: note.body,
	initialNoteId: note.id,
	onEvent: event => { /* Change, SelectionFormattingChange, EditLink, FollowLink, … */ },
	onLocalize: text => text,
	onLogMessage: console.info,
	onPasteFile: async file => { /* store the file and insert a link to it */ },
	resolveImageSrc: async src => src,
});

editor.execCommand('textBold');                    // toolbar buttons and shortcuts
editor.updateBody(otherNote.body, { noteId: otherNote.id });  // switch notes
editor.updateSettings(newSettings);                // theme or options changed
```

To save a note, listen for `Change` events. To keep toolbar buttons in step with the cursor, use `SelectionFormattingChange`. `buildSettings()` in `editor-demo/main.ts` shows a complete settings object.

The page must also set Joplin's `--joplin-*` CSS variables from the theme, because some widgets (tables, for example) read them. The demo's `applyPageTheme()` does this.

### Things to know

- **Size.** `editor-demo.js` is 1.9 MB minified. Most of that is syntax highlighting for code blocks in other languages (C++, PHP, Rust and so on), which the editor loads on demand. In the notes app, build with code splitting (for example `esbuild --splitting --format=esm`) so those load only when a note uses them.
- **Rich-text editor.** The ProseMirror rich-text editor in `packages/editor/ProseMirror` isn't part of this demo. It needs Joplin's Markdown↔HTML renderer and HTML-to-Markdown converter, which are now copied (the full screen uses the renderer for its preview), so it can be wired up next.
- **Very fast synthetic typing.** In automated tests that send keystrokes a few milliseconds apart straight after jumping the cursor from a script, a character is occasionally placed one position off just after Enter. This comes from the editor itself (it also happens on a bare page) and never happened at a human typing speed or when clicking before typing.

## Running the full screen

```
npm run build:app
```

Then open `src/index.html`, or `src/dist/joplin-app.html`, which is the same page in one file for hosts that serve a single file. The build writes `app.js` and `app.css` next to `index.html`; they aren't committed (about 9 MB). `npm run build:app:dev` builds without minifying, with source maps.

The page starts Joplin's desktop screen with sample notes: four notebooks (one inside another), four tags, and nine notes and to-dos (`src/sampleNotes.ts`). It works like Joplin desktop:

- notebooks and sub-notebooks, with note counts, icons (emoji picker included), drag and drop, and the Trash
- tags, "All notes" and search, with matches highlighted in the editor and the preview
- notes and to-dos: create, tick, rename, move (also by dragging onto a notebook), duplicate, tag, delete and restore from the Trash
- the Markdown editor with the preview beside it, as in Joplin: maths (KaTeX), highlighted code, tables, checkboxes you can tick in the preview, and scrolling kept in step
- Joplin's toolbar, context menus, dialogs and keyboard shortcuts
- **Underline**: a toolbar button (after Italic) and Ctrl+U / Cmd+U, like ColorNote's text formatting. It wraps or unwraps the selection in `++…++`, Joplin's underline ("insert") syntax, which the editor and the preview show underlined. The browser version turns that syntax on, since it has no settings screen.
- **Deep dark mode**, like ColorNote's dark theme: the moon button next to Synchronise (on a phone, at the top right) switches between Joplin's Light theme and an all-black version of its OLED Dark theme.

Everything is kept in the browser, so it is still there after a reload. Nothing is sent anywhere.

### On a phone

On screens narrower than 640 pixels (`platform/app/phoneLayout.tsx`), the page shows one column at a time: the note list first, the notebooks and tags behind a back button at the top, and the note when one is tapped. It is the same screen, not a separate app: each of Joplin's three columns is made as wide as the phone, and the row slides to the one in use. On a wider screen the desktop layout comes back.

- The phone's back button or gesture goes back a column (each column is a history entry, `#notebooks`, `#notes` or `#note`), and never past the app's own steps.
- A long press on a notebook, tag or note opens Joplin's menu (on Android Chrome does this itself; on iPhones `platform/app/touchContextMenu.ts` does). In the editor, a long press keeps the phone's own select, copy and paste.
- The screen fits above the on-screen keyboard, and text fields are 16 px so that phones don't zoom in on them.
- The editor is shown without the preview beside it; the layout button switches to the preview.

Joplin's list rows are sized for a mouse (about 30 px high), smaller than the 44 px usually recommended for fingers.

### What isn't included

These features stay where Joplin puts them, and say they aren't available when used: sync, attachments, the Rich Text editor, editing a note in another app, opening a note in a new window, exporting, spell checker languages and the settings screen. Mermaid diagrams and ABC music notation show as code, because they need large extra scripts. Location tracking is off. The browser keeps a few shortcuts for itself (Ctrl+N, Ctrl+T and Ctrl+W in Chrome, for example).

### Where the notes are kept

Joplin's models talk to SQLite through a small driver interface (`selectOne`, `selectAll`, `exec`). The browser version runs SQLite as WebAssembly ([`@sqlite.org/sqlite-wasm`](https://sqlite.org/wasm)) with the database in memory, and saves a copy of it to IndexedDB half a second after each change and when the page is hidden (`platform/app/storage/`). This works from a file or any static host, with no special headers. Where the browser refuses storage (some private windows and sandboxed frames), the page says so once and keeps changes until it is closed.

To keep notes somewhere else, for example in the notes app's own storage, replace `DatabaseDriverBrowser.ts` and `snapshotStore.ts`. Nothing else talks to storage.

### How the browser version is put together

Joplin's code imports modules by name (`@joplin/lib/models/Setting`) and by relative path (`../../app.reducer`). Both the type check (`tsconfig.json`) and the build (`src/build.mjs`) look for each module in three places, in order:

1. `packages/`: Joplin's own code, unchanged except where noted.
2. `platform/`: a browser version written for notes-app, for modules that need Node.js or Electron (the Electron bridge, the file system, crypto, menus) or that start Joplin up.
3. `stubs/`: type declarations only, for modules the browser version doesn't use at runtime.

Node.js built-ins map to browser packages (`path-browserify`, `buffer`, `events`) or to `platform/node/`. The build also inlines the note viewer page, its scripts and the renderer's stylesheets, and the fonts, so the page needs no other files.

The start-up in `platform/app/application.ts` follows Joplin's `BaseApplication` and desktop `app.ts`: it opens the database, loads the settings, creates the Redux store with Joplin's reducers and middleware, registers the commands and key map, and selects the last notebook. Things that differ from Electron:

- **Keyboard shortcuts.** In Joplin desktop, shortcuts belong to Electron's application menu. Here `platform/app/keyboardShortcuts.ts` turns key presses into Joplin accelerators with Joplin's `KeymapService` and runs the matching command.
- **Menus.** Context menus are Joplin's own, drawn as HTML by `platform/node/electron.ts`.
- **Confirmations.** Electron's confirmation box is synchronous and a browser's isn't, so the four places that ask for one now wait for the answer.
- **The preview** is Joplin's `note-viewer/index.html`, shown as `srcdoc` instead of from Electron's `joplin-content://` protocol.

Joplin files changed for the browser (each has a `Modified for notes-app` line):

| File | Change |
| --- | --- |
| `gui/MainScreen.tsx` | Uses the width it is given rather than the window's, for the phone layout. |
| `gui/Sidebar/Sidebar.tsx` | Deep dark mode button next to Synchronise. |
| `lib/themes/oledDark.ts` | Black sidebar, note list and toolbars too (Joplin's version keeps them dark grey). |
| Underline: `editor/types.ts`, `editor/CodeMirror/editorCommands/*`, `editor/CodeMirror/theme.ts`, `editor/ProseMirror/commands/commands.ts`, `gui/NoteEditor/editorCommandDeclarations.ts`, `gui/NoteEditor/NoteBody/CodeMirror/Toolbar.tsx`, `gui/menuCommandNames.ts`, `lib/services/KeymapService.ts`, `lib/services/commands/isEditorCommand.ts` | An Underline command, added the same way as Bold. |
| `gui/NoteTextViewer.tsx` | Shows the viewer page as `srcdoc`, once that page has loaded. |
| `gui/note-viewer/index.html` | Uses the stylesheets and scripts the build puts in the page. |
| `gui/utils/loadScript.ts` | Skips scripts the build already bundles, or loads them from the bundle when first needed (the emoji picker). |
| `gui/NoteEditor/NoteEditor.tsx` | Loads the Rich Text and legacy Markdown editors only when used. |
| `gui/WindowCommandsAndDialogs/commands/deleteFolder.ts`, `enableNoteEncryption.ts`, `gui/Sidebar/hooks/useOnRenderItem.tsx`, `gui/NoteList/utils/canManuallySortNotes.ts` | Wait for the (asynchronous) confirmation. |
| `style.scss` | Lists only the copied components. |

## Backup and sync (`src/sync/`)

Joplin's own sync isn't used. The app syncs with the person's private GitHub repository through the first app's sync (`classic/js/`: GitHub API calls, line-by-line merging, conflict copies, deletions), unchanged, which keeps the notes as files in the browser's `notes-app` database (see `classic/README.md`). The two apps are on the same site, so they share that database and the GitHub connection, which is made in the first app.

| File | What it does |
| --- | --- |
| `src/sync/noteFormat.ts` | A note as a Markdown file: title line and text, with a header (YAML front matter: `notebook`, `tags`, `todo`) only when needed, so the first app's notes read as they are. Unchanged notes keep their exact text. |
| `src/sync/bridge.ts` | Keeps Joplin's notes in step with the sync database, both ways. Each linked pair remembers the content both sides last agreed on, which tells which side changed; if both did, the file wins and the app's version becomes a "(conflict copy)" note. Unchanged sample notes are left out. |
| `src/sync/index.ts` | When to sync (see the main README), the Synchronise button, and the lines under it. |
| `src/sync/classicEngine.ts` | Loads the first app's sync files, with their types. |

`tests/browser/sync.test.js` checks it end to end against a fake GitHub (part of `npm run test:browser`), and `npm test` includes the file format's tests.

## Licence

Most of this folder comes from Joplin and is licensed under AGPL-3.0-or-later (see `LICENSE`). `platform/`, `shims/`, `src/` and `editor-demo/` were written for notes-app and are distributed under the same licence, because they are combined with Joplin's code. `packages/fork-uslug` is under the MIT licence. Since this is now the notes app, the app as a whole is distributed under the AGPL, with its source available to everyone who uses it, including people who only use the hosted version (this repository is public). The Joplin name, logos and icons are trademarks and not covered by this licence.
