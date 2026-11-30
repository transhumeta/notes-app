// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/NotePositionService.
// There is no implementation: provide your own module with these exports to wire the UI up.
export interface EditorCursorLocations {
    readonly richText?: unknown;
    readonly markdown?: number;
}
export default class NotePositionService {
    private constructor();
    private static instance_;
    static instance(): NotePositionService;
    private toFallbackKey_;
    private toKey_;
    private cursorFallback_;
    private cursorLocations_;
    getCursorPosition(noteId: string, windowId: string): EditorCursorLocations;
    updateCursorPosition(noteId: string, windowId: string, position: EditorCursorLocations): void;
    private scrollFallback_;
    private scrollLocations_;
    getScrollPercent(noteId: string, windowId: string): number;
    updateScrollPosition(noteId: string, windowId: string, percent: number): void;
}
