// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/whiteboard/parse.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { Canvas } from './jsoncanvas';
export interface ParseResult {
    canvas: Canvas;
    prefix: string;
    suffix: string;
    hasCanvas: boolean;
    parseError: string | null;
}
export declare const hasWhiteboardFence: (body: string) => boolean;
export declare const parseWhiteboard: (body: string) => ParseResult;
