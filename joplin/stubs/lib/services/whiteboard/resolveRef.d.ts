// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/whiteboard/resolveRef.
// There is no implementation: provide your own module with these exports to wire the UI up.
export declare enum RefKind {
    Note = "note",
    Resource = "resource",
    External = "external"
}
export interface ResolvedRef {
    kind: RefKind;
    id: string;
}
export declare const resolveFileRef: (value: string, kindHint?: RefKind.Note | RefKind.Resource) => ResolvedRef;
export declare const isInternalRef: (value: string) => boolean;
