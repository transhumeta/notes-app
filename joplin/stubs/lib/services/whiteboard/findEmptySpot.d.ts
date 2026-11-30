// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/whiteboard/findEmptySpot.
// There is no implementation: provide your own module with these exports to wire the UI up.
export interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
}
export interface Size {
    width: number;
    height: number;
}
export interface FindEmptySpotOptions {
    existing: Rect[];
    viewport: Rect | null;
    centre: {
        x: number;
        y: number;
    };
    preferred: Size;
    min: Size;
    step?: number;
    shrinkStep?: number;
    gap?: number;
}
export declare const buildSizes: (preferred: Size, min: Size, shrinkStep: number) => Size[];
declare const findEmptySpot: (options: FindEmptySpotOptions) => Rect;
export default findEmptySpot;
