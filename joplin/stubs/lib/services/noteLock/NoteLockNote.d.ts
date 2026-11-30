// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/noteLock/NoteLockNote.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { NoteEntity } from '../database/types';
import type { DecryptedNoteLockKey } from './NoteLockKey';
export type NoteLockNoteEntity = NoteEntity & {
    isDecrypted?: boolean;
};
export declare const lockedNoteBodyPlaceholder = "The content of this note is locked";
export default class NoteLockNote {
    static isLocked(note: NoteEntity): boolean;
    static isLocking(note: NoteEntity, oldNote: NoteEntity): boolean;
    static decryptBody(note: NoteEntity, key?: DecryptedNoteLockKey): Promise<NoteLockNoteEntity>;
    static prepareForSave(note: NoteLockNoteEntity, linkedItemIds: (body: string) => string[], serializeResourceIds: (resourceIds: string[]) => string, isNew: boolean, useNoteLock: boolean, key?: DecryptedNoteLockKey): Promise<void>;
}
