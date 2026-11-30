// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/commands/ToolbarButtonUtils.
// There is no implementation: provide your own module with these exports to wire the UI up.
import CommandService from '../CommandService';
import KeymapService from '../KeymapService';
export interface ToolbarButtonInfo {
    type: 'button';
    name: string;
    tooltip: string;
    iconName: string;
    enabled: boolean;
    visible: boolean;
    onClick(): void;
    title: string;
}
interface SeparatorItem extends Omit<Partial<ToolbarButtonInfo>, 'type'> {
    type: 'separator';
}
export declare const separatorItem: SeparatorItem;
export type ToolbarItem = ToolbarButtonInfo | SeparatorItem;
export type ToolbarButtonOverride = Pick<ToolbarButtonInfo, 'enabled'>;
export default class ToolbarButtonUtils {
    private service_;
    private toolbarButtonCache_;
    constructor(service: CommandService);
    private get service();
    private commandToToolbarButton;
    commandsToToolbarButtons(commandNames: string[], whenClauseContext: any, keymapService?: (KeymapService | null), overrides?: Record<string, ToolbarButtonOverride>): ToolbarItem[];
}
export {};
