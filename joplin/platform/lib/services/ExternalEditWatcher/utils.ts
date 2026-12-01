// Written for notes-app. See ../ExternalEditWatcher.ts.
export const openFileWithExternalEditor = async (_filePath: string, _bridge: unknown): Promise<never> => {
	throw new Error('Opening files in an external editor is not available in the browser version.');
};
