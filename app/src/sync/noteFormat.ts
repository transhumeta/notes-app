// Written for notes-app: how a note is written as a Markdown file in the
// GitHub repository (notes/<id>.md), and read back.
//
//   ---
//   notebook: Projects/Notes app
//   tags: ["ideas", "important"]
//   todo: open
//   ---
//   # Title
//
//   Body
//
// The header (YAML front matter) is there only when it has something to
// say: a note in the default notebook ("Notes"), without tags, that isn't a
// to-do, is just the title line and the body. That is also the format of the
// first app (classic/), so its notes read as they are. Header lines this app
// doesn't know are kept as they are.

export type TodoState = '' | 'open' | 'done';

export interface NoteState {
	title: string;
	body: string;
	// Notebook path, '/' between levels; '' for the default notebook.
	notebook: string;
	tags: string[];
	todo: TodoState;
}

interface ParsedNote extends NoteState {
	// Header lines kept as they are.
	extra: string[];
	// How the title line was written: with '# ', and with a blank line after it.
	hashTitle: boolean;
	blankAfterTitle: boolean;
}

export const DEFAULT_NOTEBOOK = 'Notes';

const unquote = (value: string) => {
	const v = value.trim();
	if (v.startsWith('"')) {
		try {
			return String(JSON.parse(v));
		} catch {
			return v.slice(1, -1);
		}
	}
	if (v.startsWith('\'') && v.endsWith('\'') && v.length >= 2) return v.slice(1, -1).replace(/''/g, '\'');
	return v;
};

const parseList = (value: string): string[] => {
	const v = value.trim();
	if (!v) return [];
	if (v.startsWith('[')) {
		try {
			const parsed = JSON.parse(v);
			if (Array.isArray(parsed)) return parsed.map(String);
		} catch {
			// A YAML list that isn't JSON: [a, b]
		}
		return v.slice(1, v.endsWith(']') ? -1 : undefined).split(',').map(unquote).filter(Boolean);
	}
	return v.split(',').map(unquote).filter(Boolean);
};

// A YAML string: plain when it is safe to write plainly, otherwise JSON
// (a double-quoted YAML string).
const yamlString = (value: string) => (/^[\p{L}\p{N}][\p{L}\p{N} ._()&'/-]*$/u.test(value) && !value.endsWith(' ') ? value : JSON.stringify(value));

export const normaliseTags = (tags: string[]) => [...new Set(tags.map(t => t.trim().toLowerCase()).filter(Boolean))].sort();

export const parseNote = (content: string): ParsedNote => {
	let text = String(content ?? '').replace(/\r\n/g, '\n');
	const note: ParsedNote = { title: '', body: '', notebook: '', tags: [], todo: '', extra: [], hashTitle: true, blankAfterTitle: true };

	if (text.startsWith('---\n')) {
		const end = text.indexOf('\n---', 3);
		const after = end + 4;
		if (end >= 0 && (after === text.length || text[after] === '\n')) {
			for (const line of text.slice(4, end).split('\n')) {
				const match = /^([A-Za-z_][\w-]*):(.*)$/.exec(line);
				const key = match?.[1];
				if (key === 'notebook') note.notebook = unquote(match[2]);
				else if (key === 'tags') note.tags = normaliseTags(parseList(match[2]));
				else if (key === 'todo') note.todo = unquote(match[2]) === 'done' ? 'done' : 'open';
				else if (line.trim()) note.extra.push(line);
			}
			text = text.slice(after + 1);
		}
	}
	if (note.notebook === DEFAULT_NOTEBOOK) note.notebook = '';

	// The title is the first line that isn't empty, as in the first app.
	const lines = text.split('\n');
	let i = 0;
	while (i < lines.length - 1 && !lines[i].trim()) i++;
	const titleLine = lines[i] ?? '';
	note.hashTitle = /^\s*#{1,6}(\s|$)/.test(titleLine);
	note.title = titleLine.replace(/^\s*#{1,6}(\s+|$)/, '').trim();
	const rest = lines.slice(i + 1);
	note.blankAfterTitle = rest.length > 1 && rest[0] === '';
	note.body = (note.blankAfterTitle ? rest.slice(1) : rest).join('\n');
	return note;
};

export const sameState = (a: NoteState, b: NoteState) => a.title === b.title
	&& a.body === b.body
	&& (a.notebook || '') === (b.notebook || '')
	&& a.todo === b.todo
	&& normaliseTags(a.tags).join('\n') === normaliseTags(b.tags).join('\n');

// The file content for a note. With the previous content, keeps it as it is
// if nothing changed, and otherwise keeps its header lines and title style.
export const serialiseNote = (state: NoteState, previous: string | null = null) => {
	const prev = previous === null ? null : parseNote(previous);
	if (prev && sameState(prev, state)) return previous;

	const header = [...(prev?.extra ?? [])];
	const notebook = state.notebook === DEFAULT_NOTEBOOK ? '' : state.notebook;
	if (notebook) header.push(`notebook: ${yamlString(notebook)}`);
	const tags = normaliseTags(state.tags);
	if (tags.length) header.push(`tags: ${JSON.stringify(tags)}`);
	if (state.todo) header.push(`todo: ${state.todo}`);

	// An empty title still needs its line, or the first line of the body
	// would be read as the title.
	const hash = prev ? prev.hashTitle || !state.title.trim() : true;
	const titleLine = hash ? `# ${state.title}` : state.title;
	const blank = (prev ? prev.blankAfterTitle : true) || state.body.startsWith('\n') || !state.body;
	const body = state.body ? `${blank ? '\n' : ''}${state.body}` : '';
	return `${header.length ? `---\n${header.join('\n')}\n---\n` : ''}${titleLine}\n${body}`;
};
