// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/uuid.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { customAlphabet as customAlphabetSecure } from 'nanoid';
declare const _default: {
    create: () => string;
    createNano: () => string;
};
export default _default;
export declare const createSecureRandom: (size?: number) => any;
export declare const uuidgen: (length?: number) => string;
export declare const createNanoForInboxEmail: () => string;
export { customAlphabetSecure };
