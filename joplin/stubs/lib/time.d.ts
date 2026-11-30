// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/time.
// There is no implementation: provide your own module with these exports to wire the UI up.
type ConditionHandler = () => boolean;
declare class Time {
    private dateFormat_;
    private timeFormat_;
    private locale_;
    locale(): string;
    setLocale(v: string): void;
    dateFormat(): string;
    setDateFormat(v: string): void;
    timeFormat(): string;
    setTimeFormat(v: string): void;
    use24HourFormat(): boolean;
    formatDateToLocal(date: Date, format?: string): string;
    dateTimeFormat(): string;
    unix(): number;
    unixMs(): number;
    unixMsToObject(ms: number): Date;
    unixMsToS(ms: number): number;
    unixMsToIso(ms: number): string;
    unixMsToIsoSec(ms: number): string;
    unixMsToRfc3339Sec(ms: number): string;
    rfc3339SecToUnixMs(rfc3339: string): number;
    unixMsToLocalDateTime(ms: number): string;
    unixMsToLocalHms(ms: number): any;
    formatMsToLocal(ms: number, format?: string): string;
    formatLocalToMs(localDateTime: string | number | Date, format?: string): any;
    anythingToDateTime(o: string | number | Date | {
        toDate(): Date;
    } | null, defaultValue?: Date): any;
    anythingToMs(o: string | number | Date | {
        toDate(): Date;
    } | null, defaultValue?: number): any;
    msleep(ms: number): Promise<void>;
    sleep(seconds: number): Promise<void>;
    goBackInTime(startDate: string | number | Date, n: number, period: string): any;
    goForwardInTime(startDate: string | number | Date, n: number, period: string): any;
    waitTillCondition(condition: ConditionHandler): Promise<unknown>;
}
declare const time: Time;
export default time;
