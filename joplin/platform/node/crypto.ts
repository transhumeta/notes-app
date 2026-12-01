// Written for notes-app. Node's createHash() for the hashes Joplin's UI uses
// (SHA-1 and MD5, as cache keys), plus getRandomValues/randomBytes.
// eslint-disable-next-line @typescript-eslint/no-require-imports -- md5 has no type declarations
const md5: (text: string)=> string = require('md5');

const utf8 = (text: string) => new TextEncoder().encode(text);

const toHex = (bytes: Uint8Array) => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');

// Standard SHA-1 (FIPS 180-4).
const sha1 = (data: Uint8Array): Uint8Array => {
	const length = data.length;
	const padded = new Uint8Array(((length + 9 + 63) >> 6) << 6);
	padded.set(data);
	padded[length] = 0x80;
	const view = new DataView(padded.buffer);
	view.setUint32(padded.length - 4, length * 8);
	view.setUint32(padded.length - 8, Math.floor(length / 0x20000000));

	let h0 = 0x67452301, h1 = 0xefcdab89, h2 = 0x98badcfe, h3 = 0x10325476, h4 = 0xc3d2e1f0;
	const w = new Uint32Array(80);
	for (let offset = 0; offset < padded.length; offset += 64) {
		for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4);
		for (let i = 16; i < 80; i++) {
			const x = w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16];
			w[i] = (x << 1) | (x >>> 31);
		}
		let a = h0, b = h1, c = h2, d = h3, e = h4;
		for (let i = 0; i < 80; i++) {
			let f: number, k: number;
			if (i < 20) { f = (b & c) | (~b & d); k = 0x5a827999; } else if (i < 40) { f = b ^ c ^ d; k = 0x6ed9eba1; } else if (i < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8f1bbcdc; } else { f = b ^ c ^ d; k = 0xca62c1d6; }
			const temp = (((a << 5) | (a >>> 27)) + f + e + k + w[i]) >>> 0;
			e = d; d = c; c = (b << 30) | (b >>> 2); b = a; a = temp;
		}
		h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0; h4 = (h4 + e) >>> 0;
	}
	const out = new Uint8Array(20);
	const outView = new DataView(out.buffer);
	[h0, h1, h2, h3, h4].forEach((h, i) => outView.setUint32(i * 4, h));
	return out;
};

class Hash {
	private chunks: string[] = [];
	public constructor(private readonly algorithm: string) {
		if (!['sha1', 'md5'].includes(algorithm)) throw new Error(`Hash algorithm not available in the browser version: ${algorithm}`);
	}

	public update(text: string) {
		this.chunks.push(text);
		return this;
	}

	public digest(encoding: 'hex') {
		if (encoding !== 'hex') throw new Error(`Digest encoding not available in the browser version: ${encoding}`);
		const text = this.chunks.join('');
		return this.algorithm === 'md5' ? md5(text) : toHex(sha1(utf8(text)));
	}
}

export const createHash = (algorithm: string) => new Hash(algorithm);

export const getRandomValues = <T extends ArrayBufferView>(array: T) => globalThis.crypto.getRandomValues(array);

export const randomBytes = (size: number) => globalThis.crypto.getRandomValues(new Uint8Array(size));

export const webcrypto = globalThis.crypto;

export default { createHash, getRandomValues, randomBytes, webcrypto };
