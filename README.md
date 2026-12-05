# Notes

A notes app that runs in the browser and works offline: notebooks, tags, a Markdown editor with preview, a one-column layout on phones, a deep dark mode and an Underline button. It is the desktop screen of [Joplin](https://joplinapp.org), running in the browser, with everything to do with AI removed.

**Open the app:** https://transhumeta.github.io/notes-app/

- **Install it.** Android: in Chrome, tap the menu, then **Install app**. Desktop: in Chrome or Edge, click the install icon in the address bar. If you had installed the first Notes app, the installed app now opens this one.
- **Share to Notes (Android).** Once installed, Notes appears in Android's share sheet. Sharing a link or some text adds a note to the notebook you're in and opens it.
- **Backup and sync with GitHub.** Notes are saved in the browser first, and sent to your own **private** GitHub repository, one Markdown file per note. Other devices get the changes within seconds while the app is open. See [Backup and sync](#backup-and-sync).

## Backup and sync

The app uses the same GitHub connection and the same repository as the first Notes app, so on a device where you had connected the first app, there is nothing to set up: your notes from the first app are in the **Notes** notebook, and everything is kept in step.

**To connect a device** (once per device): press **Synchronise** at the bottom left. It opens the first app, where you choose **Set up sync** and follow the steps (create a token on GitHub and paste it, or on a phone, scan the QR code from **Settings → Show QR code** on your computer). Then come back to the app.

**When notes are sent:** when you open another note, 20 seconds after you stop typing, when you switch away from the app, and when you press **Synchronise**. While the app is open it checks for changes from your other devices every 10 seconds. A note changed on two devices at once is combined if the changes are on different lines; otherwise both versions are kept, one as a "(conflict copy)" note.

**The files:** each note is `notes/<id>.md` in the repository: the title on the first line, then the text. A note outside the Notes notebook, with tags, or that is a to-do starts with a short header:

```
---
notebook: Projects/Notes app
tags: ["ideas"]
todo: open
---
# Title
```

The sample notes in the Welcome notebook aren't sent unless you change them. Every version is in the repository's history on GitHub.

## The first app (retired)

The first Notes app is still at https://transhumeta.github.io/notes-app/classic/. It shows the same notes as the app (without notebooks), and it is where GitHub is connected. It gets no new features. See `classic/README.md`.

The Joplin app's old address, https://transhumeta.github.io/notes-app/joplin/, sends you here. Notes written there are here: browsers keep a site's data for the whole site, not one address.

## What's in this repository

| Folder or file | What it is |
| --- | --- |
| `app/` | The app's source: Joplin's code (`packages/`), its browser versions of Joplin's desktop parts (`platform/`), the start-up code and build (`src/`), and the tests. See `app/README.md`. |
| `index.html`, `sw.js`, `assets/` | The built app that GitHub Pages serves. Generated: don't edit them, run `npm run publish:pages` in `app/`. |
| `manifest.webmanifest`, `icons/` | Name, icons and share target for installing the app. |
| `classic/` | The first app, retired, served at `/notes-app/classic/`. Its GitHub sync (`classic/js/`) is also the app's: see `app/src/sync/`. |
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

`app/` comes from Joplin and is licensed under the **AGPL-3.0** (see `app/LICENSE`), and so is the app built from it. The AGPL requires the source to be available to everyone who uses the app, including the hosted version: this repository is public. The Joplin name, logos and icons are trademarks and not covered by the licence. `classic/` is a separate program, not affected, though its sync files (`classic/js/`) are also built into the app.
