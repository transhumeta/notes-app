// Modified for notes-app on 2026-12-04 from Joplin d3e0bc8ffd06: the sidebar, note list and toolbars are black too.
import { Theme } from './type';
import theme_dark from './dark';

const theme: Theme = {
	...theme_dark,
	backgroundColor: '#000000',
	// notes-app: black everywhere (sidebar, note list, toolbars), like ColorNote's dark theme.
	backgroundColor2: '#000000',
	backgroundColor3: '#000000',
	backgroundColorHover3: '#1c1c1c',
	backgroundColor4: '#000000',
	selectedColor: '#262626',
	color: '#dddddd',
	colorFaded: '#777777',
	dividerColor: '#3D444E',
	urlColor: 'rgb(166,166,255)',
	codeColor: '#ffffff',
	raisedBackgroundColor: '#0F2051',
	raisedColor: '#788BC3',
	tableBackgroundColor: 'rgb(0, 0, 0)',
	codeBackgroundColor: 'rgb(47, 48, 49)',
	codeBorderColor: 'rgb(70, 70, 70)',
	codeThemeCss: 'atom-one-dark-reasonable.css',
};

export default theme;
