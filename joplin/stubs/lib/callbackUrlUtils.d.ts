// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/callbackUrlUtils.
// There is no implementation: provide your own module with these exports to wire the UI up.
export declare function isCallbackUrl(s: string): boolean;
export declare function getNoteCallbackUrl(noteId: string): string;
export declare function getFolderCallbackUrl(folderId: string): string;
export declare function getTagCallbackUrl(tagId: string): string;
export declare const enum CallbackUrlCommand {
    OpenNote = "openNote",
    OpenFolder = "openFolder",
    OpenTag = "openTag",
    GetCurrentNote = "getCurrentNote",
    CreateNote = "createNote"
}
export interface CallbackUrlInfo {
    command: CallbackUrlCommand;
    params: Record<string, string>;
}
export declare function parseCallbackUrl(s: string): CallbackUrlInfo;
