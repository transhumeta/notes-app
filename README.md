# Notes

A small notes app that works offline, with optional backup and sync to your own **private** GitHub repository. You can install it on Windows, macOS or Linux (Chrome or Edge) and on Android (Chrome).

**Open the app:** https://transhumeta.github.io/notes-app/

## How it works

- **No account needed to start.** Open the app and write. Notes are saved in the browser on that device. Connect GitHub whenever you want a backup or sync across devices, and notes you've already written are uploaded then. Until you connect, the app shows **Not backed up**, and **Download all notes (.zip)** in Settings saves a copy of everything.
- **No server.** The app is a few static files hosted by GitHub Pages. It talks directly to the GitHub API from your browser.
- **Notes are Markdown files.** Each note is saved as `notes/<id>.md` in a separate private repository. The first line is the note's title. Every save is a commit, so the repository's history is your version history.
- **Device first, GitHub second.** Notes are saved on the device right away (in IndexedDB) and synced to GitHub a few seconds later, or when you're back online. If the app is closed while offline, Chrome can still send the changes in the background once the connection returns.
- **Conflicts never lose data.** If the same note is changed on two devices before they sync, the other device's version is kept and this device's version is saved as a separate "(conflict copy)" note.
- **Share to Notes (Android).** Once installed, Notes appears in Android's share sheet. Sharing a link or some text creates a new note.

## Install it

Open the app link above.
- **Android:** in Chrome, tap the menu, then **Install app** (or **Add to Home screen**).
- **Desktop:** in Chrome or Edge, click the install icon at the right of the address bar.

## Turn on backup and sync (optional)

1. Create a token: open [New fine-grained token](https://github.com/settings/personal-access-tokens/new) on GitHub.
   - **Repository access:** choose *Only select repositories*, then pick your notes repository.
   - **Permissions:** set *Contents* to **Read and write**.
   - Use a separate token for each device. If you lose a device, you can revoke just its token.
2. In the app, tap **Not backed up** (or **Set up sync**). Enter the repository (for example `transhumeta/notes`) and paste the token.

The token is stored only in that browser and is sent only to `api.github.com`. The app refuses to connect to a public repository.

In **Settings** you can disconnect at any time:
- **Disconnect from GitHub** keeps your notes on the device. If you reconnect to the same repository later, any changes made in the meantime are synced. If you connect a different repository, all the notes are uploaded there.
- **Disconnect and remove notes from this device** also deletes the copy on the device. Your notes stay on GitHub.

## Making changes to the app

The app is plain HTML, CSS and JavaScript, with no build step.

| File | What it does |
| --- | --- |
| `index.html`, `styles.css` | Layout and styling |
| `js/app.js` | User interface |
| `js/sync.js` | Syncing between the device and GitHub, including conflict handling |
| `js/github.js` | GitHub API calls |
| `js/db.js` | Storage on the device (IndexedDB) |
| `js/zip.js` | Builds the .zip for "Download all notes" |
| `sw.js` | Service worker: offline copy of the app and background sync |
| `manifest.webmanifest` | Name, icons and share target for installing |

**When you change any file, also change `VERSION` in `sw.js`** (for example `v1` to `v2`). Without that, installed copies keep running the old version. Open copies then show a "A new version is ready" banner with a **Reload** button.
