// Written for notes-app. Joplin's plugin platform layer. Plugins don't run in
// the browser version, so components register with it and nothing uses them.
import type RealPlatformImplementation from '../../../../stubs/app-desktop/services/plugins/PlatformImplementation';

class BrowserPlatformImplementation {
	private static instance_: BrowserPlatformImplementation | null = null;
	private components_: Record<string, unknown> = {};

	public static instance() {
		if (!this.instance_) this.instance_ = new BrowserPlatformImplementation();
		return this.instance_;
	}

	public registerComponent(name: string, component: unknown) {
		this.components_[name] = component;
	}

	public unregisterComponent(name: string) {
		delete this.components_[name];
	}
}

type PlatformImplementation = RealPlatformImplementation;
const PlatformImplementation = BrowserPlatformImplementation as unknown as typeof RealPlatformImplementation;
export default PlatformImplementation;
