// Adapted for notes-app on 2026-11-30 from Joplin d3e0bc8ffd06,
// app-desktop/gui/Root.tsx (AGPL-3.0-or-later). The same providers and
// window-level dialogs around Joplin's MainScreen, without Electron's menu bar,
// the screen navigator (settings, sync and login screens aren't part of the
// browser version) or secondary windows.
import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { connect } from 'react-redux';
import { createGlobalStyle, StyleSheetManager, ThemeProvider } from 'styled-components';
import { themeStyle } from '@joplin/lib/theme';
import { defaultWindowId } from '@joplin/lib/reducer';
import { AppState } from '../../packages/app-desktop/app.reducer';
import MainScreen from '../../packages/app-desktop/gui/MainScreen';
import StyleSheetContainer from '../../packages/app-desktop/gui/StyleSheets/StyleSheetContainer';
import PopupNotificationProvider from '../../packages/app-desktop/gui/PopupNotification/PopupNotificationProvider';
import WindowCommandsAndDialogs from '../../packages/app-desktop/gui/WindowCommandsAndDialogs/WindowCommandsAndDialogs';

const GlobalStyle = createGlobalStyle`
	* {
		box-sizing: border-box;
	}
`;

interface Props {
	themeId: number;
}

// Joplin's Navigator gives the screen the size of its container.
const useContainerSize = () => {
	const ref = useRef<HTMLDivElement>(null);
	const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });
	useEffect(() => {
		const element = ref.current;
		if (!element) return () => {};
		const update = () => {
			const width = element.clientWidth;
			const height = element.clientHeight;
			setSize(current => (current.width === width && current.height === height ? current : { width, height }));
		};
		update();
		const observer = new ResizeObserver(update);
		observer.observe(element);
		return () => observer.disconnect();
	}, []);
	return { ref, size };
};

const RootComponent = (props: Props) => {
	const theme = themeStyle(props.themeId);
	const { ref, size } = useContainerSize();

	return (
		<StyleSheetManager disableVendorPrefixes>
			<ThemeProvider theme={theme}>
				<PopupNotificationProvider>
					<StyleSheetContainer/>
					<GlobalStyle/>
					<WindowCommandsAndDialogs windowId={defaultWindowId} />
					<div ref={ref} className="nb-app-root" style={{ width: '100vw', height: '100vh' }}>
						<MainScreen style={size} />
					</div>
				</PopupNotificationProvider>
			</ThemeProvider>
		</StyleSheetManager>
	);
};

const mapStateToProps = (state: AppState) => ({
	themeId: state.settings.theme,
});

export default connect(mapStateToProps)(RootComponent);
