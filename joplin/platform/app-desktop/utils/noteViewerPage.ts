// Written for notes-app: the note viewer page (Joplin's gui/note-viewer/index.html
// with its scripts and the renderer's stylesheets inline), put together by
// demo/app/build.mjs. The desktop app loads the same page from disk.
//
// It is loaded when the preview first needs it rather than with the rest of
// the app (in the GitHub Pages build it is a separate file of about 400 KB).
import { useEffect, useState } from 'react';

let page: string | null = null;
let loading: Promise<string> | null = null;

export const loadNoteViewerPage = () => {
	loading ??= import('notes-app:note-viewer-page').then(module => {
		page = module.default;
		return page;
	});
	return loading;
};

// The page, or null until it has loaded.
export const useNoteViewerPage = () => {
	const [current, setCurrent] = useState(page);
	useEffect(() => {
		if (current) return () => {};
		let cancelled = false;
		void loadNoteViewerPage().then(loaded => {
			if (!cancelled) setCurrent(loaded);
		});
		return () => { cancelled = true; };
	}, [current]);
	return current;
};
