// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/KeymapService.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { EventListenerCallback, EventName } from '../eventManager';
import BaseService from './BaseService';
export interface KeymapItem {
    accelerator: string;
    command: string;
}
export default class KeymapService extends BaseService {
    private keymap;
    private platform;
    private customKeymapPath;
    private defaultKeymapItems;
    private lastSaveTime_;
    private modifiersRegExp;
    constructor();
    get lastSaveTime(): number;
    initialize(additionalDefaultCommandNames?: string[], platform?: string): void;
    resetKeymap(): void;
    loadCustomKeymap(customKeymapPath: string): Promise<void>;
    saveCustomKeymap(customKeymapPath?: string): Promise<void>;
    acceleratorExists(command: string): boolean;
    private convertToPlatform;
    registerCommandAccelerator(commandName: string, accelerator: string): void;
    setAccelerator(command: string, accelerator: string): void;
    getAccelerator(command: string): string;
    getDefaultAccelerator(command: string): string;
    getCommandNames(): string[];
    getKeymapItems(): KeymapItem[];
    getCustomKeymapItems(): KeymapItem[];
    getDefaultKeymapItems(): KeymapItem[];
    overrideKeymap(customKeymapItems: KeymapItem[]): void;
    private validateKeymapItem;
    validateKeymap(proposedKeymapItem?: KeymapItem): void;
    validateAccelerator(accelerator: string): void;
    domToElectronAccelerator(event: {
        keyCode: number;
        ctrlKey: boolean;
        metaKey: boolean;
        altKey: boolean;
        shiftKey: boolean;
    }): string;
    getAriaKeyShortcuts(commandName: string): string | undefined;
    on<Name extends EventName>(eventName: Name, callback: EventListenerCallback<Name>): void;
    off<Name extends EventName>(eventName: Name, callback: EventListenerCallback<Name>): void;
    private static instance_;
    static destroyInstance(): void;
    static instance(): KeymapService;
}
