// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/eventManager.
// There is no implementation: provide your own module with these exports to wire the UI up.
import type { State as AppState } from './reducer';
import { ModelType } from './BaseModel';
import { NoteEntity } from './services/database/types';
export declare enum EventName {
    ResourceCreate = "resourceCreate",
    ResourceChange = "resourceChange",
    SettingsChange = "settingsChange",
    TodoToggle = "todoToggle",
    SyncStart = "syncStart",
    SessionEstablished = "sessionEstablished",
    SyncComplete = "syncComplete",
    ItemChange = "itemChange",
    NoteAlarmTrigger = "noteAlarmTrigger",
    AlarmChange = "alarmChange",
    KeymapChange = "keymapChange",
    NoteContentChange = "noteContentChange",
    OcrServiceResourcesProcessed = "ocrServiceResourcesProcessed",
    NoteResourceIndexed = "noteResourceIndexed",
    WindowOpen = "windowOpen",
    WindowClose = "windowClose",
    NoteLockSessionChange = "noteLockSessionChange",
    NoteLockNoteStateChange = "noteLockNoteStateChange"
}
export interface ItemChangeEvent {
    itemType: ModelType;
    itemId: string;
    changeId: string;
    eventType: number;
}
interface SyncCompleteEvent {
    withErrors: boolean;
}
export interface ResourceChangeEvent {
    id: string;
}
interface NoteContentChangeEvent {
    note: NoteEntity;
}
interface NoteAlarmTriggerEvent {
    noteId: string;
}
interface SettingsChangeEvent {
    keys: string[];
}
interface AlarmChangeEvent {
    noteId: string;
    note: NoteEntity;
}
export interface WindowOpenEvent {
    windowId: string;
}
export interface WindowCloseEvent {
    windowId: string;
}
export interface NoteLockSessionChangeEvent {
    unlocked: boolean;
}
export interface NoteLockNoteStateChangeEvent {
    noteId: string;
    isLocked: boolean;
}
type EventArgs = {
    [EventName.ResourceCreate]: [];
    [EventName.ResourceChange]: [ResourceChangeEvent];
    [EventName.SettingsChange]: [SettingsChangeEvent];
    [EventName.TodoToggle]: [];
    [EventName.SyncStart]: [];
    [EventName.SessionEstablished]: [];
    [EventName.SyncComplete]: [SyncCompleteEvent];
    [EventName.ItemChange]: [ItemChangeEvent];
    [EventName.NoteAlarmTrigger]: [NoteAlarmTriggerEvent];
    [EventName.AlarmChange]: [AlarmChangeEvent];
    [EventName.KeymapChange]: [];
    [EventName.NoteContentChange]: [NoteContentChangeEvent];
    [EventName.OcrServiceResourcesProcessed]: [];
    [EventName.NoteResourceIndexed]: [];
    [EventName.WindowOpen]: [WindowOpenEvent];
    [EventName.WindowClose]: [WindowCloseEvent];
    [EventName.NoteLockSessionChange]: [NoteLockSessionChangeEvent];
    [EventName.NoteLockNoteStateChange]: [NoteLockNoteStateChangeEvent];
};
type EventListenerCallbacks = {
    [n in EventName]: (...args: EventArgs[n]) => void;
};
export type EventListenerCallback<Name extends EventName> = EventListenerCallbacks[Name];
type AppStateChangeCallback<T = unknown> = (event: {
    value: T;
}) => void;
export type FilterHandler<T = unknown> = (object: T) => T | Promise<T>;
export declare class EventManager {
    private emitter_;
    private appStatePrevious_;
    private appStateWatchedProps_;
    private appStateListeners_;
    constructor();
    reset(): void;
    on<Name extends EventName>(eventName: Name, callback: EventListenerCallback<Name>): any;
    emit<Name extends EventName>(eventName: Name, ...args: EventArgs[Name]): any;
    removeListener<Name extends EventName>(eventName: Name, callback: EventListenerCallback<Name>): any;
    off<Name extends EventName>(eventName: Name, callback: EventListenerCallback<Name>): any;
    filterOn<T = unknown>(filterName: string, callback: FilterHandler<T>): any;
    filterOff<T = unknown>(filterName: string, callback: FilterHandler<T>): any;
    filterEmit<T = unknown>(filterName: string, object: T): Promise<T>;
    appStateOn<T = unknown>(propName: string, callback: AppStateChangeCallback<T>): void;
    appStateOff<T = unknown>(propName: string, callback: AppStateChangeCallback<T>): void;
    private stateValue_;
    appStateEmit(state: AppState): void;
    once<Name extends EventName>(eventName: Name, callback: EventListenerCallback<Name>): any;
    listenerCounter_(event: EventName): {
        getCountRemoved: () => number;
    };
}
declare const eventManager: EventManager;
export default eventManager;
