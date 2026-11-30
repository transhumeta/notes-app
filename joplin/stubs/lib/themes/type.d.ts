// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/themes/type.
// There is no implementation: provide your own module with these exports to wire the UI up.
export declare enum ThemeAppearance {
    Light = "light",
    Dark = "dark"
}
export interface Theme {
    appearance: ThemeAppearance;
    backgroundColor: string;
    backgroundColorTransparent: string;
    oddBackgroundColor: string;
    color: string;
    colorError: string;
    colorErrorSelected: string;
    colorCorrect: string;
    colorWarn: string;
    colorWarnUrl: string;
    colorFaded: string;
    dividerColor: string;
    selectedColor: string;
    urlColor: string;
    shadowColor: string;
    backgroundColor2: string;
    backgroundColorTransparent2: string;
    color2: string;
    selectedColor2: string;
    colorError2: string;
    colorPublished2?: string;
    colorWarn2: string;
    colorWarn3: string;
    backgroundColor3: string;
    backgroundColorHover3: string;
    color3: string;
    color4: string;
    backgroundColor4: string;
    backgroundColor4Dimmed: string;
    backgroundColor5?: string;
    color5?: string;
    raisedBackgroundColor: string;
    raisedColor: string;
    searchMarkerBackgroundColor: string;
    searchMarkerColor: string;
    warningBackgroundColor: string;
    destructiveColor: string;
    tableBackgroundColor: string;
    codeBackgroundColor: string;
    codeBorderColor: string;
    codeColor: string;
    blockQuoteOpacity: number;
    codeMirrorTheme: string;
    codeThemeCss: string;
    highlightedColor?: string;
    headerBackgroundColor: string;
    textSelectionColor: string;
    colorBright2: string;
}
