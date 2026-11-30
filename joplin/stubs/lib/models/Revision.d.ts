// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/models/Revision.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { DeleteOptions, ModelType } from '../BaseModel';
import { RevisionEntity } from '../services/database/types';
import BaseItem from './BaseItem';
export interface ObjectPatch {
    new: Record<string, unknown>;
    deleted: string[];
}
export default class Revision extends BaseItem {
    static tableName(): string;
    static modelType(): ModelType;
    static createTextPatchLegacy(oldText: string, newText: string): string;
    static createTextPatch(oldText: string, newText: string): string;
    static applyTextPatchLegacy(text: string, patch: string): string;
    private static isLegacyPatch;
    private static isNewPatch;
    static applyTextPatch(text: string, patch: string): string;
    static isEmptyRevision(rev: RevisionEntity): boolean;
    static createObjectPatch(oldObject: Record<string, unknown>, newObject: Record<string, unknown>): string;
    private static sanitizeObjectPatch;
    static applyObjectPatch(object: Record<string, unknown>, patch: string): {
        [x: string]: unknown;
    };
    private static newPatchToDiffFormat;
    static patchStats(patch: string): {
        added: number;
        removed: number;
    };
    static revisionPatchStatsText(rev: RevisionEntity): string;
    static countRevisions(itemType: ModelType, itemId: string): Promise<any>;
    static latestRevision(itemType: ModelType, itemId: string): Promise<any>;
    static allByType(itemType: ModelType, itemId: string): Promise<any[]>;
    static itemsWithRevisions(itemType: ModelType, itemIds: string[]): Promise<string[]>;
    static itemsWithNoRevisions(itemType: ModelType, itemIds: string[]): Promise<any[]>;
    static moveRevisionToTop(revision: RevisionEntity, revs: RevisionEntity[]): RevisionEntity[];
    static mergeDiffs(revision: RevisionEntity, revs?: RevisionEntity[]): Promise<{
        title: string;
        body: string;
        metadata: {};
    }>;
    private static findAllRevisionsToKeep;
    static deleteOldRevisions(ttl: number): Promise<void>;
    static deleteHistoryForNote(noteIds: string | string[], options: DeleteOptions): Promise<void>;
    static deleteUnencryptedHistoryForNote(noteIds: string | string[], options: DeleteOptions): Promise<void>;
    static revisionExists(itemType: ModelType, itemId: string, updatedTime: number): Promise<boolean>;
    private static parsePatch;
}
