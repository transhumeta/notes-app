// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/hooks/useQueuedAsyncEffect.
// There is no implementation: provide your own module with these exports to wire the UI up.
import type * as React from 'react';
interface AsyncEffectEvent {
    cancelled: boolean;
}
export type EffectFunction = (event: AsyncEffectEvent) => void | Promise<void>;
export interface Options {
    interval?: number;
}
declare const _default: (effect: EffectFunction, dependencies: React.DependencyList, { interval }?: Options) => void;
export default _default;
