// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/app-desktop/gui/WindowCommandsAndDialogs/commands/gotoAnything.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { CommandRuntime, CommandDeclaration } from '@joplin/lib/services/CommandService';
import { Mode } from '../../../plugins/GotoAnything';
export declare enum UiType {
    GotoAnything = "gotoAnything",
    CommandPalette = "commandPalette",
    ControlledApi = "controlledApi"
}
export interface GotoAnythingOptions {
    mode?: Mode;
    alwaysShowHelp?: boolean;
}
export declare const declaration: CommandDeclaration;
export declare const runtime: () => CommandRuntime;
