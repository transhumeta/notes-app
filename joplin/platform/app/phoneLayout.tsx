// Written for notes-app: Joplin's main screen on a phone.
//
// On a narrow screen the sidebar, the note list and the editor are shown one
// at a time, with a bar at the top to go back. Joplin's own layout still does
// the work: each of the three columns is made as wide as the screen, the
// screen is three screens wide, and it slides to show the column in use.
// When the screen gets wider again, the desktop layout comes back.
import * as React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { _ } from '@joplin/lib/locale';
import { getTrashFolderId } from '@joplin/lib/services/trash';
import { ALL_NOTES_FILTER_ID } from '@joplin/lib/reserved-ids';
import { AppState } from '../../packages/app-desktop/app.reducer';
import { LayoutItem } from '../../packages/app-desktop/gui/ResizableLayout/utils/types';
import setLayoutItemProps from '../../packages/app-desktop/gui/ResizableLayout/utils/setLayoutItemProps';
import layoutItemProp from '../../packages/app-desktop/gui/ResizableLayout/utils/layoutItemProp';
import { Theme } from '@joplin/lib/themes/type';
import CommandService from '@joplin/lib/services/CommandService';
import Setting from '@joplin/lib/models/Setting';

// Below this width the screen shows one column at a time.
export const phoneMaxWidth = 640;
export const isPhoneWidth = (width: number) => width < phoneMaxWidth;

export type PhonePane = 'sidebar' | 'noteList' | 'editor';
const paneIndex: Record<PhonePane, number> = { sidebar: 0, noteList: 1, editor: 2 };
const barHeight = 48;

// Joplin's layout with the sidebar and the note list as wide as the screen
// (the editor takes the rest, which is one more screen).
const phoneLayout = (layout: LayoutItem, width: number) => {
	let output = setLayoutItemProps(layout, 'sideBar', { visible: true, width });
	output = setLayoutItemProps(output, 'noteList', { visible: true, width });
	return output;
};

const isPhoneLayout = (layout: LayoutItem, width: number) => {
	return layoutItemProp(layout, 'sideBar', 'width') === width
		&& layoutItemProp(layout, 'noteList', 'width') === width
		&& layoutItemProp(layout, 'sideBar', 'visible') !== false
		&& layoutItemProp(layout, 'noteList', 'visible') !== false;
};

// Name of what the note list shows: a notebook, a tag, All notes, a search, the Trash.
const useNotesParentTitle = () => {
	return useSelector((state: AppState) => {
		if (state.notesParentType === 'Folder') {
			if (state.selectedFolderId === getTrashFolderId()) return _('Trash');
			return state.folders.find(f => f.id === state.selectedFolderId)?.title || _('Notes');
		}
		if (state.notesParentType === 'Tag') return (state.tags.find(t => t.id === state.selectedTagId) as { title?: string })?.title || _('Tag');
		if (state.notesParentType === 'SmartFilter' && state.selectedSmartFilterId === ALL_NOTES_FILTER_ID) return _('All notes');
		if (state.notesParentType === 'Search') return _('Search');
		return _('Notes');
	});
};

