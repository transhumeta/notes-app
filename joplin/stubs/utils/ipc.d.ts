// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/utils/ipc.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { Server } from 'http';
import Logger, { LoggerWrapper } from './Logger';
interface HttpError extends Error {
    httpCode: number;
}
export interface Message {
    action: string;
    data: object | number | string | null;
    sourcePort?: number;
    secretKey?: string;
}
type Response = string | number | object | boolean;
export declare const newHttpError: (httpCode: number, message?: string) => HttpError;
export type IpcMessageHandler = (message: Message) => Promise<Response | void>;
export interface IpcServer {
    port: number;
    httpServer: Server;
    secretKey: string;
}
interface StartServerOptions {
    logger?: Logger | LoggerWrapper;
}
export declare const startServer: (startPort: number, secretKeyFilePath: string, messageHandler: IpcMessageHandler, options?: StartServerOptions | null) => Promise<IpcServer>;
export declare const stopServer: (server: IpcServer | null) => Promise<void>;
export interface SendMessageOutput {
    port: number;
    response: Response;
}
export interface SendMessageOptions {
    logger?: Logger | LoggerWrapper;
    sendToSpecificPortOnly?: boolean;
}
export declare const sendMessage: (startPort: number, message: Message, options?: SendMessageOptions | null) => Promise<SendMessageOutput[]>;
export {};
