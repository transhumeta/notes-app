# Notes

A notes app that runs in the browser and works offline: notebooks, tags, a Markdown editor with preview, a one-column layout on phones, a deep dark mode and an Underline button. It is the desktop screen of [Joplin](https://joplinapp.org), running in the browser, with everything to do with AI removed.

**Open the app:** https://transhumeta.github.io/notes-app/

- **Install it.** Android: in Chrome, tap the menu, then **Install app**. Desktop: in Chrome or Edge, click the install icon in the address bar. If you had installed the first Notes app, the installed app now opens this one.
- **Share to Notes (Android).** Once installed, Notes appears in Android's share sheet. Sharing a link or some text adds a note to the notebook you're in and opens it.
- **Your notes stay in the browser on that device.** It doesn't sync or back up yet.

## The first app (retired)

The first Notes app, which syncs with a private GitHub repository, is still at https://transhumeta.github.io/notes-app/classic/, unchanged. Notes written in it are there, and its sync keeps working. It gets no new features. See `classic/README.md`.

The Joplin app's old address, https://transhumeta.github.io/notes-app/joplin/, sends you here. Notes written there are here: browsers keep a site's data for the whole site, not one address.

## What's in this repository

| Folder or file | What it is |
| --- | --- |
| `app/` | The app's source: Joplin's code (`packages/`), its browser versions of Joplin's desktop parts (`platform/`), the start-up code and build (`src/`), and the tests. See `app/README.md`. |
| `index.html`, `sw.js`, `assets/` | The built app that GitHub Pages serves. Generated: don't edit them, run `npm run publish:pages` in `app/`. |
| `manifest.webmanifest`, `icons/` | Name, icons and share target for installing the app. |
| `classic/` | The first app, retired, served at `/notes-app/classic/`. |
| `joplin/` | Sends the old address to the new one, and removes the old offline copy. |

## Changing the app

```
cd app
npm install
npm run typecheck
npm test
npm run test:browser
```

After changing anything the app uses, commit, run `npm run publish:pages` in `app/`, then `git push`. That builds the files GitHub Pages serves and commits them in two commits, so that the app loads its files from jsDelivr (much faster than GitHub Pages in some places). See `app/README.md`.

## Licence

`app/` comes from Joplin and is licensed under the **AGPL-3.0** (see `app/LICENSE`), and so is the app built from it. The AGPL requires the source to be available to everyone who uses the app, including the hosted version: this repository is public. The Joplin name, logos and icons are trademarks and not covered by the licence. `classic/` is a separate program, not affected.
