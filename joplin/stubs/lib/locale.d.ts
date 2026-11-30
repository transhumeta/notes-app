// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/locale.
// There is no implementation: provide your own module with these exports to wire the UI up.
interface StringToStringMap {
    [key: string]: string;
}
declare function defaultLocale(): string;
declare function supportedLocales(): string[];
interface SupportedLocalesToLanguagesOptions {
    includeStats?: boolean;
}
declare function supportedLocalesToLanguages(options?: SupportedLocalesToLanguagesOptions): StringToStringMap;
declare function closestSupportedLocale(canonicalName: string, defaultToEnglish?: boolean, locales?: string[]): string;
declare function languageName(canonicalName: string, defaultToEnglish?: boolean): string;
declare function languageCodeOnly(canonicalName: string): string;
declare function countryCodeOnly(canonicalName: string): string;
declare function countryDisplayName(canonicalName: string): string;
declare function localeStrings(canonicalName: string): Record<string, string[]>;
declare const currentLocale: () => string;
declare function setLocale(canonicalName: string): void;
declare function languageCode(): string;
declare function localesFromLanguageCode(languageCode: string, locales: string[]): string[];
export declare const toIso639Alpha3: (code: string) => string;
declare function _(s: string, ...args: unknown[]): string;
declare function _n(singular: string, plural: string, n: number, ...args: unknown[]): any;
declare const stringByLocale: (locale: string, s: string, ...args: unknown[]) => string;
export { _, _n, supportedLocales, languageName, currentLocale, localesFromLanguageCode, languageCodeOnly, countryDisplayName, localeStrings, setLocale, supportedLocalesToLanguages, defaultLocale, closestSupportedLocale, stringByLocale, languageCode, countryCodeOnly };
