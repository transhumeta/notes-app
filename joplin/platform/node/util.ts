// Written for notes-app. The parts of Node's "util" module Joplin's UI uses.
import deepEqual from 'fast-deep-equal';

export const isDeepStrictEqual = (a: unknown, b: unknown) => deepEqual(a, b);

export const promisify = <T>(fn: (...args: unknown[])=> void) => (...args: unknown[]) => new Promise<T>((resolve, reject) => {
	fn(...args, (error: Error | null, result: T) => (error ? reject(error) : resolve(result)));
});

export default { isDeepStrictEqual, promisify };
