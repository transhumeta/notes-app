// Written for notes-app: the GitHub sync of the first app (classic/js), used
// as it is. It keeps notes as files (notes/<id>.md) in the person's private
// GitHub repository, in the browser's 'notes-app' database, and handles
// merging, conflicts and deletions; see classic/README.md. The two apps are on
// the same site, so they share that database: the GitHub connection made in
// one is used by the other, and so are the notes. bridge.ts keeps this app's
// notes in step with that database.
//
// These files set globals (self.NotesDB, self.GitHub, self.merge3,
// self.NotesSync), in this order, as in classic/index.html.
import '../../../classic/js/db.js';
import '../../../classic/js/github.js';
import '../../../classic/js/merge.js';
import '../../../classic/js/sync.js';

export interface ClassicNote {
	id: string;
	content: string;
	updatedAt: number;
	// GitHub's blob sha of the version last synced; null if never synced.
	sha: string | null;
	// Changed on this device since the last sync.
	dirty: boolean;
	// Deleted on this device, waiting to be deleted on GitHub.
	deleted: boolean;
	base?: string;
}

export interface GitHubConfig {
	owner: string;
	repo: string;
	branch?: string;
	token: string;
	tokenExpires?: number;
}

interface NotesDBApi {
	getAll(): Promise<ClassicNote[]>;
	get(id: string): Promise<ClassicNote | undefined>;
	put(note: ClassicNote): Promise<void>;
	// fn returns the new note, null to delete it, or undefined to leave it.
	update(id: string, fn: (current: ClassicNote | undefined)=> ClassicNote | null | undefined): Promise<ClassicNote | null | undefined>;
	kvGet<T = unknown>(key: string): Promise<T | undefined>;
	kvSet(key: string, value: unknown): Promise<void>;
}

export interface SyncMessage {
	type: string;
	message?: string;
	kind?: string;
	title?: string;
}

interface NotesSyncApi {
	run(): Promise<void>;
	check(): Promise<boolean>;
	cancel(): void;
	on(listener: (message: SyncMessage)=> void): ()=> void;
	broadcast(type: string, detail?: object): void;
	titleOf(content: string): string;
	newId(): string;
}

// A failed GitHub request. kind: network | auth | forbidden | notfound |
// conflict | empty | ratelimit | http
export interface GitHubError extends Error {
	kind: string;
	status?: number;
}

export interface RepoInfo {
	name: string;
	private: boolean;
	default_branch?: string;
	owner: { login: string };
}

export interface CommitInfo {
	sha: string;
	message: string;
	date: string;
}

type TokenOnly = { token: string };

interface GitHubApi {
	getRepo(cfg: TokenOnly & { owner: string; repo: string }): Promise<RepoInfo>;
	listRepos(cfg: TokenOnly): Promise<RepoInfo[]>;
	getFile(cfg: GitHubConfig, path: string, ref?: string): Promise<{ content: string; sha: string } | null>;
	listCommits(cfg: GitHubConfig, path: string, perPage?: number): Promise<CommitInfo[]>;
	getCommit(cfg: GitHubConfig, sha: string): Promise<{ files: { filename: string; status: string }[]; parent: string | null }>;
}

interface NotesDBExtras {
	kvDelete(key: string): Promise<void>;
	updateAll(fn: (note: ClassicNote)=> ClassicNote | null | undefined): Promise<void>;
}

interface NotesSyncExtras {
	exclusive<T>(fn: ()=> Promise<T>): Promise<T>;
}

const globals = globalThis as unknown as { NotesDB: NotesDBApi & NotesDBExtras; NotesSync: NotesSyncApi & NotesSyncExtras; GitHub: GitHubApi };
export const NotesDB = globals.NotesDB;
export const NotesSync = globals.NotesSync;
export const GitHub = globals.GitHub;

export const notePath = (recordId: string) => `notes/${recordId}.md`;

export const gitHubConfig = async () => (await NotesDB.kvGet<GitHubConfig>('config')) ?? null;
