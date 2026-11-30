// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/utils/ActionLogger.
// There is no implementation: provide your own module with these exports to wire the UI up.
export declare enum ItemActionType {
    Delete = "DeleteAction"
}
export default class ActionLogger {
    private source;
    private descriptions_;
    private constructor();
    clone(): ActionLogger;
    addDescription(description: string): void;
    log(action: ItemActionType, itemIds: string | string[]): void;
    static from(source: ActionLogger | string | undefined): ActionLogger;
    private static enabled_;
    static set enabled(v: boolean);
    static get enabled(): boolean;
}
