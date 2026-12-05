# Fix checklist: phone sync stuck by paused background tabs

**Problem:** On Android, Chrome pauses Notes pages that are in the background. A paused page can be in the middle of a sync, holding the sync lock and an open database write. The installed app then can't sync or read its notes, and its status stays on "Sync now".

## Now: unstick the phone

- [x] **1. Close the extra Notes tabs.** In Chrome on the phone, close every `transhumeta.github.io/notes-app` tab, then reopen the installed app. (Or I close only those tabs over USB.)
- [x] **2. Check that the phone syncs.** The status shows **Synced**, and a test note written on the phone appears in `transhumeta/notes` on GitHub.

## App fixes (recommended)

- [x] **3. No sync when going into the background.** When the app is hidden, don't start a sync from the page. *(Main cause.)* Since v5 the app syncs only every 5 minutes while open, or on the sync button, so it no longer uses Android's background sync either.
- [x] **4. Take back a stuck lock.** If a sync waits more than about 10 seconds for the lock, take it over. This is safe because GitHub rejects saves based on an out-of-date version.
- [x] **5. Stop a sync before Chrome pauses the page.** Use Chrome's "about to pause" warning to cancel the running sync and release the lock.
- [x] **6. Don't let the app freeze on a blocked read.** If reading notes from the device takes too long, show "Waiting for another Notes window…" instead of hanging.

## App fixes (optional)

- [ ] **7. Only one copy of the app active.** When a new window or tab opens, older ones stop syncing and show "Notes is open in another window".
- [ ] **8. Open links in the installed app.** Ask Chrome to reuse the open app window for the QR link, instead of opening a new tab. *(First check that Android supports this.)*
- [ ] **9. Move all syncing to the service worker.** Most robust, but the biggest change. Only if problems continue after 3–6.

## Testing and release

- [x] **10. New test: page paused mid-sync.** Pause a background page during a sync and check that the visible app still syncs within about 10 seconds.
- [x] **11. Run all existing tests** (app, PWA and live site).
- [x] **12. Bump `VERSION` in `sw.js`**, commit and push. Then on the phone, tap **Reload** on the "new version" banner.
- [ ] **13. Re-check the phone over USB.** It's connected, the lock is free, and its last sync time is current.
