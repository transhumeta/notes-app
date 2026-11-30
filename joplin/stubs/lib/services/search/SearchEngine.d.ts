// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/search/SearchEngine.
// There is no implementation: provide your own module with these exports to wire the UI up.
// Modified for notes-app on 2026-11-30: AI-related declarations removed.
import Logger from '@joplin/utils/Logger';
import { ModelType } from '../../BaseModel';
import { Term } from './filterParser';
import { NoteEntity } from '../database/types';
import JoplinDatabase from '../../JoplinDatabase';
export declare enum SearchType {
    Auto = "auto",
    Basic = "basic",
    Nonlatin = "nonlatin",
    Fts = "fts"
}
interface SearchOptions {
    searchType?: SearchType;
    appendWildCards?: boolean;
    includeOrphanedResources?: boolean;
}
export interface ProcessResultsRow {
    id: string;
    parent_id: string;
    title: string;
    offsets: string;
    item_id: string;
    user_updated_time: number;
    user_created_time: number;
    matchinfo: Buffer;
    item_type?: ModelType;
    fields?: string[];
    weight?: number;
    fuzziness?: number;
    searchType: SearchType[];
    is_todo?: number;
    todo_completed?: number;
    isPhraseMatch?: boolean;
    titleCoverage?: number;
}
export interface ComplexTerm {
    type: 'regex' | 'text' | 'fuzzy';
    value: string;
    scriptType?: string;
    valueRegex?: string;
    accuracy?: string;
}
export interface Terms {
    _: (string | ComplexTerm)[];
    title: (string | ComplexTerm)[];
    body: (string | ComplexTerm)[];
}
export interface ParsedQuery {
    termCount: number;
    keys: string[];
    terms: Terms;
    allTerms: Term[];
    any: boolean;
}
interface QueryTermToRegexOptions {
    anchorToWordBoundary?: boolean;
}
export default class SearchEngine {
    static instance_: SearchEngine;
    static relevantFields: string;
    static SEARCH_TYPE_AUTO: SearchType;
    static SEARCH_TYPE_BASIC: SearchType;
    static SEARCH_TYPE_NONLATIN_SCRIPT: SearchType;
    static SEARCH_TYPE_FTS: SearchType;
    dispatch: (action: {
        type: string;
        [key: string]: unknown;
    }) => void;
    private logger_;
    private db_;
    private isIndexing_;
    private syncCalls_;
    private scheduleSyncTablesIID_;
    static instance(): SearchEngine;
    setLogger(logger: Logger): void;
    logger(): Logger;
    setDb(db: JoplinDatabase): void;
    db(): JoplinDatabase;
    private noteById_;
    private doInitialNoteIndexing_;
    scheduleSyncTables(): void;
    rebuildIndex(): Promise<void>;
    private syncTables_;
    syncTables(): Promise<void>;
    countRows(): Promise<any>;
    private fieldNamesFromOffsets_;
    private calculateWeightBM25_;
    private processNonFtsSearchResults_;
    private processResults_;
    queryTermToRegex(term: string, { anchorToWordBoundary }?: QueryTermToRegexOptions): string;
    parseQuery(query: string): Promise<ParsedQuery>;
    allParsedQueryTerms(parsedQuery: ParsedQuery): (string | ComplexTerm)[];
    private normalizeText_;
    private normalizeNote_;
    basicSearch(query: string): Promise<NoteEntity[]>;
    private markPhraseMatches_;
    private determineSearchType_;
    private searchFromItemIds;
    search(searchString: string, options?: SearchOptions): Promise<ProcessResultsRow[]>;
    destroy(): Promise<unknown>;
    createQueryFromTerms(terms: (string | ComplexTerm)[]): string;
}
export {};
