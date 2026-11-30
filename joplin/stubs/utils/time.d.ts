// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/utils/time.
// There is no implementation: provide your own module with these exports to wire the UI up.
import type dayjsImport from 'dayjs';
export declare const Second = 1000;
export declare const Minute: number;
export declare const Hour: number;
export declare const Day: number;
export declare const Week: number;
export declare const Month: number;
export declare const msleep: (ms: number) => Promise<unknown>;
export declare function timerPush(name: string): void;
export declare function timerPop(): void;
export declare const formatMsToRelative: (ms: number) => any;
export declare const formatMsToRelativeTime: (ms: number) => string;
export declare const setTimeLocale: (locale: string) => void;
export declare const setDateFormat: (format: string) => void;
export declare const setTimeFormat: (format: string) => void;
export declare const formatMsToLocal: (ms: number, format?: string | null) => any;
export declare const formatMsToDateTimeLocal: (ms: number) => any;
export declare const isValidDate: (anything: string) => any;
export declare const formatDateTimeLocalToMs: (anything: string) => number;
export declare const formatMsToDurationCompat: (ms: number) => string;
export declare const goBackInTime: (startDateMs: number, n: number, period: dayjsImport.ManipulateType) => any;
export declare const formatMsToUTC: (ms: number, format?: string | null) => any;
