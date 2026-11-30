// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/shim.
// There is no implementation: provide your own module with these exports to wire the UI up.
import type * as React from 'react';
import type * as ReactDom from 'react-dom';
import type { NoteEntity, ResourceEntity } from './services/database/types';
import type FsDriverBase from './fs-driver-base';
import type FileApiDriverLocal from './file-api-driver-local';
import type { Crypto } from './services/e2ee/types';
import type { MarkupLanguage } from '@joplin/renderer';
import { FetchBlobOptions } from './types';
export interface CreateResourceFromPathOptions {
    resizeLargeImages?: 'always' | 'never' | 'ask';
    userSideValidation?: boolean;
    destinationResourceId?: string;
}
export interface CreatePdfFromImagesOptions {
    minPage?: number;
    maxPage?: number;
    scaleFactor?: number;
}
export interface PdfInfo {
    pageCount: number;
}
export interface PdfPageImage {
    path: string;
    width: number;
    height: number;
}
export interface Keytar {
    setPassword(key: string, client: string, password: string): Promise<void>;
    getPassword(key: string, client: string): Promise<string | null>;
    deletePassword(key: string, client: string): Promise<void>;
}
export interface FetchOptions {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    agent?: unknown;
    signal?: AbortSignal;
}
interface AttachFileToNoteOptions {
    resizeLargeImages?: 'always' | 'never';
    position?: number;
    markupLanguage?: MarkupLanguage;
}
export declare enum MessageBoxType {
    Confirm = "question",
    Error = "error",
    Info = "info"
}
export interface ShowMessageBoxOptions {
    title?: string;
    buttons?: string[];
    type?: MessageBoxType;
    defaultId?: number;
    cancelId?: number;
}
export declare enum ToastType {
    Info = "info",
    Error = "error",
    Success = "success"
}
export interface ShowToastOptions {
    type: ToastType;
}
export declare enum MobilePlatform {
    None = "",
    Android = "android",
    Ios = "ios",
    Web = "web"
}
export type SetClientCertificateOptions = {
    certPath: string;
    keyPath: string;
    keyPassword: string;
    domains: string[];
};
export interface HttpAgentOptions {
    timeout?: number;
    publicNetworkOnly?: boolean;
}
declare const shim: {
    Geolocation: any;
    electronBridge_: any;
    fsDriver_: any;
    httpAgent_: any;
    electronBridge: () => any;
    msleep_: (ms: number) => Promise<void>;
    isNode: () => boolean;
    isReactNative: () => boolean;
    isLinux: () => boolean;
    isGNOME: () => boolean;
    isFreeBSD: () => boolean;
    isWindows: () => boolean;
    isMac: () => boolean;
    isAppleSilicon: () => boolean;
    platformName: () => any;
    platformArch: () => string;
    deviceString: () => string;
    mobilePlatform: () => MobilePlatform;
    isElectron: () => boolean;
    isPortable: () => boolean;
    fetchRequestCanBeRetried: (error: {
        code?: string;
        message?: string;
    } | null) => boolean;
    fetchMaxRetry_: number;
    fetchMaxRetrySet: (v: number) => number;
    fetchWithRetry: (fetchFn: () => Promise<any>, options?: any) => Promise<any>;
    fetch: (_url: string, _options?: FetchOptions | null) => Promise<Response>;
    debugFetch: (_url: string, _options: FetchOptions | null) => Promise<unknown>;
    fetchText: (url: string, options?: FetchOptions | null) => Promise<string>;
    createResourceFromPath: (_filePath: string, _defaultProps?: ResourceEntity, _options?: CreateResourceFromPathOptions) => Promise<ResourceEntity>;
    FormData: {
        new (form?: HTMLFormElement, submitter?: HTMLElement | null): FormData;
        prototype: FormData;
    };
    fsDriver: () => FsDriverBase;
    sharpEnabled: () => boolean;
    FileApiDriverLocal: typeof FileApiDriverLocal;
    readLocalFileBase64: (_path: string) => any;
    uploadBlob: (_url: string, _options: any) => any;
    sjclModule: any;
    crypto: Crypto;
    randomBytes: (_count: number) => Promise<any>;
    stringByteLength: (_s: string) => number;
    detectAndSetLocale: Function;
    attachFileToNote: (_note: NoteEntity, _filePath: string, _options?: AttachFileToNoteOptions) => Promise<NoteEntity>;
    attachFileToNoteBody: (_body: string, _filePath: string, _position: number, _options: any) => Promise<string>;
    imageToDataUrl: (_filePath: string, _maxSize?: number) => Promise<string>;
    imageFromDataUrl: (_imageDataUrl: string, _filePath: string, _options?: any) => Promise<any>;
    fetchBlob: (_url: string, _options?: FetchBlobOptions) => any;
    pdfExtractEmbeddedText: (_pdfPath: string) => Promise<string[]>;
    pdfToImages: (_pdfPath: string, _outputDirectoryPath: string, _options?: CreatePdfFromImagesOptions) => Promise<string[]>;
    pdfToImagesWithDimensions: (_pdfPath: string, _outputDirectoryPath: string, _options?: CreatePdfFromImagesOptions) => Promise<PdfPageImage[]>;
    pdfInfo: (_pdfPath: string) => Promise<PdfInfo>;
    createAccessiblePdf: (_originalPdfPath: string, _ocrDetails: string, _outputPath: string, _tempDir: string) => Promise<void>;
    openUrl: (_url: string) => any;
    httpAgent: (_url: string, _options?: HttpAgentOptions) => any;
    openOrCreateFile: (_path: string, _defaultContents: string) => string;
    waitForFrame: () => Promise<number>;
    appVersion: () => string;
    injectedJs: (_name: string) => string;
    injectedCss: (_name: string) => string;
    isTestingEnv: () => boolean;
    setIsTestingEnv: (v: boolean) => void;
    pathRelativeToCwd: (_path: string) => string;
    showMessageBox: (_message: string, _options?: ShowMessageBoxOptions) => Promise<number>;
    showErrorDialog: (message: string) => Promise<void>;
    showConfirmationDialog: (message: string) => Promise<boolean>;
    showToast: (message: string, { type }?: ShowToastOptions) => Promise<void>;
    writeImageToFile: (_image: any, _format: string, _filePath: string) => Promise<void>;
    restartApp: () => void | Promise<void>;
    setTimeout: (_fn: () => void, _interval: number) => any;
    setInterval: (_fn: () => void, _interval: number) => any;
    clearTimeout: (_id: any) => void;
    clearInterval: (_id: any) => void;
    setNodeSqlite: (nodeSqlite: any) => void;
    nodeSqlite: () => any;
    setSqliteVec: (sqliteVec: any) => void;
    sqliteVec: () => any;
    setOnnxRuntime: (onnxRuntime: any) => void;
    onnxRuntime: () => any;
    setReact: (react: typeof React) => void;
    react: () => any;
    setReactDom: (reactDom: typeof ReactDom) => void;
    reactDom: () => any;
    dgram: () => any;
    platformSupportsKeyChain: () => boolean;
    keytar: () => Keytar;
    requireDynamic: (_path: string) => any;
};
export default shim;
