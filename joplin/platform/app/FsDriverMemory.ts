// Written for notes-app. A Joplin file-system driver that keeps files in
// memory. Joplin's start-up creates its profile, cache and resource folders
// and writes a few small files (custom CSS, caches); in the browser they live
// here for the session. Attachments are not supported yet.
import FsDriverBase, { Stat } from '@joplin/lib/fs-driver-base';
import { dirname, normalize, resolve as resolvePath } from 'path';

interface Entry {
	directory: boolean;
	content: string;
	encoding: string;
	birthtime: Date;
	mtime: Date;
}

const toText = (content: string, encoding: string) => (encoding === 'base64' ? atob(content) : content);
const fromText = (text: string, encoding: string) => (encoding === 'base64' ? btoa(text) : text);

export default class FsDriverMemory extends FsDriverBase {
	private entries_ = new Map<string, Entry>([['/', { directory: true, content: '', encoding: 'utf8', birthtime: new Date(), mtime: new Date() }]]);

	private key(path: string) {
		return normalize(path).replace(/\/+$/, '') || '/';
	}

	private ensureParents(path: string) {
		const parent = dirname(this.key(path));
		if (parent !== this.key(path) && !this.entries_.has(parent)) {
			this.ensureParents(parent);
			this.entries_.set(parent, { directory: true, content: '', encoding: 'utf8', birthtime: new Date(), mtime: new Date() });
		}
	}

	public constructor() {
		super();
		// Joplin's Markdown renderer copies these three methods off the driver
		// (renderer/MdToHtml.ts), so they must work without `this` attached.
		// (The Node.js driver's versions don't use `this`.)
		this.exists = this.exists.bind(this);
		this.writeFile = this.writeFile.bind(this);
		this.cacheCssToFile = this.cacheCssToFile.bind(this);
	}

	// Same as FsDriverBase.cacheCssToFile(), and also hands back the CSS. The
	// renderer adds the result to the note's assets as it is, and the note
	// viewer in the browser version reads the CSS from there: there is no
	// file it could load.
	public override async cacheCssToFile(cssStrings: string[] | string) {
		const result = await super.cacheCssToFile(cssStrings as string[]);
		return { ...result, text: Array.isArray(cssStrings) ? cssStrings.join('\n') : cssStrings };
	}

	public resolve(...paths: string[]) {
		return resolvePath(...paths);
	}

	public async exists(path: string) {
		return this.entries_.has(this.key(path));
	}

	public async mkdir(path: string) {
		const key = this.key(path);
		if (this.entries_.has(key)) return;
		this.ensureParents(key);
		this.entries_.set(key, { directory: true, content: '', encoding: 'utf8', birthtime: new Date(), mtime: new Date() });
	}

	public async writeFile(path: string, content: string, encoding = 'base64') {
		const key = this.key(path);
		this.ensureParents(key);
		const now = new Date();
		const existing = this.entries_.get(key);
		this.entries_.set(key, { directory: false, content: toText(content, encoding), encoding: 'utf8', birthtime: existing?.birthtime ?? now, mtime: now });
	}

	public async appendFile(path: string, content: string, encoding = 'base64') {
		const existing = this.entries_.get(this.key(path));
		await this.writeFile(path, fromText((existing?.content ?? '') + toText(content, encoding), 'utf8'), 'utf8');
	}

	public async readFile(path: string, encoding = 'utf8') {
		const entry = this.entries_.get(this.key(path));
		if (!entry || entry.directory) throw new Error(`File not found: ${path}`);
		return fromText(entry.content, encoding === 'Buffer' ? 'utf8' : encoding);
	}

	public async stat(path: string): Promise<Stat> {
		const key = this.key(path);
		const entry = this.entries_.get(key);
		if (!entry) return null;
		return { birthtime: entry.birthtime, mtime: entry.mtime, isDirectory: () => entry.directory, path: key, size: entry.content.length };
	}

	public async readDirStats(path: string, options: { recursive?: boolean } = null): Promise<Stat[]> {
		const base = this.key(path);
		const prefix = base === '/' ? '/' : `${base}/`;
		const output: Stat[] = [];
		for (const key of this.entries_.keys()) {
			if (!key.startsWith(prefix) || key === base) continue;
			const rest = key.slice(prefix.length);
			if (!options?.recursive && rest.includes('/')) continue;
			const stat = await this.stat(key);
			output.push({ ...stat, path: rest });
		}
		return output;
	}

	public async remove(path: string) {
		const key = this.key(path);
		for (const entryKey of [...this.entries_.keys()]) {
			if (entryKey === key || entryKey.startsWith(`${key}/`)) this.entries_.delete(entryKey);
		}
	}

	public async unlink(path: string) {
		this.entries_.delete(this.key(path));
	}

	public async copy(source: string, dest: string) {
		const entry = this.entries_.get(this.key(source));
		if (!entry) throw new Error(`File not found: ${source}`);
		this.ensureParents(dest);
		this.entries_.set(this.key(dest), { ...entry, mtime: new Date() });
	}

	public async move(source: string, dest: string) {
		await this.copy(source, dest);
		await this.unlink(source);
	}

	public async setTimestamp(path: string, timestampDate: Date) {
		const entry = this.entries_.get(this.key(path));
		if (entry) entry.mtime = timestampDate;
	}

	public async chmod() {}

	public getCacheDirectoryPath() {
		return '/cache';
	}

	public getAppDirectoryPath() {
		return '/app';
	}
}
