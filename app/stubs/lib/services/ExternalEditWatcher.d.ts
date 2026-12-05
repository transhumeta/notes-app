// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/ExternalEditWatcher.
// There is no implementation: provide your own module with these exports to wire the UI up.
import Logger from '@joplin/utils/Logger';
import { NoteEntity } from './database/types';
type DispatchFn = (action: {
    type: string;
    [key: string]: unknown;
}) => void;
type BridgeFn = () => any;
export default class ExternalEditWatcher {
    private dispatch;
    private bridge_;
    private logger_;
    private watcher_;
    private changeEventQueue_;
    private eventEmitter_;
    private skipNextChangeEvent_;
    private lastNoteContentHash_;
    private chokidar_;
    private watcherReady_;
    private static instance_;
    static instance(): ExternalEditWatcher;
    initialize(bridge: BridgeFn, dispatch: DispatchFn): void;
    externalApi(): {
        openAndWatch: (args: {
            noteId: string;
        }) => Promise<void>;
        stopWatching: (args: {
            noteId: string;
        }) => Promise<void>;
        noteIsWatched: (args: {
            noteId: string;
        }) => Promise<boolean>;
    };
    tempDir(): string;
    on(eventName: string, callback: (...args: any[]) => void): any;
    off(eventName: string, callback: (...args: any[]) => void): any;
    setLogger(l: Logger): void;
    logger(): Logger;
    watch(fileToWatch: string): any;
    private onNoteChange_;
    private noteIdToFilePath_;
    private noteFilePathToId_;
    watchedFiles(): any[];
    noteIsWatched(note: NoteEntity): boolean;
    openAndWatch(note: NoteEntity): Promise<void>;
    stopWatching(noteId: string, flushPendingChanges?: boolean): Promise<void>;
    stopWatchingAll(): Promise<void>;
    updateNoteFile(note: NoteEntity): Promise<void>;
    private writeNoteToFile_;
}
export {};
