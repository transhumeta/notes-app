// Adapted for notes-app on 2026-11-30 from Joplin d3e0bc8ffd06,
// app-desktop/gui/Root.tsx (AGPL-3.0-or-later). The same providers and
// window-level dialogs around Joplin's MainScreen, without Electron's menu bar,
// the screen navigator (settings, sync and login screens aren't part of the
// browser version) or secondary windows. On a phone, the screen shows one
// column at a time (see phoneLayout.tsx).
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
import { isPhoneWidth, PhoneScreen } from './phoneLayout';

const GlobalStyle = createGlobalStyle`
	* {
		box-sizing: border-box;
	}
`;

interface Props {
	themeId: number;
}

// The height of the part of the page that can be seen. On a phone the
// on-screen keyboard covers the bottom of the page without always making it
// shorter, so the screen is made to fit above the keyboard.
const useVisibleHeight = () => {
	const [height, setHeight] = useState(() => window.visualViewport?.height ?? window.innerHeight);
	useEffect(() => {
		const viewport = window.visualViewport;
		if (!viewport) return () => {};
		const update = () => {
			setHeight(Math.round(viewport.height));
			// Browsers may scroll the page up to show the field being typed in.
			if (window.scrollY) window.scrollTo(0, 0);
		};
		viewport.addEventListener('resize', update);
		return () => viewport.removeEventListener('resize', update);
	}, []);
	return height;
};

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
	const visibleHeight = useVisibleHeight();
	const isPhone = isPhoneWidth(size.width);

	useEffect(() => {
		document.documentElement.classList.toggle('nb-phone', isPhone);
	}, [isPhone]);

	return (
		<StyleSheetManager disableVendorPrefixes>
			<ThemeProvider theme={theme}>
				<PopupNotificationProvider>
					<StyleSheetContainer/>
					<GlobalStyle/>
					<WindowCommandsAndDialogs windowId={defaultWindowId} />
					<div ref={ref} className="nb-app-root" style={{ width: '100vw', height: isPhone ? visibleHeight : '100vh' }}>
						{isPhone ? (
							<PhoneScreen
								width={size.width}
								height={size.height}
								theme={theme}
								renderScreen={style => <MainScreen style={style} />}
							/>
						) : <MainScreen style={size} />}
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
