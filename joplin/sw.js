// The app that was in joplin/ is now at the top of the site, with its own
// service worker. Browsers that kept a copy of the old page here get this
// file the next time they check for an update: it removes that copy and
// itself, so that joplin/ shows the page that sends them to the new address.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
	event.waitUntil((async () => {
		const keys = await caches.keys();
		await Promise.all(keys.filter(k => k.startsWith('joplin-')).map(k => caches.delete(k)));
		await self.registration.unregister();
		for (const client of await self.clients.matchAll({ type: 'window' })) client.navigate('../').catch(() => {});
	})());
});
