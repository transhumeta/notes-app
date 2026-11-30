// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/app-desktop/gui/NoteListWrapper/NoteListWrapper.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { EventEmitter } from 'events';
import { Size } from '../ResizableLayout/utils/types';
import { NoteListColumns } from '@joplin/lib/services/plugins/api/noteListType';
interface Props {
    resizableLayoutEventEmitter: EventEmitter;
    size: Size;
    visible: boolean;
    themeId: number;
    listRendererId: string;
    startupPluginsLoaded: boolean;
    notesSortOrderField: string;
    notesSortOrderReverse: boolean;
    columns: NoteListColumns;
    selectedFolderId: string;
}
export default function NoteListWrapper(props: Props): any;
export {};
