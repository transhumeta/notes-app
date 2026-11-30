# Joplin sidebar and editor (extracted, AI removed)

This folder holds a copy of the sidebar and note editor from [Joplin](https://github.com/laurent22/joplin)'s desktop app, taken from commit `d3e0bc8ffd062541113397856bb7efb80112cca2` (29 November 2026). Everything to do with AI has been removed. The rest of the notes app is unchanged and doesn't use this folder yet.

**Status:**

- **The Markdown editor runs on its own.** Open `demo/editor/index.html` to try it. See [Running the editor on its own](#running-the-editor-on-its-own).
- **The sidebar and note editor screen type-check but don't run yet.** The parts of Joplin they depend on (data models, settings, commands, app state) were not copied. They are replaced by type declarations in `stubs/` that have no implementation. Making them run means providing those modules, backed by the notes app's own storage.

## What's here

| Folder | Contents |
| --- | --- |
| `packages/editor/` | Joplin's `@joplin/editor` package, copied whole: the CodeMirror 6 Markdown editor and the ProseMirror rich-text editor, their commands, search, and plugin hooks. It depends on only a few Joplin modules. |
| `packages/fork-uslug/` | Joplin's small slug function (turns heading text into `#anchor` names), copied whole. MIT licence, see its `LICENSE`. |
| `packages/app-desktop/gui/Sidebar/` | The sidebar: notebooks, tags, "All notes", note counts, expand and collapse, keyboard navigation, drag and drop. |
| `packages/app-desktop/gui/NoteEditor/` | The note editor screen: title bar, toolbar, the editor body (CodeMirror 6, CodeMirror 5, TinyMCE, plain text, whiteboard), the Markdown preview, status bar, tag bar, note lock panel, saving, and resource (attachment) handling. |
| `packages/app-desktop/` (other files) | The smaller components those two use, kept at their original paths so imports work unchanged: `Button`, `ToolbarButton`, `NoteToolbar`, `NoteTextViewer` and the `note-viewer/` iframe page, `ResizableLayout`, `ItemList`, `TagList`, `PasswordInput`, `ErrorBoundary` and a few hooks and utilities. |
| `packages/app-desktop/style.scss` | Stylesheet entry point for the copied components (compiles with Dart Sass). |
| `stubs/` | Type-only declarations (`.d.ts`) for the 210 Joplin modules the copied code imports but that were not copied, generated from Joplin's source. Each file starts with a `STUB` comment. |
| `shims/` | Small working versions of the Joplin modules the editor needs at runtime, written for notes-app: logging, focus helpers, theme colours, and a few string, URL and time helpers. Each file says what it covers. |
| `demo/editor/` | A standalone page that runs the Markdown editor: `index.html`, its script `main.ts`, and the built `editor-demo.js`. |
| `LICENSE` | Joplin's licence (AGPL-3.0-or-later). |

Tests for the sidebar and note editor were not copied, because they need Joplin's database test harness. The editor package's own tests are included and run against the shims (see below).

Not copied: the note list, settings screens, dialogs, the plugin system, sync, and Electron's main process.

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

Each changed file has a `Modified for notes-app` line at the top, as the AGPL requires. Joplin's OCR feature is still referenced in the setting declarations, since it isn't part of the AI layer.

## Checking it

```
cd joplin
npm install
npm run typecheck   # all copied code, plus the demo against the shims
npm test            # Joplin's own tests for the editor and slug packages
```

`npm install` uses `.npmrc`, which skips install scripts (so Electron's binary isn't downloaded; only its types are needed) and accepts the same peer-dependency mismatches Joplin's yarn setup accepts. The type check uses Joplin's own compiler settings and covers every copied source file.

`npm test` runs Joplin's 403 tests for `packages/editor` and `packages/fork-uslug` (45 files), with Joplin modules resolved to `shims/`. They all pass, which also checks that the shims behave like Joplin's real modules. Tests run in two worker processes because one upstream test file leaves a timer running after it finishes.

## Running the editor on its own

Open `demo/editor/index.html` in a browser. It works straight from the file, with no server and no build step, because the built script (`editor-demo.js`) is committed. It shows Joplin's Markdown editor with:

- a formatting toolbar
- light and dark themes
- Vim and Emacs key bindings
- inline checkboxes, images and tables
- find and replace
- a link dialog
- a status bar
- a log of the events the editor reports

Text and options are kept in the browser's local storage.

To change the demo, edit `demo/editor/main.ts` and rebuild:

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

To save a note, listen for `Change` events. To keep toolbar buttons in step with the cursor, use `SelectionFormattingChange`. `buildSettings()` in `demo/editor/main.ts` shows a complete settings object.

The page must also set Joplin's `--joplin-*` CSS variables from the theme, because some widgets (tables, for example) read them. The demo's `applyPageTheme()` does this.

### Things to know

- **Size.** `editor-demo.js` is 1.9 MB minified. Most of that is syntax highlighting for code blocks in other languages (C++, PHP, Rust and so on), which the editor loads on demand. In the notes app, build with code splitting (for example `esbuild --splitting --format=esm`) so those load only when a note uses them.
- **Rich-text editor.** The ProseMirror rich-text editor in `packages/editor/ProseMirror` doesn't run yet. It needs Joplin's Markdown↔HTML renderer (`@joplin/renderer` and its HTML-to-Markdown converter), which is still a stub.
- **Very fast synthetic typing.** In automated tests that send keystrokes a few milliseconds apart straight after jumping the cursor from a script, a character is occasionally placed one position off just after Enter. This comes from the editor itself (it also happens on a bare page) and never happened at a human typing speed or when clicking before typing.

## Making it run

The copied code imports Joplin modules by name, for example `@joplin/lib/models/Setting`, `@joplin/lib/services/CommandService` or `../../app.reducer`. `tsconfig.json` points those names at `stubs/`. To wire the UI up, write a module with the same exports as the stub, then point the import at it, in `tsconfig.json` `paths` and in your bundler's aliases.

These are the modules the UI uses most (number of files importing each):

| Module | Files | What it is |
| --- | --- | --- |
| `@joplin/lib/locale` | 54 | `_()` translation function. Can return the English string. |
| `@joplin/lib/services/CommandService` | 40 | Command bus: every toolbar button, menu item and shortcut runs through it. |
| `@joplin/lib/utils/focusHandler` | 28 | Small helpers that move keyboard focus. |
| `@joplin/lib/models/Setting` | 25 | Settings store (`Setting.value(key)`). |
| `@joplin/lib/theme` | 24 | Theme colours and style builders. |
| `@joplin/utils/Logger` | 22 | Logging. Can wrap `console`. |
| `@joplin/lib/services/plugins/reducer` | 21 | Plugin state. Can be an empty plugin list. |
| `app-desktop/services/bridge` | 19 | Electron bridge (windows, dialogs, opening files). Needs browser replacements. |
| `@joplin/lib/shim` | 19 | Platform functions (timers, file system, fetch). |
| `app-desktop/app.reducer` | 18 | Redux app state: selected note and folder, layout, editor panes. |
| `@joplin/renderer` | 16 | Markdown to HTML renderer for the preview. |
| `@joplin/lib/models/Note`, `Folder`, `BaseModel`, `Resource` | 12, 5, 12, 6 | Data models. These map onto the notes app's IndexedDB and GitHub storage. |

Things that are specific to Electron and need a browser version:

- `NoteTextViewer` loads the preview from a `joplin-content://` address that Joplin registers in Electron. In a browser, serve `gui/note-viewer/index.html` from a normal URL.
- `services/bridge`, `utils/customProtocols` and the `packageInfo.js` file that `ErrorBoundary` reads are generated or provided by Joplin's Electron build.
- Icons use Font Awesome classes (`fas fa-…`), so the page must load Font Awesome. See the end of `style.scss` for the other vendor stylesheets.

`shims/` already covers `focusHandler`, `Logger` and the parts of `theme` and `Setting` the editor needs. As more of the UI is wired up, move modules from `stubs/` to `shims/` (or to real implementations) and add them to the `paths` in `tsconfig.json`. `demo/editor/tsconfig.json` shows how to look in `shims/` first and fall back to `stubs/`.

## Licence

Most of this folder comes from Joplin and is licensed under AGPL-3.0-or-later (see `LICENSE`). `shims/` and `demo/` were written for notes-app and are distributed under the same licence, because they are combined with Joplin's code. `packages/fork-uslug` is under the MIT licence. If this code becomes part of the notes app, the app as a whole has to be distributed under the AGPL, with its source available to everyone who uses it, including people who only use the hosted version. The Joplin name, logos and icons are trademarks and not covered by this licence.
