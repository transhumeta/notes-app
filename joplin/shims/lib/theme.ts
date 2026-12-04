// Shim for @joplin/lib/theme, written for notes-app. Provides themeStyle()
// for Joplin's two default themes. The colour values are copied from
// Joplin's packages/lib/themes/light.ts and dark.ts (AGPL-3.0-or-later).
import type { Theme, ThemeAppearance } from '@joplin/lib/themes/type';

export const themeIdLight = 1;
export const themeIdDark = 2;

const light: Theme = {
	appearance: 'light' as ThemeAppearance,
	backgroundColor: '#ffffff',
	backgroundColorTransparent: 'rgba(255,255,255,0.9)',
	oddBackgroundColor: '#eeeeee',
	color: '#32373F',
	colorError: 'red',
	colorCorrect: 'green',
	colorWarn: 'rgb(228,86,0)',
	colorWarnUrl: '#155BDA',
	colorFaded: '#627184',
	dividerColor: '#dddddd',
	selectedColor: '#e5e5e5',
	urlColor: '#155BDA',
	colorErrorSelected: '#d00000',
	shadowColor: 'rgba(0,0,0,0.15)',
	backgroundColor2: '#313640',
	color2: '#ffffff',
	selectedColor2: '#131313',
	colorError2: '#ff7070',
	colorPublished2: '#789FE9',
	colorWarn2: '#ffcb81',
	colorWarn3: '#ff7626',
	backgroundColorTransparent2: 'rgba(0, 0, 0, 0.1)',
	backgroundColor3: '#F4F5F6',
	backgroundColorHover3: '#CBDAF1',
	color3: '#627284',
	backgroundColor4: '#ffffff',
	color4: '#2D5BE5',
	backgroundColor4Dimmed: '#e3eaff',
	raisedBackgroundColor: '#e5e5e5',
	raisedColor: '#222222',
	searchMarkerBackgroundColor: '#F7D26E',
	searchMarkerColor: 'black',
	warningBackgroundColor: '#FFD08D',
	destructiveColor: '#D00707',
	tableBackgroundColor: 'rgb(247, 247, 247)',
	codeBackgroundColor: 'rgb(243, 243, 243)',
	codeBorderColor: 'rgb(220, 220, 220)',
	codeColor: 'rgb(0,0,0)',
	blockQuoteOpacity: 0.7,
	codeMirrorTheme: 'default',
	codeThemeCss: 'atom-one-light.css',
	headerBackgroundColor: '#F0F0F0',
	textSelectionColor: '#0096FF',
	colorBright2: '#ffffff',
};

const dark: Theme = {
	...light,
	appearance: 'dark' as ThemeAppearance,
	backgroundColor: '#1D2024',
	backgroundColorTransparent: 'rgba(255,255,255,0.9)',
	oddBackgroundColor: '#141517',
	color: '#dddddd',
	colorError: '#ff4444',
	colorCorrect: '#72b972',
	colorWarn: '#9A5B00',
	colorWarnUrl: '#ffff82',
	colorFaded: '#999999',
	dividerColor: '#555555',
	selectedColor: '#616161',
	urlColor: 'rgb(166,166,255)',
	colorErrorSelected: '#FFD7D7',
	backgroundColor2: '#181A1D',
	color2: '#ffffff',
	selectedColor2: '#013F74',
	colorError2: '#ff6c6c',
	colorPublished2: '#789FE9',
	colorWarn2: '#ffcb81',
	colorWarn3: '#ffcb81',
	backgroundColorTransparent2: 'rgba(255, 255, 255, 0.1)',
	backgroundColor3: '#2E3138',
	backgroundColorHover3: '#4E4E4E',
	color3: '#dddddd',
	backgroundColor4: '#1D2024',
	color4: '#789FE9',
	backgroundColor4Dimmed: '#303543',
	raisedBackgroundColor: '#474747',
	raisedColor: '#ffffff',
	searchMarkerBackgroundColor: '#F7D26E',
	searchMarkerColor: 'black',
	warningBackgroundColor: '#013F74',
	destructiveColor: '#F07777',
	tableBackgroundColor: 'rgb(40, 41, 42)',
	codeBackgroundColor: 'rgb(47, 48, 49)',
	codeBorderColor: 'rgb(70, 70, 70)',
	codeColor: '#ffffff',
	codeMirrorTheme: 'material-darker',
	codeThemeCss: 'atom-one-dark-reasonable.css',
	headerBackgroundColor: '#2D3136',
	textSelectionColor: '#00AEFF',
};

// The font fields the editor reads, on top of the theme colours.
export interface ThemeStyle extends Theme {
	themeId: number;
	fontFamily: string;
	fontSize: number;
	fontSizeUnits: string;
	monospaceFont: string;
}

export const themeStyle = (themeId: number): ThemeStyle => {
	return {
		...(themeId === themeIdDark ? dark : light),
		themeId,
		fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
		fontSize: 15,
		fontSizeUnits: 'px',
		monospaceFont: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
	};
};
