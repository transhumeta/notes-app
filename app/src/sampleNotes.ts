// Written for notes-app: the notebooks, tags and notes the browser demo
// starts with. They are saved with Joplin's own models, exactly as notes
// created in the app are.
import Folder from '@joplin/lib/models/Folder';
import Note from '@joplin/lib/models/Note';
import Tag from '@joplin/lib/models/Tag';
import Setting from '@joplin/lib/models/Setting';

interface SampleNote {
	title: string;
	body: string;
	tags?: string[];
	isTodo?: boolean;
	done?: boolean;
	// How long ago the note was last changed, in hours, so the list has a natural order.
	hoursAgo: number;
}

interface SampleFolder {
	title: string;
	notes: SampleNote[];
	children?: SampleFolder[];
}

const startHere = `# Start here

This is the Joplin desktop screen running in a browser tab: Joplin's own sidebar, note list and editor, with the parts that need a desktop computer (encryption, plugins, attachments) left out.

- **Notebooks and tags** are on the left. Right-click one for more options, or drag notes onto it.
- **Notes** are in the middle. Use the buttons above the list to add a note or a to-do, and the sort buttons to change the order.
- **The editor** is on the right, with the preview next to it. The layout button at the top right, next to the date, shows the editor, the preview or both (Ctrl+L or Cmd+L does the same).

Everything you write is kept in this browser first, so it is still here when you come back, even offline. Press **Synchronise** at the bottom left to back up your notes to your own private GitHub repository and sync them between your devices.

Try it: change this note, make a notebook, or tick an item in the list below.

- [x] Open the demo
- [ ] Write a note
- [ ] Tag it
`;

// The text before backup to GitHub, so that unchanged copies of it are
// still recognised as samples (isUnchangedSample).
const startHereBefore20261205 = `# Start here

This is the Joplin desktop screen running in a browser tab: Joplin's own sidebar, note list and editor, with the parts that need a desktop computer (sync, encryption, plugins, attachments) left out.

- **Notebooks and tags** are on the left. Right-click one for more options, or drag notes onto it.
- **Notes** are in the middle. Use the buttons above the list to add a note or a to-do, and the sort buttons to change the order.
- **The editor** is on the right, with the preview next to it. The layout button at the top right, next to the date, shows the editor, the preview or both (Ctrl+L or Cmd+L does the same).

Everything you write is kept in this browser (in its local storage for websites), so it is still here when you come back. Nothing is sent anywhere, which also means notes don't sync between your devices yet, and clearing this site's data in your browser deletes them.

Try it: change this note, make a notebook, or tick an item in the list below.

- [x] Open the demo
- [ ] Write a note
- [ ] Tag it
`;

const markdown = `# Markdown and the preview

Notes are written in Markdown. The preview on the right shows how they look.

## Text

You can write **bold**, *italic*, ~~struck out~~, \`inline code\` and [links](https://joplinapp.org).

> Quotes look like this.

## Lists

1. First
2. Second
   - A nested point
   - Another one

- [ ] A checkbox you can tick in the preview
- [x] One that is already done

## Tables

| Day     | Task           | Hours |
|---------|----------------|------:|
| Monday  | Plan the week  |     1 |
| Tuesday | Write the notes |    3 |

## Code

\`\`\`ts
function greet(name: string) {
	return \`Hello, \${name}!\`;
}
\`\`\`

## Maths

Inline maths: $e^{i\\pi} + 1 = 0$

$$
\\int_0^1 x^2 \\, dx = \\frac{1}{3}
$$
`;

const shortcuts = `# Keyboard shortcuts

Joplin's shortcuts work here too, except for the ones your browser keeps for itself (such as Ctrl+N, Ctrl+T and Ctrl+W, which open and close tabs).

| Action | Windows and Linux | Mac |
|--------|-------------------|-----|
| Bold, italic | Ctrl+B, Ctrl+I | Cmd+B, Cmd+I |
| Insert a link | Ctrl+K | Cmd+K |
| Show or hide the preview | Ctrl+L | Cmd+L |
| Show or hide the sidebar | F10 | Cmd+Shift+S |
| Search in the note | Ctrl+F | Cmd+F |
| Insert the date and time | Ctrl+Shift+T | Cmd+Shift+T |
| Go to the note title | Ctrl+Shift+N | Cmd+Shift+N |
`;

