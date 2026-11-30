// Modified for notes-app on 2026-11-30 from Joplin d3e0bc8ffd06: removed AI semantic-search highlighting (useSemanticSearchMatches). The props are unchanged so callers still compile.
import { HighlightedWord, SearchEntry } from '@joplin/lib/reducer';
import { ProcessResultsRow } from '@joplin/lib/services/search/SearchEngine';
import { useMemo } from 'react';

interface SearchMarkersOptions {
	searchTimestamp: number;
	selectedIndex: number;
	separateWordSearch: boolean;
	withSelection?: boolean;
}


export interface SearchMarkers {
	keywords: HighlightedWord[];
	options: SearchMarkersOptions;
}

function defaultSearchMarkers(): SearchMarkers {
	return {
		keywords: [],
		options: {
			searchTimestamp: 0,
			selectedIndex: 0,
			separateWordSearch: false,
		},
	};
}

interface UseSearchMarkersProps {
	showLocalSearch: boolean;
	localSearchMarkerOptions: ()=> SearchMarkers;
	noteId: string;
	searchResults: ProcessResultsRow[];
	searchId: string;
	searches: SearchEntry[];
	highlightedWords: HighlightedWord[];
	noteTitle: string;
}

export default function useSearchMarkers({
	showLocalSearch,
	localSearchMarkerOptions,
	highlightedWords,
}: UseSearchMarkersProps) {
	return useMemo((): SearchMarkers => {
		if (showLocalSearch) return localSearchMarkerOptions();

		const output = defaultSearchMarkers();
		output.keywords = highlightedWords ?? [];

		return output;
	}, [highlightedWords, showLocalSearch, localSearchMarkerOptions]);
}
