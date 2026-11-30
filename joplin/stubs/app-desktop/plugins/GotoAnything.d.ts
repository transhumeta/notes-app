// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/app-desktop/plugins/GotoAnything.
// There is no implementation: provide your own module with these exports to wire the UI up.
import * as React from 'react';
import { Dispatch } from 'redux';
import { ModelType } from '@joplin/lib/BaseModel';
import { FolderEntity, NoteEntity, ResourceEntity, TagEntity } from '@joplin/lib/services/database/types';
import { PluginManifest } from '@joplin/lib/services/PluginManager';
export declare enum Mode {
    Default = 0,
    TitleOnly = 1
}
export interface UserDataCallbackEvent {
    type: ModelType;
    item: NoteEntity | FolderEntity | ResourceEntity | TagEntity;
}
export type UserDataCallbackResolve = (event: UserDataCallbackEvent) => void;
export type UserDataCallbackReject = (error: Error) => void;
export interface UserDataCallback {
    resolve: UserDataCallbackResolve;
    reject: UserDataCallbackReject;
}
export interface GotoAnythingUserData {
    startString?: string;
    mode?: Mode;
    callback?: UserDataCallback;
    alwaysShowHelp?: boolean;
}
interface Props {
    themeId: number;
    dispatch: Dispatch;
    folders: FolderEntity[];
    showCompletedTodos: boolean;
    userData: GotoAnythingUserData;
}
declare class GotoAnything {
    dispatch: Dispatch;
    static Dialog: React.ComponentType<Props>;
    static manifest: PluginManifest;
    onTrigger(event: {
        userData: GotoAnythingUserData;
    }): void;
}
export default GotoAnything;