// Which column to show: it follows what the person taps, as in a phone notes
// app. Each step is a browser history entry (#notebooks, #notes, #note), so
// the phone's back button or gesture goes back a column rather than leaving.
const paneHashes: Record<PhonePane, string> = { sidebar: 'notebooks', noteList: 'notes', editor: 'note' };
const paneFromHash = (): PhonePane | null => {
	const hash = window.location.hash.replace(/^#/, '');
	return (Object.keys(paneHashes) as PhonePane[]).find(p => paneHashes[p] === hash) ?? null;
};

const usePhonePane = (stripRef: React.RefObject<HTMLDivElement>) => {
	const [pane, setPaneState] = useState<PhonePane>(() => paneFromHash() ?? 'noteList');
	const paneRef = useRef(pane);
	paneRef.current = pane;
	// History entries this page added. Going back never goes past them, so the
	// back bar can't take the person out of the app.
	const pushedEntries = useRef(0);

	useEffect(() => {
		if (!paneFromHash()) history.replaceState(null, '', `#${paneHashes[paneRef.current]}`);
		const onHashChange = () => {
			const fromHash = paneFromHash();
			if (!fromHash) return;
			if (paneIndex[fromHash] < paneIndex[paneRef.current] && pushedEntries.current > 0) pushedEntries.current--;
			setPaneState(fromHash);
		};
		window.addEventListener('hashchange', onHashChange);
		return () => window.removeEventListener('hashchange', onHashChange);
	}, []);

	// Going forward adds a history entry; going back uses the browser's back.
	const openPane = useCallback((next: PhonePane) => {
		if (next === paneRef.current) return;
		if (paneIndex[next] > paneIndex[paneRef.current]) {
			pushedEntries.current++;
			window.location.hash = paneHashes[next];
		} else {
			history.replaceState(null, '', `#${paneHashes[next]}`);
		}
		setPaneState(next);
	}, []);

	const goBack = useCallback(() => {
		if (pushedEntries.current > 0) {
			history.back();
		} else {
			openPane(paneRef.current === 'editor' ? 'noteList' : 'sidebar');
		}
	}, [openPane]);

	// Taps on a notebook, tag or note open it. (Joplin selects a note by
	// itself after a notebook is chosen, so the selection alone can't say
	// whether to open the editor.)
	useEffect(() => {
		const strip = stripRef.current;
		if (!strip) return () => {};
		const onClick = (event: MouseEvent) => {
			const target = event.target as HTMLElement;
			if (!target?.closest) return;
			if (target.closest('.sidebar-expand-link')) return;
			if (target.closest('.rli-sideBar .list-item-container a.list-item')) {
				openPane('noteList');
			} else if (target.closest('.rli-noteList .note-list-item') && !target.closest('input')) {
				openPane('editor');
			}
		};
		// Capture: Joplin's note list stops clicks from going further up.
		strip.addEventListener('click', onClick, true);
		return () => strip.removeEventListener('click', onClick, true);
	}, [stripRef, openPane]);

	// A new note or to-do opens in the editor, however it was created.
	const selectedNoteId = useSelector((state: AppState) => state.selectedNoteIds[0]);
	const isNewNote = useSelector((state: AppState) => !!selectedNoteId && state.provisionalNoteIds.includes(selectedNoteId));
	useEffect(() => {
		if (isNewNote) openPane('editor');
	}, [isNewNote, selectedNoteId, openPane]);

	return { pane, goBack };
};

// The columns that are off screen can't be reached with the keyboard or a
// screen reader.
const useInertColumns = (stripRef: React.RefObject<HTMLDivElement>, pane: PhonePane) => {
	useEffect(() => {
		const strip = stripRef.current;
		if (!strip) return;
		const columns: Record<PhonePane, string> = { sidebar: '.rli-sideBar', noteList: '.rli-noteList', editor: '.rli-editor' };
		for (const [name, selector] of Object.entries(columns)) {
			const element = strip.querySelector(selector) as HTMLElement & { inert: boolean };
			if (element) element.inert = name !== pane;
		}
	});
};

interface Props {
	width: number;
	height: number;
	theme: Theme;
	renderScreen: (style: { width: number; height: number })=> React.ReactNode;
}

export const PhoneScreen = (props: Props) => {
	const { width, height, theme } = props;
	const stripRef = useRef<HTMLDivElement>(null);
	const { pane, goBack } = usePhonePane(stripRef);
	useInertColumns(stripRef, pane);
	const dispatch = useDispatch();
	const mainLayout = useSelector((state: AppState) => state.mainLayout);
	const noteVisiblePanes = useSelector((state: AppState) => state.noteVisiblePanes);
	const parentTitle = useNotesParentTitle();
	const isDeepDark = useSelector((state: AppState) => state.settings.theme === Setting.THEME_OLED_DARK);

	// Keep Joplin's layout in its phone form while this screen is shown, and
	// put the desktop layout back afterwards.
	const desktopLayout = useRef<LayoutItem | null>(null);
	useEffect(() => {
		if (!mainLayout || isPhoneLayout(mainLayout, width)) return;
		desktopLayout.current ??= mainLayout;
		dispatch({ type: 'MAIN_LAYOUT_SET', value: phoneLayout(mainLayout, width) });
	}, [mainLayout, width, dispatch]);
	useEffect(() => () => {
		if (desktopLayout.current) dispatch({ type: 'MAIN_LAYOUT_SET', value: desktopLayout.current });
	}, [dispatch]);

	// The editor and the preview side by side don't fit: show the editor.
	useEffect(() => {
		if (noteVisiblePanes?.length > 1) dispatch({ type: 'NOTE_VISIBLE_PANES_SET', panes: ['editor'] });
	}, [noteVisiblePanes, dispatch]);

	// For browsers without overflow: clip.
	const resetScroll = useCallback((event: React.UIEvent<HTMLDivElement>) => {
		const element = event.currentTarget;
		if (element.scrollLeft || element.scrollTop) element.scrollTo(0, 0);
	}, []);

	const screenStyle = useMemo(() => ({ width: width * 3, height: height - barHeight }), [width, height]);

	const backLabel = pane === 'editor' ? parentTitle : _('Notebooks');
	const title = pane === 'sidebar' ? _('Notebooks') : pane === 'noteList' ? parentTitle : '';

	return (
		<div className="nb-phone-screen" style={{ width, height, overflow: 'clip', display: 'flex', flexDirection: 'column' }} onScroll={resetScroll}>
			<div
				className="nb-phone-bar"
				style={{ height: barHeight, flex: 'none', display: 'flex', alignItems: 'center', gap: 4, padding: '0 8px',
					background: theme.backgroundColor3, color: theme.color3, borderBottom: `1px solid ${theme.dividerColor}` }}
			>
				{pane !== 'sidebar' ? (
					<button type="button" className="nb-phone-back" onClick={goBack} aria-label={_('Back to %s', backLabel)}>
						<i className="fas fa-chevron-left" aria-hidden="true" />
						<span>{backLabel}</span>
					</button>
				) : null}
				<span className="nb-phone-title" aria-live="polite">{title}</span>
				<button
					type="button"
					className="nb-phone-icon-button"
					onClick={() => { void CommandService.instance().execute('toggleDeepDarkMode'); }}
					aria-label={isDeepDark ? _('Turn off deep dark mode') : _('Turn on deep dark mode')}
					aria-pressed={isDeepDark}
					title={isDeepDark ? _('Turn off deep dark mode') : _('Turn on deep dark mode')}
				>
					<i className={isDeepDark ? 'fas fa-sun' : 'fas fa-moon'} aria-hidden="true" />
				</button>
			</div>
			{/* "clip" rather than "hidden": a hidden overflow can still be
			    scrolled by the browser, to show a field that gets focus, which
			    would shift the columns. */}
			<div className="nb-phone-viewport" style={{ flex: 1, overflow: 'clip', position: 'relative' }} onScroll={resetScroll}>
				<div
					ref={stripRef}
					className={`nb-phone-strip -pane-${pane}`}
					style={{ width: width * 3, height: screenStyle.height, transform: `translateX(${-paneIndex[pane] * width}px)` }}
				>
					{props.renderScreen(screenStyle)}
				</div>
			</div>
		</div>
	);
};
