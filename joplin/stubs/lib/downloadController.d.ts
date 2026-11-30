// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/downloadController.
// There is no implementation: provide your own module with these exports to wire the UI up.
interface DownloadRequest {
    destroy(error?: Error): void;
}
interface DownloadChunk {
    length: number;
}
export interface DownloadController {
    totalBytes: number;
    imagesCount: number;
    maxImagesCount: number;
    imageCountExpected: number;
    printStats(imagesCountExpected: number): void;
    handleChunk(request: DownloadRequest): (chunk: DownloadChunk) => void;
    limitMessage(): string;
}
export declare class LimitedDownloadController implements DownloadController {
    private totalBytes_;
    private imagesCount_;
    private imageCountExpected_;
    private requestId;
    private maxTotalBytes;
    readonly maxImagesCount: number;
    constructor(maxTotalBytes: number, maxImagesCount: number, requestId: string);
    set totalBytes(value: number);
    get totalBytes(): number;
    set imagesCount(value: number);
    get imagesCount(): number;
    set imageCountExpected(value: number);
    get imageCountExpected(): number;
    handleChunk(request: DownloadRequest): (chunk: DownloadChunk) => void;
    printStats(): void;
    limitMessage(): string;
}
export {};
