// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/RevisionService.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { DeleteOptions } from '../BaseModel';
import BaseService from './BaseService';
import { NoteEntity, RevisionEntity } from './database/types';
export default class RevisionService extends BaseService {
    static instance_: RevisionService;
    private changedSinceCollectionCache_;
    private maintenanceCalls_;
    private maintenanceTimer1_;
    private maintenanceTimer2_;
    private isCollecting_;
    isRunningInBackground_: boolean;
    static instance(): RevisionService;
    oldNoteCutOffDate_(): number;
    changedSinceCollection(noteId: string): boolean;
    removeChangedSinceCollection(noteId: string): void;
    private noteMetadata_;
    createNoteRevision_(note: NoteEntity, parentRevId?: string, bypassInterval?: boolean): Promise<RevisionEntity>;
    collectRevisions(): Promise<void>;
    deleteOldRevisions(ttl: number): Promise<void>;
    revisionNote(revisions: RevisionEntity[], index: number): Promise<NoteEntity>;
    restoreFolderTitle(): string;
    restoreFolder(): Promise<any>;
    restoreNoteById(noteId: string, reverseRevIndex: number): Promise<NoteEntity>;
    restoreSuccessMessage(note: NoteEntity): string;
    importRevisionNote(note: NoteEntity): Promise<NoteEntity>;
    maintenance(): Promise<void>;
    runInBackground(collectRevisionInterval?: number): void;
    cancelTimers(): Promise<unknown>;
    deleteHistoryForNote(noteIds: string | string[], options: DeleteOptions): Promise<void>;
    deleteUnencryptedHistoryForNote(noteIds: string | string[], options: DeleteOptions): Promise<void>;
    private resetHistoryState_;
}
