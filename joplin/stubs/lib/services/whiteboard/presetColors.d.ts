// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/whiteboard/presetColors.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { CanvasColor } from './jsoncanvas';
import { ThemeAppearance } from '../../themes/type';
export type PresetRole = 'stroke' | 'fill';
interface PresetHexes {
    stroke: string;
    fill: string;
}
interface Preset {
    id: CanvasColor;
    label: string;
    light: PresetHexes;
    dark: PresetHexes;
}
export declare const presetColors: Preset[];
export declare const resolveCanvasColor: (color: CanvasColor | undefined, appearance: ThemeAppearance, role: PresetRole) => string | undefined;
export {};
