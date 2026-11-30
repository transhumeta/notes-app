// Modified for notes-app on 2026-11-30 from Joplin d3e0bc8ffd06: removed the AI chat panel label.
import { _ } from '@joplin/lib/locale';
import PluginService from '@joplin/lib/services/plugins/PluginService';
import { PluginStates, utils as pluginUtils } from '@joplin/lib/services/plugins/reducer';

const layoutKeyToLabel = (key: string, plugins: PluginStates) => {
	if (key === 'sideBar') return _('Sidebar');
	if (key === 'noteList') return _('Note list');
	if (key === 'editor') return _('Editor');

	const viewInfo = pluginUtils.viewInfoByViewId(plugins, key);
	if (viewInfo) {
		return PluginService.instance().safePluginNameById(viewInfo.plugin.id);
	}
	return key;
};

export default layoutKeyToLabel;
