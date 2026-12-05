// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/utils/types.
// There is no implementation: provide your own module with these exports to wire the UI up.
export interface Size {
    width?: number;
    height?: number;
}
export interface Link {
    title: string;
    url: string;
}
export type EmptyObject = Record<string, never>;
export type VirtualOpaqueType<Id extends string> = {
    readonly __virtualOpaqueType: Id;
};
export type RecursivePartial<T> = T extends object ? {
    [key in keyof T]?: RecursivePartial<T[key]>;
} : T;
