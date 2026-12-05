// Written for notes-app: connecting this device to the person's private
// GitHub repository, as the first app does it (classic/js/app.js: the token
// steps, finding the repository, the phone QR code link, disconnecting).
// The connection is kept in the shared 'notes-app' database, so both apps
// use it.
import { _ } from '@joplin/lib/locale';
import { GitHub, GitHubConfig, GitHubError, NotesDB, NotesSync, RepoInfo } from './classicEngine';

export const DAY = 24 * 60 * 60 * 1000;
// What the "Create a token" link fills in on GitHub.
export const TOKEN_DAYS = 366;
// Warn this long before the token expires.
export const TOKEN_WARNING = 14 * DAY;

export const describeError = (error: unknown, setup = false) => {
	const err = error as Partial<GitHubError>;
	switch (err?.kind) {
	case 'network': return _('Can\'t reach GitHub. Check your internet connection.');
	case 'auth': return setup
		? _('GitHub didn\'t accept this token. Check that you copied all of it and that it hasn\'t expired.')
		: _('GitHub no longer accepts this device\'s token. It may have expired: add a new one.');
	case 'notfound': return _('Repository not found, or the token doesn\'t have access to it.');
	case 'forbidden': return _('The token isn\'t allowed to change this repository. Give it Contents: Read and write.');
	case 'ratelimit': return _('GitHub is limiting requests right now. Try again in a few minutes.');
	default: return _('GitHub error: %s', err?.message || _('unknown problem'));
	}
};

export const looksLikeToken = (text: string) => /^(github_pat_|gh[pousr]_)[A-Za-z0-9_]{20,}$/.test(text);

export const parseRepo = (input: string) => {
	const s = input.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/\/+$/, '');
	const m = /^([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+)$/.exec(s);
	return m ? { owner: m[1], repo: m[2] } : null;
};

const deviceName = () => {
	const ua = navigator.userAgent;
	if (/Android/i.test(ua)) return 'Android';
	if (/iPhone|iPad/i.test(ua)) return 'iPhone';
	if (/Windows/i.test(ua)) return 'Windows';
	if (/CrOS/i.test(ua)) return 'Chromebook';
	if (/Macintosh|Mac OS X/i.test(ua)) return 'Mac';
	if (/Linux/i.test(ua)) return 'Linux';
	return 'device';
};

const appAddress = () => `${location.origin}${location.pathname}`;

// GitHub's "new fine-grained token" page with everything filled in: a name, a
// one-year expiry and read/write access to repository contents. The only
// thing left to choose on GitHub is the repository.
export const tokenUrl = (config: GitHubConfig | null) => {
	const d = new Date();
	const p = (n: number) => String(n).padStart(2, '0');
	const stamp = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
	const params: Record<string, string> = {
		name: `Notes · ${deviceName()} · ${stamp}`.slice(0, 40),
		description: `Lets the Notes app (${appAddress()}) sync your notes.`,
		expires_in: String(TOKEN_DAYS),
		contents: 'write',
	};
	if (config) params.target_name = config.owner;
	return `https://github.com/settings/personal-access-tokens/new?${new URLSearchParams(params).toString()}`;
};

export const newRepoUrl = 'https://github.com/new?name=notes&visibility=private&description=My%20notes';

// The private repositories a token can reach, the one named "notes" first.
// Throws a GitHubError (kind 'forbidden' or 'notfound' if the token can't
// list repositories: then the repository has to be typed in).
export const privateRepos = async (token: string) => {
	const repos = await GitHub.listRepos({ token });
	return repos
		.filter(r => r.private)
		.sort((a, b) => Number(b.name.toLowerCase() === 'notes') - Number(a.name.toLowerCase() === 'notes'));
};

export interface TokenDates {
	added?: number | null;
	expires?: number | null;
}

