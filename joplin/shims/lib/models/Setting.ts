// Shim for @joplin/lib/models/Setting, written for notes-app. Only the theme
// ids are needed (by the editor's tests). Values match Joplin's.
import { themeIdDark, themeIdLight } from '@joplin/lib/theme';

export default class Setting {
	public static THEME_LIGHT = themeIdLight;
	public static THEME_DARK = themeIdDark;
}
