// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/hooks/useAsyncEffect.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { type DependencyList } from 'react';
type CleanupCallback = () => void;
export interface AsyncEffectEvent {
    cancelled: boolean;
    onCleanup: (callback: CleanupCallback) => void;
}
export type EffectFunction = (event: AsyncEffectEvent) => Promise<void>;
export default function (effect: EffectFunction, dependencies: DependencyList): void;
export {};
