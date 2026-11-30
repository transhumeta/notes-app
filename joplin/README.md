# Joplin sidebar and editor (extracted, AI removed)

This folder holds a copy of the sidebar and note editor from [Joplin](https://github.com/laurent22/joplin)'s desktop app, taken from commit `d3e0bc8ffd062541113397856bb7efb80112cca2` (29 November 2026). Everything to do with AI has been removed. The rest of the notes app is unchanged and doesn't use this folder yet.

**Status:** the code type-checks, but it doesn't run yet. The parts of Joplin it depends on (data models, settings, commands, theme, app state) were not copied. They are replaced by type declarations in `stubs/` that have no implementation. Making it run means providing those modules, backed by the notes app's own storage.

## What's here

| Folder | Contents |
| --- | --- |
| `packages/editor/` | Joplin's `@joplin/editor` package, copied whole: the CodeMirror 6 Markdown editor and the ProseMirror rich-text editor, their commands, search, and plugin hooks. It depends on only a few Joplin modules. |
| `packages/app-desktop/gui/Sidebar/` | The sidebar: notebooks, tags, "All notes", note counts, expand and collapse, keyboard navigation, drag and drop. |
| `packages/app-desktop/gui/NoteEditor/` | The note editor screen: title bar, toolbar, the editor body (CodeMirror 6, CodeMirror 5, TinyMCE, plain text, whiteboard), the Markdown preview, status bar, tag bar, note lock panel, saving, and resource (attachment) handling. |
| `packages/app-desktop/` (other files) | The smaller components those two use, kept at their original paths so imports work unchanged: `Button`, `ToolbarButton`, `NoteToolbar`, `NoteTextViewer` and the `note-viewer/` iframe page, `ResizableLayout`, `ItemList`, `TagList`, `PasswordInput`, `ErrorBoundary` and a few hooks and utilities. |
| `packages/app-desktop/style.scss` | Stylesheet entry point for the copied components (compiles with Dart Sass). |
| `stubs/` | Type-only declarations (`.d.ts`) for the 211 Joplin modules the copied code imports but that were not copied, generated from Joplin's source. Each file starts with a `STUB` comment. |
| `LICENSE` | Joplin's licence (AGPL-3.0-or-later). |

Tests for the sidebar and note editor were not copied, because they need Joplin's database test harness. The editor package's own tests are included, but they also need the stubbed modules implemented before they can run.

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
npm run typecheck
```

`npm install` uses `.npmrc`, which skips install scripts (so Electron's binary isn't downloaded; only its types are needed) and accepts the same peer-dependency mismatches Joplin's yarn setup accepts. The type check uses Joplin's own compiler settings and covers all 329 copied source files.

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

The quickest part to get running is `packages/editor`: besides CodeMirror and ProseMirror it only needs `focusHandler`, `Setting`, `theme`, `Logger`, a few time, URL and HTML helpers, a slug function, and `resourceUtils`.

## Licence

Everything in this folder comes from Joplin and is licensed under AGPL-3.0-or-later (see `LICENSE`). If this code becomes part of the notes app, the app as a whole has to be distributed under the AGPL, with its source available to everyone who uses it, including people who only use the hosted version. The Joplin name, logos and icons are trademarks and not covered by this licence.
