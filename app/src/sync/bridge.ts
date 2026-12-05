// Written for notes-app: keeps this app's notes (Joplin's database) in step
// with the notes the GitHub sync works on (the 'notes-app' database of the
// first app, see classicEngine.ts). Run after every change on either side.
//
// Each linked pair remembers the file content both sides last agreed on.
// Compared with it, a note changed in the app is written to the sync
// database (to be sent to GitHub), and a file changed by the sync (from
// another device, or the first app) is written to the app. If both changed,
// the file's version wins and the app's version is kept as a "(conflict
// copy)" note. Notes on one side only are added to the other.
import BaseModel from '@joplin/lib/BaseModel';
import Folder from '@joplin/lib/models/Folder';
import Note from '@joplin/lib/models/Note';
import Tag from '@joplin/lib/models/Tag';
import { FolderEntity, NoteEntity } from '@joplin/lib/services/database/types';
import { ClassicNote, NotesDB, NotesSync } from './classicEngine';
import { DEFAULT_NOTEBOOK, NoteState, normaliseTags, parseNote, sameState, serialiseNote } from './noteFormat';
import { isUnchangedSample } from '../sampleNotes';

interface Link {
	// The app's note id.
	j: string;
	// The file content both sides last agreed on.
	c: string;
}
type Links = Record<string, Link>;
const LINKS_KEY = 'appLinks';

export interface BridgeResult {
	// Notes added, changed or removed in the app.
	appChanged: boolean;
	// Notes added, changed or removed in the sync database.
	syncChanged: boolean;
}

type AppNote = Required<Pick<NoteEntity, 'id' | 'title' | 'body' | 'parent_id' | 'is_todo' | 'todo_completed' | 'deleted_time' | 'is_conflict' | 'updated_time' | 'user_updated_time'>>;

// Created time from the sync id (20261128-153012-k3x9: UTC time + random).
const createdFromId = (id: string) => {
	const m = /^(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})/.exec(id);
	return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) : Date.now();
};

class Notebooks {
	private byId = new Map<string, FolderEntity>();
	public constructor(folders: FolderEntity[]) {
		for (const folder of folders) this.byId.set(folder.id, folder);
	}

