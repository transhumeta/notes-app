// Shim for @joplin/utils/time, written for notes-app. The editor uses
// msleep; its tests also use the time-unit constants (same values as Joplin's).

export const Second = 1000;
export const Minute = 60 * Second;
export const Hour = 60 * Minute;
export const Day = 24 * Hour;
export const Week = 7 * Day;
export const Month = 30 * Day;

export const msleep = (ms: number) => {
	return new Promise<void>(resolve => setTimeout(resolve, ms));
};
