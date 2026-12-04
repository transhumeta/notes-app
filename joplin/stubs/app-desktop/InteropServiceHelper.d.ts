// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/app-desktop/InteropServiceHelper.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { Dispatch } from 'redux';
import { ExportModule } from '@joplin/lib/services/interop/Module';
import { PluginStates } from '@joplin/lib/services/plugins/reducer';
interface ExportNoteOptions {
    customCss?: string;
    sourceNoteIds?: string[];
    sourceFolderIds?: string[];
    printBackground?: boolean;
    pageSize?: string;
    landscape?: boolean;
    includeConflicts?: boolean;
    plugins?: PluginStates;
}
export default class InteropServiceHelper {
    private static exportNoteToHtmlFile;
    private static exportNoteTo_;
    static exportNoteToPdf(noteId: string, options?: ExportNoteOptions): Promise<any>;
    static printNote(noteId: string, options?: ExportNoteOptions): Promise<any>;
    static defaultFilename(noteId: string, fileExtension: string): Promise<string>;
    static confirmLockedNoteExport(dispatch: Dispatch, noteIds: string[], folderIds?: string[]): Promise<"cancel" | "export" | "skipLocked">;
    static export(dispatch: Dispatch, module: ExportModule, options?: ExportNoteOptions): Promise<void>;
}
export {};
