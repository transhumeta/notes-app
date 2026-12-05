// Written for notes-app: earlier versions of a note and deleted notes, from
// the repository's history on GitHub (as in the first app: every save is a
// commit, with "Add note:", "Update note:" or "Delete note:" and the title).
import { CommitInfo, GitHub, GitHubConfig, NotesDB, notePath } from './classicEngine';

export const listVersions = (config: GitHubConfig, recordId: string) => GitHub.listCommits(config, notePath(recordId), 30);

export const versionContent = async (config: GitHubConfig, recordId: string, commitSha: string) => (await GitHub.getFile(config, notePath(recordId), commitSha))?.content ?? null;

export interface DeletedNote extends CommitInfo {
	title: string;
}

const DELETE_PREFIX = 'Delete note: ';

// Notes deleted on any device, newest first.
export const listDeleted = async (config: GitHubConfig): Promise<DeletedNote[]> => {
	const commits = (await GitHub.listCommits(config, 'notes', 100)).filter(c => c.message.startsWith(DELETE_PREFIX));
	const seen = new Set<string>();
	const items: DeletedNote[] = [];
	for (const commit of commits) {
		const title = commit.message.slice(DELETE_PREFIX.length);
		const key = `${title}|${commit.date}`;
		if (seen.has(key)) continue;
		seen.add(key);
		items.push({ ...commit, title });
	}
	return items.slice(0, 30);
};

// Brings a deleted note back, as it was just before it was deleted, into the
// sync database (the bridge then adds it to the app). Returns false if it is
// already back.
export const restoreDeleted = async (config: GitHubConfig, item: DeletedNote) => {
	const commit = await GitHub.getCommit(config, item.sha);
	const removed = commit.files.find(f => f.status === 'removed' && /^notes\/[^/]+\.md$/.test(f.filename));
	if (!removed || !commit.parent) throw new Error('the deleted file was not found');
	const file = await GitHub.getFile(config, removed.filename, commit.parent);
	if (!file) throw new Error('the old version was not found');
	const id = removed.filename.slice('notes/'.length, -'.md'.length);
	const current = await NotesDB.get(id);
	if (current && !current.deleted) return false;
	// (A deletion not sent yet keeps its sha: the file is still on GitHub.)
	await NotesDB.update(id, existing => ({ ...(existing ?? {}), id, content: file.content, updatedAt: Date.now(), sha: existing?.sha ?? null, dirty: true, deleted: false }));
	return true;
};
