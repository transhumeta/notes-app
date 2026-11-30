// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/JoplinServerApi.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { Env } from './models/Setting';
interface Options {
    baseUrl(): string;
    userContentBaseUrl(): string;
    username(): string;
    password(): string;
    apiKey(): string;
    session(): Session | null;
    env?: Env;
}
declare enum ExecOptionsResponseFormat {
    Json = "json",
    Text = "text"
}
declare enum ExecOptionsTarget {
    String = "string",
    File = "file"
}
export interface ExecOptions {
    responseFormat?: ExecOptionsResponseFormat;
    target?: ExecOptionsTarget;
    path?: string;
    source?: string;
    ignoreError?: (error: Error) => boolean;
    signal?: AbortSignal;
}
export interface Session {
    id: string;
    user_id: string;
}
export default class JoplinServerApi {
    private options_;
    private session_;
    private debugRequests_;
    private debugRequestsShowPasswords_;
    constructor(options: Options);
    baseUrl(): string;
    personalizedUserContentBaseUrl(userId: string): string;
    private getClientInfo;
    private session;
    private sessionId;
    get userId(): string;
    static connectionErrorMessage(error: Error | null): string;
    private hidePasswords;
    private requestToCurl_;
    private exec_;
    exec(method: string, path?: string, query?: Record<string, unknown>, body?: any, headers?: Record<string, string>, options?: ExecOptions): Promise<any>;
    loadSession(): Promise<void>;
}
export {};
