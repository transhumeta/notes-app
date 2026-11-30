// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/PostMessageService.
// There is no implementation: provide your own module with these exports to wire the UI up.
export declare enum MessageParticipant {
    ContentScript = "contentScript",
    Plugin = "plugin",
    UserWebview = "userWebview"
}
export declare enum ResponderComponentType {
    NoteTextViewer = "noteTextViewer",
    UserWebview = "userWebview"
}
export interface MessageResponse {
    responseId: string;
    response: unknown;
    error: Error | null;
}
type MessageResponder = (message: MessageResponse) => void;
type ViewMessageHandler = (message: any) => void;
interface Message {
    pluginId: string;
    windowId: string;
    contentScriptId: string;
    viewId: string;
    from: MessageParticipant;
    to: MessageParticipant;
    id: string;
    content: unknown;
}
export default class PostMessageService {
    private static instance_;
    private responders_;
    private viewMessageHandlers_;
    static instance(): PostMessageService;
    postMessage(message: Message): Promise<void>;
    private viewMessageHandler;
    private sendResponse;
    private responder;
    registerResponder(type: ResponderComponentType, viewId: string, windowId: string, responder: MessageResponder): void;
    unregisterResponder(type: ResponderComponentType, viewId: string, windowId: string): void;
    registerViewMessageHandler(type: ResponderComponentType, viewId: string, callback: ViewMessageHandler): void;
    unregisterViewMessageHandler(type: ResponderComponentType, viewId: string): void;
}
export {};