// Connects this device to owner/repo. Throws an Error with a message to show.
export const connect = async (owner: string, repoName: string, token: string, dates: TokenDates = {}) => {
	const previous = (await NotesDB.kvGet<GitHubConfig & { tokenAddedAt?: number }>('config')) ?? null;
	const sameRepo = !!previous && previous.owner.toLowerCase() === owner.toLowerCase() && previous.repo.toLowerCase() === repoName.toLowerCase();

	let repo: RepoInfo;
	try {
		repo = await GitHub.getRepo({ owner, repo: repoName, token });
	} catch (error) {
		throw new Error(describeError(error, true));
	}
	if (!repo.private) throw new Error(_('This repository is public, so anyone could read your notes. Make it private on GitHub, or use a private repository.'));

	const config: GitHubConfig & { tokenAddedAt?: number } = { owner: repo.owner.login, repo: repo.name, branch: repo.default_branch || 'main', token };
	// When the token expires: kept if it's the same token, copied from the
	// other device for a QR setup, otherwise one year from now.
	if (previous && previous.token === token && previous.tokenExpires) {
		config.tokenAddedAt = previous.tokenAddedAt;
		config.tokenExpires = previous.tokenExpires;
	} else if (dates.expires) {
		config.tokenAddedAt = dates.added || Date.now();
		config.tokenExpires = dates.expires;
	} else {
		config.tokenAddedAt = Date.now();
		config.tokenExpires = Date.now() + TOKEN_DAYS * DAY;
	}

	const target = `${config.owner}/${config.repo}`.toLowerCase();
	await NotesSync.exclusive(async () => {
		const syncedRepo = await NotesDB.kvGet<string>('syncedRepo');
		if ((previous && !sameRepo) || (!previous && syncedRepo && syncedRepo !== target)) {
			// Another repository than the one these notes were synced with:
			// they are all new to this one, so they are uploaded to it. (The
			// first app removes them instead; here they are this app's notes.)
			await NotesDB.updateAll(n => (n.deleted ? null : { ...n, sha: null, dirty: true }));
			await NotesDB.kvDelete('remoteHead');
		}
		await NotesDB.kvSet('syncedRepo', target);
		await NotesDB.kvSet('config', config);
	});
	NotesSync.broadcast('config-changed');
	void navigator.storage?.persist?.().catch(() => {});
	return { config, sameRepo };
};

// Notes stay on this device. Reconnecting to the same repository later
// carries on where it left off.
export const disconnect = async () => {
	const config = await NotesDB.kvGet<GitHubConfig>('config');
	if (!config) return;
	await NotesSync.exclusive(async () => {
		await NotesDB.kvSet('syncedRepo', `${config.owner}/${config.repo}`.toLowerCase());
		await NotesDB.kvDelete('config');
		await NotesDB.kvDelete('lastSync');
	});
	NotesSync.broadcast('config-changed');
};

export const setTokenExpiry = async (expires: number) => {
	const config = await NotesDB.kvGet<GitHubConfig>('config');
	if (!config) return;
	await NotesDB.kvSet('config', { ...config, tokenExpires: expires });
	NotesSync.broadcast('config-changed');
};

// The link in the phone QR code. The repository and this device's token are
// in the #fragment, which browsers never send to the server; the app removes
// it from the address bar as soon as it opens.
export const connectLink = (config: GitHubConfig & { tokenAddedAt?: number }) => {
	const dates = config.tokenExpires ? `&a=${config.tokenAddedAt || ''}&x=${config.tokenExpires}` : '';
	return `${appAddress()}#connect=${encodeURIComponent(`${config.owner}/${config.repo}`)}&t=${encodeURIComponent(config.token)}${dates}`;
};

export interface ConnectLink {
	owner: string;
	repo: string;
	token: string;
	dates: TokenDates;
}

// Reads (and removes) a connect link from the address. Call before anything
// else reads location.hash.
export const takeConnectLink = (): ConnectLink | null => {
	if (!location.hash.startsWith('#connect=')) return null;
	const params = new URLSearchParams(location.hash.slice(1));
	history.replaceState(null, '', location.pathname + location.search);
	const repo = parseRepo(params.get('connect') || '');
	const token = (params.get('t') || '').trim();
	const num = (key: string) => (/^\d+$/.test(params.get(key) || '') ? Number(params.get(key)) : null);
	return repo && token ? { ...repo, token, dates: { added: num('a'), expires: num('x') } } : null;
};
