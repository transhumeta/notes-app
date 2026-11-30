// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/spellChecker/SpellCheckerServiceDriverBase.
// There is no implementation: provide your own module with these exports to wire the UI up.
export default class SpellCheckerServiceDriverBase {
    initialize(): void;
    get availableLanguages(): string[];
    setLanguages(_v: string[]): void;
    get language(): string;
    addWordToSpellCheckerDictionary(_language: string, _word: string): void;
}
