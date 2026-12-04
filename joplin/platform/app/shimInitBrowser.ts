// Written for notes-app. Joplin reaches the platform it runs on through the
// `shim` object (timers, dialogs, file system, platform name...), which each
// Joplin app fills in at start-up (desktop: lib/shim-init-node.ts). This fills
// it in for a web page.
import * as React from 'react';
import * as ReactDom from 'react-dom';
import shim, { MessageBoxType, ShowMessageBoxOptions, ShowToastOptions, ToastType } from '@joplin/lib/shim';
import FsDriverMemory from './FsDriverMemory';
import { showMessageBox, showNotice } from './dialogs';
import { shell } from '../node/electron';
import cryptoBrowser from './cryptoBrowser';

const platform = (() => {
	const p = navigator.platform || navigator.userAgent;
	if (/Mac|iPhone|iPad/.test(p)) return 'darwin';
	if (/Win/.test(p)) return 'win32';
	return 'linux';
})();

const unavailable = (what: string) => async (..._args: unknown[]): Promise<never> => {
	throw new Error(`${what} is not available in the browser version yet.`);
};

export default function shimInitBrowser(appVersion: string) {
	const fsDriver = new FsDriverMemory();

	shim.setReact(React);
	shim.setReactDom(ReactDom);

	shim.fsDriver = () => fsDriver;
	shim.setTimeout = (fn: ()=> void, interval: number) => window.setTimeout(fn, interval);
	shim.setInterval = (fn: ()=> void, interval: number) => window.setInterval(fn, interval);
	shim.clearTimeout = (id: number) => window.clearTimeout(id);
	shim.clearInterval = (id: number) => window.clearInterval(id);
	shim.waitForFrame = () => new Promise<number>(resolve => requestAnimationFrame(resolve));

	// A desktop UI running in a browser: no Node.js, no React Native, no Electron.
	shim.isNode = () => false;
	shim.isReactNative = () => false;
	shim.isElectron = () => false;
	shim.isMac = () => platform === 'darwin';
	shim.isWindows = () => platform === 'win32';
	shim.isLinux = () => platform === 'linux';
	shim.isFreeBSD = () => false;
	shim.isAppleSilicon = () => false;
	shim.isPortable = () => false;
	shim.platformName = () => platform;
	shim.platformArch = () => '';
	shim.deviceString = () => `${platform}, browser`;
	shim.appVersion = () => appVersion;
	shim.pathRelativeToCwd = (path: string) => path;
	shim.stringByteLength = (text: string) => new TextEncoder().encode(text).length;
	shim.randomBytes = async (count: number) => Array.from(crypto.getRandomValues(new Uint8Array(count)));

	shim.fetch = (url: string, options = null) => fetch(url, options as RequestInit);
	shim.openUrl = (url: string) => {
		void shell.openExternal(url);
	};

	shim.showMessageBox = (message: string, options: ShowMessageBoxOptions = null) => showMessageBox(message, {
		...options,
		type: options?.type ?? MessageBoxType.Info,
	});
	shim.showErrorDialog = async (message: string) => {
		await showMessageBox(message, { type: MessageBoxType.Error });
	};
	shim.showConfirmationDialog = async (message: string) => {
		return (await showMessageBox(message, { type: MessageBoxType.Confirm })) === 0;
	};
	shim.crypto = cryptoBrowser;

	shim.showToast = async (message: string, options: ShowToastOptions = null) => {
		showNotice(message, options?.type === ToastType.Error ? 'error' : 'info');
	};
	shim.restartApp = () => window.location.reload();

	// Features that need files on disk or native modules.
	shim.createResourceFromPath = unavailable('Adding attachments');
	shim.attachFileToNoteBody = unavailable('Adding attachments');
	shim.attachFileToNote = unavailable('Adding attachments');
	shim.imageToDataUrl = unavailable('Reading images from disk');
	shim.writeImageToFile = unavailable('Saving images');
	shim.fetchBlob = unavailable('Downloading files');
	shim.uploadBlob = unavailable('Uploading files');
	shim.openOrCreateFile = () => {
		throw new Error('Opening files is not available in the browser version.');
	};
	shim.requireDynamic = (path: string) => {
		throw new Error(`Loading Node.js modules is not available in the browser version (${path})`);
	};
}
