// Written for notes-app. Stands in for Node's "fs" and "fs-extra". The
// browser has no file system: Joplin only reaches these from features such as
// "Save attachment as" or "Copy file", which report that they aren't available.
const unavailable = (name: string) => async (..._args: unknown[]): Promise<never> => {
	throw new Error(`${name} is not available in the browser version.`);
};

export const writeFile = unavailable('Writing files');
export const readFile = unavailable('Reading files');
export const copy = unavailable('Copying files');
export const remove = unavailable('Deleting files');
export const mkdirp = unavailable('Creating folders');
export const pathExists = async (_path: string) => false;
export const existsSync = (_path: string) => false;

export default { writeFile, readFile, copy, remove, mkdirp, pathExists, existsSync };
