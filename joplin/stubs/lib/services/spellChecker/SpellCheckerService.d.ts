// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/spellChecker/SpellCheckerService.
// There is no implementation: provide your own module with these exports to wire the UI up.
import SpellCheckerServiceDriverBase from './SpellCheckerServiceDriverBase';
export default class SpellCheckerService {
    private driver_;
    private latestSelectedLanguages_;
    private static instance_;
    static instance(): SpellCheckerService;
    initialize(driver: SpellCheckerServiceDriverBase): Promise<void>;
    private get defaultLanguage();
    private loadLatestSelectedLanguages;
    private addLatestSelectedLanguage;
    setupDefaultLanguage(): void;
    get availableLanguages(): string[];
    private applyStateToDriver;
    setLanguage(language: string): void;
    get languages(): string[];
    get enabled(): boolean;
    toggleEnabled(): void;
    private addToDictionary;
    contextMenuItems(misspelledWord: string, dictionarySuggestions: string[]): any[];
    private changeLanguageMenuItem;
    private changeLanguageMenuItems;
    spellCheckerConfigMenuItems(selectedLanguages: string[], useSpellChecker: boolean): ({
        label: string;
        type: string;
        checked: boolean;
        enabled: boolean;
        click: () => void;
    } | {
        label: string;
        type: string;
        checked: boolean;
        click: () => void;
        submenu?: undefined;
    } | {
        type: string;
        label?: undefined;
        checked?: undefined;
        click?: undefined;
        submenu?: undefined;
    } | {
        label: string;
        submenu: any[];
        type?: undefined;
        checked?: undefined;
        click?: undefined;
    })[];
    spellCheckerConfigMenuItem(selectedLanguages: string[], useSpellChecker: boolean): {
        label: string;
        submenu: ({
            label: string;
            type: string;
            checked: boolean;
            enabled: boolean;
            click: () => void;
        } | {
            label: string;
            type: string;
            checked: boolean;
            click: () => void;
            submenu?: undefined;
        } | {
            type: string;
            label?: undefined;
            checked?: undefined;
            click?: undefined;
            submenu?: undefined;
        } | {
            label: string;
            submenu: any[];
            type?: undefined;
            checked?: undefined;
            click?: undefined;
        })[];
    };
}
