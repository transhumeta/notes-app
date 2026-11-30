// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/string-utils.
// There is no implementation: provide your own module with these exports to wire the UI up.
export declare const pregQuote: (str: string, delimiter?: string) => string;
export declare const replaceRegexDiacritics: any;
export declare function removeDiacritics(str: string): string;
export declare function escapeRegExp(keyword: string): string;
export declare function wrap(text: string, indent: string, width: number): any;
export declare function commandArgumentsToString(args: string[]): string;
export declare function splitCommandBatch(commandBatch: string): any[];
export declare function padLeft(string: string, length: number, padString: string): string;
export declare function toTitleCase(string: string): string;
export declare function urlDecode(string: string): string;
export declare function escapeHtml(s: string): string;
export type KeywordObjectType = {
    value: string;
    type: 'string';
} | {
    valueRegex: string;
    type: 'regex';
};
export type KeywordType = string[] | KeywordObjectType[];
interface SurroundKeywordOptions {
    escapeHtml: boolean;
}
export declare function surroundKeywords(keywords: KeywordType, text: string, prefix: string, suffix: string, options?: SurroundKeywordOptions | null): any;
export declare function substrWithEllipsis(s: string, start: number, length: number): string;
export declare function nextWhitespaceIndex(s: string, begin: number): number;
export declare function camelCaseToDash(s: string): string;
export declare function formatCssSize(v: string | number): string;
export declare function scriptType(s: string): "en" | "ja" | "ko" | "th" | "zh";
export declare const stripBom: (text: string) => string;
export declare const splitByMarkdownFormattingApproximate: (text: string) => string[];
export declare const quoteUntrustedText: (text: string, maxLength?: number) => string;
export {};
