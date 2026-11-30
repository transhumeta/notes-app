// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/commands/MenuUtils.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { MenuItemLocation } from '../plugins/api/types';
import CommandService, { MenuItemRole } from '../CommandService';
import { PluginStates } from '../plugins/reducer';
import { WhenClauseContextOptions } from './stateToWhenClauseContext';
export interface MenuItem {
    id?: string;
    label?: string;
    click?: () => void;
    role?: MenuItemRole;
    type?: 'normal' | 'separator' | 'submenu';
    accelerator?: string;
    checked?: boolean;
    enabled?: boolean;
}
interface MenuItems {
    [key: string]: MenuItem;
}
interface MenuItemProps {
    [key: string]: {
        enabled: boolean;
    };
}
export default class MenuUtils {
    private service_;
    private menuItemCache_;
    private menuItemPropsCache_;
    constructor(service: CommandService);
    private get service();
    private get keymapService();
    commandToMenuItem(commandName: string, onClick: (commandName: string) => void): MenuItem;
    commandToStatefulMenuItem(commandName: string, commandTarget?: unknown, options?: WhenClauseContextOptions): MenuItem;
    commandsToMenuItems(commandNames: string[], onClick: (commandName: string) => void, locale: string): MenuItems;
    commandsToMenuItemProps(commandNames: string[], whenClauseContext: any): MenuItemProps;
    pluginContextMenuItems(plugins: PluginStates, location: MenuItemLocation): MenuItem[];
}
export {};
