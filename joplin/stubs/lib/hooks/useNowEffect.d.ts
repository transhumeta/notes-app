// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/hooks/useNowEffect.
// There is no implementation: provide your own module with these exports to wire the UI up.
import type * as React from 'react';
type CleanupCallback = (() => void) | null;
export type EffectFunction = () => CleanupCallback;
declare const useNowEffect: (effect: EffectFunction, dependencies: React.DependencyList) => void;
export default useNowEffect;
