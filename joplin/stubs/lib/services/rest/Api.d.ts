// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/rest/Api.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { PaginationOrderDir } from '../../models/utils/types';
export declare enum RequestMethod {
    GET = "GET",
    POST = "POST",
    PUT = "PUT",
    DELETE = "DELETE"
}
export interface RequestFile {
    path: string;
}
interface RequestQuery {
    fields?: string[] | string;
    token?: string;
    nounce?: string;
    page?: number;
    query?: string;
    type?: string;
    as_tree?: number;
    limit?: number;
    order_dir?: PaginationOrderDir;
    order_by?: string;
    auth_token?: string;
    cursor?: string;
    permanent?: string;
    include_deleted?: string;
    include_conflicts?: string;
}
export interface Request {
    method: RequestMethod;
    path: string;
    query: RequestQuery;
    body: any;
    bodyJson_: any;
    bodyJson: any;
    files: RequestFile[];
    params: string[];
    action?: string;
}
export declare enum AuthTokenStatus {
    Waiting = "waiting",
    Accepted = "accepted",
    Rejected = "rejected"
}
interface AuthToken {
    value: string;
    status: AuthTokenStatus;
}
export interface RequestContext {
    dispatch: (action: {
        type: string;
        [key: string]: unknown;
    }) => void;
    authToken: AuthToken;
    token: string;
}
export default class Api {
    private token_;
    private authToken_;
    private knownNounces_;
    private actionApi_;
    private resourceNameToRoute_;
    private dispatch_;
    constructor(token?: string | (() => string), dispatch?: (action: {
        type: string;
        [key: string]: unknown;
    }) => void, actionApi?: any);
    get token(): string;
    private dispatch;
    acceptAuthToken(accept: boolean): void;
    private parsePath;
    route(method: RequestMethod, path: string, query?: RequestQuery, body?: any, files?: RequestFile[]): Promise<any>;
    private checkToken_;
    private execServiceActionFromRequest_;
    private action_services;
}
export {};
