// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/app-desktop/utils/customProtocols/handleCustomProtocols.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { Session } from 'electron';
export interface AccessController {
    remove(): void;
}
export interface CustomContentProtocolHandler {
    allowReadAccessToDirectory(path: string): void;
    allowReadAccessToFile(path: string): AccessController;
    allowReadAccessToFiles(paths: string[]): AccessController;
    setMediaAccessEnabled(enabled: boolean): void;
    getMediaAccessKey(): string;
}
export interface ContentScriptRegistration {
    uri: string;
    revoke: () => void;
}
export interface CustomPluginProtocolHandler {
    registerContentScript(id: string, js: string): ContentScriptRegistration;
}
export interface CustomProtocolHandlers {
    appContent: CustomContentProtocolHandler;
    pluginContent: CustomPluginProtocolHandler;
}
declare const handleCustomProtocols: (session: Session) => CustomProtocolHandlers;
export default handleCustomProtocols;
