// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/database/types.
// There is no implementation: provide your own module with these exports to wire the UI up.
// Modified for notes-app on 2026-11-30: AI-related declarations removed.
import { ModelType } from "../../BaseModel";
export interface BaseItemEntity {
    id?: string;
    encryption_applied?: number;
    extracted_resource_ids?: string;
    is_locked?: number;
    is_shared?: number;
    share_id?: string;
    type_?: ModelType;
    updated_time?: number;
    created_time?: number;
}
export type SqlParams = any[];
export interface SqlQuery {
    sql: string;
    params?: SqlParams;
}
export type StringOrSqlQuery = string | SqlQuery;
export type Migration = () => (SqlQuery | string)[];
export declare enum FolderIconType {
    Emoji = 1,
    DataUrl = 2,
    FontAwesome = 3
}
export interface FolderIcon {
    type: FolderIconType;
    emoji: string;
    name: string;
    dataUrl: string;
}
export declare const defaultFolderIcon: () => FolderIcon;
export interface UserDataValue {
    v: any;
    t: Number;
    d?: Number;
}
export declare enum ResourceOcrStatus {
    Todo = 0,
    Processing = 1,
    Done = 2,
    Error = 3,
    TodoAccessible = 4
}
export type UserData = Record<string, Record<string, UserDataValue>>;
interface DatabaseTableColumn {
    type: string;
}
interface DatabaseTable {
    [key: string]: DatabaseTableColumn;
}
interface DatabaseTables {
    [key: string]: DatabaseTable;
}
export declare enum ResourceOcrDriverId {
    PrintedText = 1,
    HandwrittenText = 2
}
export interface AlarmEntity {
    'id'?: number | null;
    'note_id'?: string;
    'trigger_time'?: number;
    'type_'?: number;
}
export interface ConflictNoteStateEntity {
    'base_body'?: string;
    'base_title'?: string;
    'id'?: number | null;
    'note_id'?: string;
    'remote_body'?: string;
    'remote_title'?: string;
    'remote_updated_time'?: number;
    'type_'?: number;
}
export interface DeletedItemEntity {
    'deleted_time'?: number;
    'id'?: number | null;
    'item_id'?: string;
    'item_type'?: number;
    'sync_target'?: number;
    'type_'?: number;
}
export interface FolderEntity {
    'created_time'?: number;
    'deleted_time'?: number;
    'encryption_applied'?: number;
    'encryption_cipher_text'?: string;
    'icon'?: string;
    'id'?: string | null;
    'is_shared'?: number;
    'master_key_id'?: string;
    'parent_id'?: string;
    'share_id'?: string;
    'title'?: string;
    'updated_time'?: number;
    'user_created_time'?: number;
    'user_data'?: string;
    'user_updated_time'?: number;
    'type_'?: number;
}
export interface ItemChangeEntity {
    'before_change_item'?: string;
    'created_time'?: number;
    'id'?: number | null;
    'item_id'?: string;
    'item_type'?: number;
    'source'?: number;
    'type'?: number;
    'type_'?: number;
}
export interface ItemsFtEntity {
    'body'?: any | null;
    'id'?: any | null;
    'item_id'?: any | null;
    'item_type'?: any | null;
    'reserved1'?: any | null;
    'reserved2'?: any | null;
    'reserved3'?: any | null;
    'reserved4'?: any | null;
    'reserved5'?: any | null;
    'reserved6'?: any | null;
    'title'?: any | null;
    'user_updated_time'?: any | null;
    'type_'?: number;
}
export interface ItemsFtsDocsizeEntity {
    'docid'?: number | null;
    'size'?: any | null;
    'type_'?: number;
}
export interface ItemsFtsSegdirEntity {
    'end_block'?: number | null;
    'idx'?: number | null;
    'leaves_end_block'?: number | null;
    'level'?: number | null;
    'root'?: any | null;
    'start_block'?: number | null;
    'type_'?: number;
}
export interface ItemsFtsSegmentEntity {
    'block'?: any | null;
    'blockid'?: number | null;
    'type_'?: number;
}
export interface ItemsFtsStatEntity {
    'id'?: number | null;
    'value'?: any | null;
    'type_'?: number;
}
export interface ItemsNormalizedEntity {
    'body'?: string;
    'id'?: number | null;
    'item_id'?: string;
    'item_type'?: number;
    'reserved1'?: number | null;
    'reserved2'?: number | null;
    'reserved3'?: number | null;
    'reserved4'?: number | null;
    'reserved5'?: number | null;
    'reserved6'?: number | null;
    'title'?: string;
    'user_updated_time'?: number;
    'type_'?: number;
}
export interface KeyValueEntity {
    'id'?: number | null;
    'key'?: string;
    'type'?: number;
    'updated_time'?: number;
    'value'?: string;
    'type_'?: number;
}
export interface MigrationEntity {
    'created_time'?: number;
    'id'?: number | null;
    'number'?: number;
    'updated_time'?: number;
    'type_'?: number;
}
export interface NoteResourceEntity {
    'id'?: number | null;
    'is_associated'?: number;
    'last_seen_time'?: number;
    'note_id'?: string;
    'resource_id'?: string;
    'type_'?: number;
}
export interface NoteTagEntity {
    'created_time'?: number;
    'encryption_applied'?: number;
    'encryption_cipher_text'?: string;
    'id'?: string | null;
    'is_shared'?: number;
    'note_id'?: string;
    'tag_id'?: string;
    'updated_time'?: number;
    'user_created_time'?: number;
    'user_updated_time'?: number;
    'type_'?: number;
}
export interface NoteEntity {
    'altitude'?: number;
    'application_data'?: string;
    'author'?: string;
    'body'?: string;
    'conflict_original_id'?: string;
    'created_time'?: number;
    'deleted_time'?: number;
    'encryption_applied'?: number;
    'encryption_cipher_text'?: string;
    'extracted_resource_ids'?: string;
    'id'?: string | null;
    'is_conflict'?: number;
    'is_locked'?: number;
    'is_shared'?: number;
    'is_todo'?: number;
    'latitude'?: number;
    'longitude'?: number;
    'markup_language'?: number;
    'master_key_id'?: string;
    'order'?: number;
    'parent_id'?: string;
    'share_id'?: string;
    'source'?: string;
    'source_application'?: string;
    'source_url'?: string;
    'title'?: string;
    'todo_completed'?: number;
    'todo_due'?: number;
    'updated_time'?: number;
    'user_created_time'?: number;
    'user_data'?: string;
    'user_updated_time'?: number;
    'type_'?: number;
}
export interface NotesNormalizedEntity {
    'altitude'?: number;
    'body'?: string;
    'id'?: string;
    'is_todo'?: number;
    'latitude'?: number;
    'longitude'?: number;
    'parent_id'?: string;
    'source_url'?: string;
    'title'?: string;
    'todo_completed'?: number;
    'todo_due'?: number;
    'user_created_time'?: number;
    'user_updated_time'?: number;
    'type_'?: number;
}
export interface ResourceLocalStateEntity {
    'fetch_error'?: string;
    'fetch_status'?: number;
    'id'?: number | null;
    'resource_id'?: string;
    'type_'?: number;
}
export interface ResourceEntity {
    'blob_updated_time'?: number;
    'created_time'?: number;
    'encryption_applied'?: number;
    'encryption_blob_encrypted'?: number;
    'encryption_cipher_text'?: string;
    'file_extension'?: string;
    'filename'?: string;
    'id'?: string | null;
    'is_locked'?: number;
    'is_shared'?: number;
    'master_key_id'?: string;
    'mime'?: string;
    'ocr_details'?: string;
    'ocr_driver_id'?: number;
    'ocr_error'?: string;
    'ocr_status'?: number;
    'ocr_text'?: string;
    'share_id'?: string;
    'size'?: number;
    'title'?: string;
    'updated_time'?: number;
    'user_created_time'?: number;
    'user_data'?: string;
    'user_updated_time'?: number;
    'type_'?: number;
}
export interface ResourcesToDownloadEntity {
    'created_time'?: number;
    'id'?: number | null;
    'resource_id'?: string;
    'updated_time'?: number;
    'type_'?: number;
}
export interface RevisionEntity {
    'body_diff'?: string;
    'created_time'?: number;
    'encryption_applied'?: number;
    'encryption_cipher_text'?: string;
    'id'?: string | null;
    'is_locked'?: number;
    'item_id'?: string;
    'item_type'?: number;
    'item_updated_time'?: number;
    'metadata_diff'?: string;
    'parent_id'?: string;
    'title_diff'?: string;
    'updated_time'?: number;
    'type_'?: number;
}
export interface SettingEntity {
    'key'?: string | null;
    'value'?: string | null;
    'type_'?: number;
}
export interface SyncItemEntity {
    'base_body'?: string;
    'base_conflict_note_id'?: string;
    'base_title'?: string;
    'force_sync'?: number;
    'id'?: number | null;
    'item_id'?: string;
    'item_location'?: number;
    'item_type'?: number;
    'remote_item_updated_time'?: number;
    'sync_disabled'?: number;
    'sync_disabled_reason'?: string;
    'sync_target'?: number;
    'sync_time'?: number;
    'sync_warning_ignored'?: number;
    'type_'?: number;
}
export interface TableFieldEntity {
    'field_default'?: string | null;
    'field_name'?: string;
    'field_type'?: number;
    'id'?: number | null;
    'table_name'?: string;
    'type_'?: number;
}
export interface TagEntity {
    'created_time'?: number;
    'encryption_applied'?: number;
    'encryption_cipher_text'?: string;
    'id'?: string | null;
    'is_shared'?: number;
    'parent_id'?: string;
    'title'?: string;
    'updated_time'?: number;
    'user_created_time'?: number;
    'user_data'?: string;
    'user_updated_time'?: number;
    'type_'?: number;
}
export interface TagsWithNoteCountEntity {
    'created_time'?: number | null;
    'id'?: string | null;
    'note_count'?: any | null;
    'title'?: string | null;
    'todo_completed_count'?: any | null;
    'updated_time'?: number | null;
    'type_'?: number;
}
export interface VersionEntity {
    'table_fields_version'?: number;
    'version'?: number;
    'type_'?: number;
}
export declare const databaseSchema: DatabaseTables;
export {};