const roadmap = `# Roadmap

## Now

- [x] Copy Joplin's sidebar and editor
- [x] Run the editor on its own
- [x] Run the full screen with sample notes
- [ ] Keep notes in the app's own storage

## Later

- [ ] Attachments
- [ ] Sync between devices
`;

const meeting = `# Meeting notes, 24 November

**Present:** Ada, Sam, Priya

## Decisions

- Keep Joplin's layout: notebooks, note list, editor.
- Notes stay in the browser for now.

## Actions

- [ ] Sam: try the demo on a phone
- [ ] Priya: list the settings we need
`;

const readingList = `# Reading list

- *The Pragmatic Programmer*, Hunt and Thomas
- *How to Take Smart Notes*, Sönke Ahrens
- *A Philosophy of Software Design*, John Ousterhout
`;

const groceries = `- [ ] Coffee beans
- [ ] Oat milk
- [x] Bread
`;

const sampleFolders: SampleFolder[] = [
	{
		title: 'Welcome',
		notes: [
			{ title: 'Keyboard shortcuts', body: shortcuts, hoursAgo: 3 },
			{ title: 'Markdown and the preview', body: markdown, tags: ['guide'], hoursAgo: 2 },
			{ title: 'Start here', body: startHere, tags: ['guide', 'important'], hoursAgo: 1 },
		],
	},
	{
		title: 'Projects',
		notes: [
			{ title: 'Ideas', body: '- A dark theme for the preview\n- Export a notebook as one Markdown file\n', tags: ['ideas'], hoursAgo: 40 },
		],
		children: [
			{
				title: 'Notes app',
				notes: [
					{ title: 'Meeting notes, 24 November', body: meeting, hoursAgo: 30 },
					{ title: 'Roadmap', body: roadmap, tags: ['important'], hoursAgo: 20 },
				],
			},
		],
	},
	{
		title: 'Personal',
		notes: [
			{ title: 'Reading list', body: readingList, tags: ['reading'], hoursAgo: 60 },
			{ title: 'Groceries', body: groceries, isTodo: true, hoursAgo: 8 },
			{ title: 'Call the dentist', body: '', isTodo: true, done: true, hoursAgo: 50 },
		],
	},
];

const saveFolder = async (folder: SampleFolder, parentId: string, now: number) => {
	const saved = await Folder.save({ title: folder.title, parent_id: parentId });

	for (const note of folder.notes) {
		const time = now - note.hoursAgo * 60 * 60 * 1000;
		const savedNote = await Note.save({
			title: note.title,
			body: note.body,
			parent_id: saved.id,
			is_todo: note.isTodo ? 1 : 0,
			todo_completed: note.done ? time : 0,
			created_time: time,
			updated_time: time,
			user_created_time: time,
			user_updated_time: time,
		}, { autoTimestamp: false });
		if (note.tags) await Tag.setNoteTagsByTitles(savedNote.id, note.tags);
	}

	for (const child of folder.children ?? []) {
		await saveFolder(child, saved.id, now);
	}

	return saved;
};

// "all" for the demo; "welcome" (the GitHub Pages build, for everyday use)
// starts with the Welcome notebook only.
const sampleSet = process.env.NOTES_APP_SAMPLES === 'welcome' ? 'welcome' : 'all';

export default async function addSampleNotes() {
	const now = Date.now();
	let welcomeId = '';
	const folders = sampleSet === 'welcome' ? sampleFolders.filter(f => f.title === 'Welcome') : sampleFolders;
	for (const folder of folders) {
		const saved = await saveFolder(folder, '', now);
		if (folder.title === 'Welcome') welcomeId = saved.id;
	}
	// Open the Welcome notebook first, with the editor and the preview side by side.
	Setting.setValue('activeFolderId', welcomeId);
	Setting.setValue('noteVisiblePanes', ['editor', 'viewer']);
}

// The sample notes as they are when added. Unchanged ones aren't backed up
// to GitHub: every new browser has its own copy.
const sampleKeys = (() => {
	const keys = new Set<string>();
	const visit = (folder: SampleFolder) => {
		for (const note of folder.notes) keys.add(`${note.title}\n${note.body}`);
		for (const child of folder.children ?? []) visit(child);
	};
	sampleFolders.forEach(visit);
	keys.add(`Start here\n${startHereBefore20261205}`);
	return keys;
})();

export const isUnchangedSample = (title: string, body: string) => sampleKeys.has(`${title}\n${body}`);
