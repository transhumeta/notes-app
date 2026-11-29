# Notes

A small notes app that works offline, with optional backup and sync to your own **private** GitHub repository. You can install it on Windows, macOS or Linux (Chrome or Edge) and on Android (Chrome).

**Open the app:** https://transhumeta.github.io/notes-app/

## How it works

- **No account needed to start.** Open the app and write. Notes are saved in the browser on that device. Connect GitHub whenever you want a backup or sync across devices, and notes you've already written are uploaded then. Until you connect, the app shows **Not backed up**, and **Download all notes (.zip)** in Settings saves a copy of everything.
- **No server.** The app is a few static files hosted by GitHub Pages. It talks directly to the GitHub API from your browser.
- **Notes are Markdown files.** Each note is saved as `notes/<id>.md` in a separate private repository. The first line is the note's title. Every save is a commit, so the repository's history is your version history.
- **Device first, GitHub second.** Notes are saved on the device right away (in IndexedDB). A note you changed is sent to GitHub **as soon as you leave it** (back to the list, or opening or creating another note), and anything else is sent **every 5 minutes while the app is open**, or straight away when you press the sync button. While the app is open, it also **checks every 10 seconds for changes synced from your other devices** and shows them by itself (download only: one small request when nothing changed). If the app was closed for longer than 5 minutes, it syncs as soon as you open it. Changes made just before closing the app are sent at the next sync after you reopen it.
- **Conflicts never lose data.** If the same note is changed on two devices before they sync, the other device's version is kept and this device's version is saved as a separate "(conflict copy)" note.
- **Share to Notes (Android).** Once installed, Notes appears in Android's share sheet. Sharing a link or some text creates a new note.

## Install it

Open the app link above.
- **Android:** in Chrome, tap the menu, then **Install app** (or **Add to Home screen**).
- **Desktop:** in Chrome or Edge, click the install icon at the right of the address bar.

## Turn on backup and sync (optional)

**On your computer:**
1. In the app, click **Not backed up** (or **Set up sync**).
2. Click **Create a token on GitHub**. GitHub's token page opens with the name, a one-year expiry and the right permission (*Contents: Read and write*) already filled in. Under **Repository access**, choose **Only select repositories** and pick your notes repository. Then click **Generate token** and copy it.
3. Back in the app, click **Paste**. The app finds your notes repository by itself and connects.

**On your phone:** on the computer, open **Settings** and choose **Show QR code**. Scan it with the phone's camera. The phone opens the app and connects to the same repository, with no typing needed. The code hides itself after two minutes, because anyone who sees it could read your notes.

The token is stored only in the browser and is sent only to `api.github.com`. The app refuses to connect to a public repository. When the token expires (after a year), the app shows **Token rejected**. Click it and repeat steps 2 and 3.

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
| `js/vendor/qrcode.js` | [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 2.0.4 by Kazuhiko Arase (MIT), unmodified. Draws the phone setup QR code. |
| `sw.js` | Service worker: offline copy of the app |
| `manifest.webmanifest` | Name, icons and share target for installing |

**When you change any file, also change `VERSION` in `sw.js`** (for example `v1` to `v2`). Without that, installed copies keep running the old version. Open copies then show a "A new version is ready" banner with a **Reload** button.