	// '' for the default notebook.
	public pathOf(folderId: string) {
		const parts: string[] = [];
		const seen = new Set<string>();
		let folder = this.byId.get(folderId);
		while (folder && !seen.has(folder.id)) {
			seen.add(folder.id);
			parts.unshift(folder.title.replace(/\//g, '∕'));
			folder = this.byId.get(folder.parent_id);
		}
		const path = parts.join('/');
		return path === DEFAULT_NOTEBOOK ? '' : path;
	}

	public async idOf(path: string) {
		const parts = (path || DEFAULT_NOTEBOOK).split('/').map(p => p.trim()).filter(Boolean);
		let parentId = '';
		for (const title of parts.length ? parts : [DEFAULT_NOTEBOOK]) {
			let folder = [...this.byId.values()].find(f => f.parent_id === parentId && f.title.replace(/\//g, '∕') === title);
			if (!folder) {
				folder = await Folder.save({ title, parent_id: parentId });
				this.byId.set(folder.id, folder);
			}
			parentId = folder.id;
		}
		return parentId;
	}
}

const todoOf = (note: AppNote): NoteState['todo'] => (note.is_todo ? (note.todo_completed ? 'done' : 'open') : '');

const appFields = (state: NoteState) => ({
	title: state.title,
	body: state.body,
	is_todo: state.todo ? 1 : 0,
	todo_completed: state.todo === 'done' ? Date.now() : 0,
});

let running: Promise<BridgeResult> | null = null;
let again = false;

// One pass at a time; a request during a pass runs one more pass after it.
export default function runBridge(): Promise<BridgeResult> {
	if (running) {
		again = true;
		return running;
	}
	running = (async () => {
		const total: BridgeResult = { appChanged: false, syncChanged: false };
		try {
			do {
				again = false;
				const result = await bridgeOnce();
				total.appChanged ||= result.appChanged;
				total.syncChanged ||= result.syncChanged;
			} while (again);
		} finally {
			running = null;
		}
		return total;
	})();
	return running;
}

// For tests: set globalThis.notesAppDebugBridge = true to log each step.
const debug = (...args: unknown[]) => {
	if ((globalThis as { notesAppDebugBridge?: boolean }).notesAppDebugBridge) console.info('bridge:', ...args);
};

const bridgeOnce = async (): Promise<BridgeResult> => {
	const result: BridgeResult = { appChanged: false, syncChanged: false };
	const records = new Map((await NotesDB.getAll()).map(r => [r.id, r]));
	const links: Links = { ...((await NotesDB.kvGet<Links>(LINKS_KEY)) ?? {}) };

	const appNotes = await Note.modelSelectAll<AppNote>('SELECT id, title, body, parent_id, is_todo, todo_completed, deleted_time, is_conflict, updated_time, user_updated_time FROM notes');
	const byId = new Map(appNotes.map(n => [n.id, n]));
	const notebooks = new Notebooks(await Folder.modelSelectAll<FolderEntity>('SELECT id, title, parent_id FROM folders WHERE deleted_time = 0'));
	const tagRows = await BaseModel.db().selectAll<{ note_id: string; title: string }>('SELECT note_tags.note_id, tags.title FROM note_tags INNER JOIN tags ON tags.id = note_tags.tag_id');
	const tagsByNote = new Map<string, string[]>();
	for (const row of tagRows) tagsByNote.set(row.note_id, [...(tagsByNote.get(row.note_id) ?? []), row.title]);

	const stateOf = (note: AppNote): NoteState => ({
		title: note.title,
		body: note.body,
		notebook: notebooks.pathOf(note.parent_id),
		tags: normaliseTags(tagsByNote.get(note.id) ?? []),
		todo: todoOf(note),
	});

	const isLive = (note: AppNote | undefined) => !!note && !note.deleted_time && !note.is_conflict;

	const setTags = async (noteId: string, tags: string[]) => {
		const current = normaliseTags(tagsByNote.get(noteId) ?? []);
		if (current.join('\n') !== normaliseTags(tags).join('\n')) await Tag.setNoteTagsByTitles(noteId, tags);
	};

	// The file's version into the app: a new note, or over an existing one.
	const writeToApp = async (content: string, existingId: string | null, recordId: string, updatedAt: number) => {
		const parsed = parseNote(content);
		const parent_id = await notebooks.idOf(parsed.notebook);
		debug(existingId ? 'update app note' : 'new app note', recordId, existingId, parsed.title);
		const saved = await Note.save(existingId
			? { id: existingId, parent_id, ...appFields(parsed) }
			: { parent_id, ...appFields(parsed), user_created_time: createdFromId(recordId), user_updated_time: updatedAt });
		await setTags(saved.id, parsed.tags);
		result.appChanged = true;
		return saved.id as string;
	};

	// What this pass removed, since the lists read at its start don't show it.
	const trashedNotes = new Set<string>();
	const removedRecords = new Set<string>();

	const trashInApp = async (noteId: string) => {
		debug('trash app note', noteId);
		trashedNotes.add(noteId);
		await Note.batchDelete([noteId], { toTrash: true, sourceDescription: 'Deleted on another device' });
		result.appChanged = true;
	};

	// Unchanged since both sides last agreed?
	const unchangedSince = (note: AppNote, link: Link) => sameState(stateOf(note), parseNote(link.c));

	for (const [recordId, link] of Object.entries(links)) {
		const record = records.get(recordId);
		const note = byId.get(link.j);
		const recordGone = !record || record.deleted;

		if (recordGone) {
			// Deleted on another device (or in the first app): remove it here
			// too, unless it was changed here since, in which case it is sent
			// again as a new note.
			if (isLive(note) && unchangedSince(note, link)) await trashInApp(note.id);
			delete links[recordId];
			continue;
		}

		const recordChanged = record.content !== link.c;
		if (!isLive(note)) {
			if (recordChanged) {
				// Deleted here, but changed on another device since: bring it back.
				links[recordId] = { j: await writeToApp(record.content, null, recordId, record.updatedAt), c: record.content };
			} else {
				debug('delete record', recordId);
				removedRecords.add(recordId);
				await NotesDB.update(recordId, current => (!current ? undefined : current.sha ? { ...current, deleted: true, dirty: true, updatedAt: Date.now() } : null));
				result.syncChanged = true;
				delete links[recordId];
			}
			continue;
		}

		const appChanged = !unchangedSince(note, link);
		if (recordChanged && appChanged && !sameState(stateOf(note), parseNote(record.content))) {
			// Changed on both sides: the file's version, and this one as a copy.
			const mine = stateOf(note);
			await writeToApp(record.content, note.id, recordId, record.updatedAt);
			const copyContent = serialiseNote({ ...mine, title: `${mine.title || 'Untitled'} (conflict copy)` });
			const copyId = NotesSync.newId();
			await NotesDB.put({ id: copyId, content: copyContent, updatedAt: Date.now(), sha: null, dirty: true, deleted: false });
			links[copyId] = { j: await writeToApp(copyContent, null, copyId, Date.now()), c: copyContent };
			links[recordId] = { j: note.id, c: record.content };
			result.syncChanged = true;
		} else if (recordChanged) {
			if (appChanged || !sameState(stateOf(note), parseNote(record.content))) await writeToApp(record.content, note.id, recordId, record.updatedAt);
			links[recordId] = { j: note.id, c: record.content };
		} else if (appChanged) {
			const content = serialiseNote(stateOf(note), record.content);
			const written = await NotesDB.update(recordId, current => (current && !current.deleted && current.content === record.content
				? { ...current, content, dirty: true, updatedAt: note.user_updated_time || Date.now() }
				: undefined));
			if (written) {
				links[recordId] = { j: note.id, c: content };
				result.syncChanged = true;
			}
		}
	}

	// Files with no note here yet: from another device, or written in the first app.
	const linkedRecords = new Set(Object.keys(links));
	for (const record of records.values()) {
		if (linkedRecords.has(record.id) || removedRecords.has(record.id) || record.deleted || !record.content.trim()) continue;
		links[record.id] = { j: await writeToApp(record.content, null, record.id, record.updatedAt), c: record.content };
	}

	// Notes with no file yet: written here.
	const linkedNotes = new Set(Object.values(links).map(l => l.j));
	for (const note of appNotes) {
		if (linkedNotes.has(note.id) || trashedNotes.has(note.id) || !isLive(note)) continue;
		if (!note.title.trim() && !note.body.trim()) continue;
		if (isUnchangedSample(note.title, note.body)) continue;
		const content = serialiseNote(stateOf(note));
		const record: ClassicNote = { id: NotesSync.newId(), content, updatedAt: note.user_updated_time || note.updated_time, sha: null, dirty: true, deleted: false };
		debug('new record', record.id, note.id, note.title);
		await NotesDB.put(record);
		links[record.id] = { j: note.id, c: content };
		result.syncChanged = true;
	}

	await NotesDB.kvSet(LINKS_KEY, links);
	return result;
};

// The sync id (file name) of an app note, if it has one yet.
export const recordIdOfNote = async (noteId: string) => {
	const links = (await NotesDB.kvGet<Links>(LINKS_KEY)) ?? {};
	return Object.keys(links).find(recordId => links[recordId].j === noteId) ?? null;
};

// Puts a file's content into an app note (restoring an earlier version). The
// next pass sees the change and sends it like any edit.
export const restoreNoteContent = async (noteId: string, content: string) => {
	const parsed = parseNote(content);
	const notebooks = new Notebooks(await Folder.modelSelectAll<FolderEntity>('SELECT id, title, parent_id FROM folders WHERE deleted_time = 0'));
	const parent_id = await notebooks.idOf(parsed.notebook);
	await Note.save({ id: noteId, parent_id, ...appFields(parsed) });
	await Tag.setNoteTagsByTitles(noteId, parsed.tags);
};
