// Written for notes-app. Joplin's plugin service with no plugins: the browser
// version doesn't load or run plugins. The UI asks it for plugins and plugin
// views, and gets none. The types are Joplin's own.
import type RealPluginService from '../../../../stubs/lib/services/plugins/PluginService';
import type Plugin from '../../../../stubs/lib/services/plugins/Plugin';
import type { PluginSetting, PluginSettings, Plugins, SerializedPluginSettings } from '../../../../stubs/lib/services/plugins/PluginService';

export type { DefaultPluginSettings, DefaultPluginsInfo, PluginSetting, PluginSettings, Plugins, SerializedPluginSettings, SettingAndValue } from '../../../../stubs/lib/services/plugins/PluginService';

export function defaultPluginSetting(): PluginSetting {
	return { enabled: true, deleted: false, hasBeenUpdated: false } as PluginSetting;
}

class BrowserPluginService {
	private static instance_: BrowserPluginService | null = null;
	private listeners_ = new Set<()=> void>();

	public static instance() {
		if (!this.instance_) this.instance_ = new BrowserPluginService();
		return this.instance_;
	}

	public initialize() {}
	public get plugins(): Plugins { return {}; }
	public enabledPlugins(): Plugins { return {}; }
	public get pluginIds(): string[] { return []; }
	public isPluginLoaded(_pluginId: string) { return false; }
	public get isSafeMode() { return false; }
	public set isSafeMode(_value: boolean) {}
	public get appVersion() { return ''; }
	public get allPluginsStarted() { return true; }

	public addLoadedPluginsChangeListener(listener: ()=> void) {
		this.listeners_.add(listener);
		return { remove: () => this.listeners_.delete(listener) };
	}

	public pluginById(id: string): Plugin {
		throw new Error(`Plugin not found: ${id} (plugins aren't available in the browser version)`);
	}

	public safePluginNameById(id: string) { return id; }
	public viewControllerByViewId(_id: string): null { return null; }
	public pluginIdByContentScriptId(_contentScriptId: string): string | null { return null; }

	public unserializePluginSettings(settings: SerializedPluginSettings): PluginSettings {
		return { ...(settings ?? {}) } as PluginSettings;
	}

	public serializePluginSettings(settings: PluginSettings) {
		return JSON.stringify(settings);
	}

	public async destroy() {}
}

type PluginService = RealPluginService;
const PluginService = BrowserPluginService as unknown as typeof RealPluginService;
export default PluginService;
