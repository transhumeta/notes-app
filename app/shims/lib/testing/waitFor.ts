// Shim for @joplin/lib/testing/waitFor, written for notes-app. Retries
// `callback` every 10 ms until it stops throwing, for up to 10 seconds.

const waitFor = async (callback: ()=> void | Promise<void>, timeout = 10_000) => {
	const start = Date.now();
	let lastError: unknown = null;

	while (Date.now() - start < timeout) {
		try {
			await callback();
			return;
		} catch (error) {
			lastError = error;
			await new Promise<void>(resolve => setTimeout(resolve, 10));
		}
	}

	throw lastError;
};

export default waitFor;
