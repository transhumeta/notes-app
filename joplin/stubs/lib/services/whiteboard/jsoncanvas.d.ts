// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/whiteboard/jsoncanvas.
// There is no implementation: provide your own module with these exports to wire the UI up.
export type CanvasNodeSide = 'top' | 'right' | 'bottom' | 'left';
export type CanvasColor = '1' | '2' | '3' | '4' | '5' | '6' | string;
interface BaseCanvasNode {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    color?: CanvasColor;
}
export interface TextCanvasNode extends BaseCanvasNode {
    type: 'text';
    text: string;
}
export interface FileCanvasNode extends BaseCanvasNode {
    type: 'file';
    file: string;
    subpath?: string;
}
export interface LinkCanvasNode extends BaseCanvasNode {
    type: 'link';
    url: string;
}
export interface GroupCanvasNode extends BaseCanvasNode {
    type: 'group';
    label?: string;
    background?: string;
    backgroundStyle?: 'cover' | 'ratio' | 'repeat';
}
export type CanvasNode = TextCanvasNode | FileCanvasNode | LinkCanvasNode | GroupCanvasNode;
export interface CanvasEdge {
    id: string;
    fromNode: string;
    fromSide?: CanvasNodeSide;
    fromEnd?: 'none' | 'arrow';
    toNode: string;
    toSide?: CanvasNodeSide;
    toEnd?: 'none' | 'arrow';
    color?: CanvasColor;
    label?: string;
}
export interface Canvas {
    nodes: CanvasNode[];
    edges: CanvasEdge[];
}
export declare const emptyCanvas: () => Canvas;
export declare const fenceTag = "jsoncanvas";
export {};
