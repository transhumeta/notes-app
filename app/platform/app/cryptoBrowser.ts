// Written for notes-app: the browser version of Joplin's shim.crypto. The
// desktop app uses Node's crypto module (lib/services/e2ee/crypto.ts). The
// browser version has no end-to-end encryption, so only random bytes, digests
// and nonces are implemented; nonces use Joplin's own cryptoShared.ts.
import { Crypto, CryptoBuffer, CryptoBufferEncoding, Digest } from '@joplin/lib/services/e2ee/types';
import { generateNonce, increaseNonce, setRandomBytesImplementation } from '@joplin/lib/services/e2ee/cryptoShared';

const randomBytes = async (size: number): Promise<CryptoBuffer> => {
	const bytes = new Uint8Array(size);
	// getRandomValues fills at most 65536 bytes per call.
	for (let offset = 0; offset < size; offset += 65536) {
		crypto.getRandomValues(bytes.subarray(offset, Math.min(size, offset + 65536)));
	}
	return bytes;
};

const notAvailable = async (): Promise<never> => {
	throw new Error('Encryption is not available in the browser version.');
};

const cryptoBrowser: Crypto = {
	randomBytes,
	digest: async (algorithm: Digest, data: CryptoBuffer) => new Uint8Array(await crypto.subtle.digest(algorithm, data)),
	generateNonce,
	increaseNonce,
	encrypt: notAvailable,
	decrypt: notAvailable,
	encryptString: notAvailable,
	bufferToString: (buffer: CryptoBuffer, encoding: CryptoBufferEncoding) => Buffer.from(buffer).toString(encoding),
};

setRandomBytesImplementation(randomBytes);

export default cryptoBrowser;
