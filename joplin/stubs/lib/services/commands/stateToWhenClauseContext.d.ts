// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/commands/stateToWhenClauseContext.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { State } from '../../reducer';
export interface WhenClauseContextOptions {
    commandFolderId?: string;
    commandFolderIds?: string[];
    commandNoteId?: string;
    windowId?: string;
}
export interface WhenClauseContext {
    allSelectedNotesAreDeleted: boolean;
    selectionIncludesHtmlNotes: boolean;
    foldersAreDeleted: boolean;
    foldersIncludeReadOnly: boolean;
    folderIsDeleted: boolean;
    folderIsReadOnly: boolean;
    folderIsPublished: boolean;
    folderIsShared: boolean;
    folderIsShareRoot: boolean;
    folderIsShareRootAndNotOwnedByUser: boolean;
    folderIsShareRootAndOwnedByUser: boolean;
    folderIsTrash: boolean;
    hasMultiProfiles: boolean;
    historyhasBackwardNotes: boolean;
    historyhasForwardNotes: boolean;
    inConflictFolder: boolean;
    inTrash: boolean;
    joplinCloudAccountType: number;
    joplinServerConnected: boolean;
    multipleNotesSelected: boolean;
    noNotesSelected: boolean;
    noteIsDeleted: boolean;
    noteIsHtml: boolean;
    noteIsLocked: boolean;
    noteLockContentUnavailable: boolean;
    noteLockSessionUnlocked: boolean;
    noteLockMigrationRunning: boolean;
    noteIsMarkdown: boolean;
    noteIsReadOnly: boolean;
    noteIsReadOnlyShare: boolean;
    noteIsTodo: boolean;
    notesAreBeingSaved: boolean;
    noteTodoCompleted: boolean;
    oneFolderSelected: boolean;
    oneNoteSelected: boolean;
    selectedFolderIsValid: boolean;
    someNotesSelected: boolean;
    syncStarted: boolean;
    hasActivePluginEditor: boolean;
}
export default function stateToWhenClauseContext(state: State, options?: WhenClauseContextOptions): WhenClauseContext;
