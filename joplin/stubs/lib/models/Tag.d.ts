// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/models/Tag.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { TagEntity, TagsWithNoteCountEntity } from '../services/database/types';
import { DeleteOptions, SearchOptions } from '../BaseModel';
import BaseItem from './BaseItem';
import { PreviewsOptions } from './Note';
import { LoadOptions, SaveOptions } from './utils/types';
export default class Tag extends BaseItem {
    static tableName(): string;
    static modelType(): import("../BaseModel").ModelType;
    static noteIds(tagId: string): Promise<any[]>;
    static notes(tagId: string, options?: PreviewsOptions): Promise<import("../services/database/types").NoteEntity[]>;
    static untagAll(tagId: string): Promise<void>;
    static delete(id: string, options?: DeleteOptions): Promise<void>;
    static addNote(tagId: string, noteId: string): Promise<any>;
    static removeNote(tagId: string, noteId: string): Promise<void>;
    static loadWithCount(tagId: string): Promise<any>;
    static hasNote(tagId: string, noteId: string): Promise<boolean>;
    static allWithNotes(): Promise<TagsWithNoteCountEntity[]>;
    static searchAllWithNotes(options: SearchOptions): Promise<any[]>;
    static tagsByNoteId(noteId: string, options?: LoadOptions): Promise<any[]>;
    static commonTagsByNoteIds(noteIds: string[]): Promise<any[]>;
    static loadByTitle(title: string): Promise<TagEntity | null>;
    static addNoteTagByTitle(noteId: string, tagTitle: string): Promise<any>;
    static setNoteTagsByTitles(noteId: string, tagTitles: string[]): Promise<void>;
    static setNoteTagsByIds(noteId: string, tagIds: string[]): Promise<void>;
    static save(o: TagEntity, options?: SaveOptions): Promise<TagEntity>;
}
