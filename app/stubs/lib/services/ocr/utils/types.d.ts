// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/ocr/utils/types.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { ResourceOcrStatus } from '../../database/types';
export declare const emptyRecognizeResult: () => RecognizeResult;
export type RecognizeResultBoundingBox = [number, number, number, number];
export interface RecognizeResultWord {
    t: string;
    bb: RecognizeResultBoundingBox;
    bl?: RecognizeResultBoundingBox;
}
export interface RecognizeResultLine {
    words: RecognizeResultWord[];
}
export interface RecognizeResult {
    ocr_status: ResourceOcrStatus;
    ocr_text: string;
    ocr_details: string;
    ocr_error: string;
}
export interface PdfOcrPage {
    lines: RecognizeResultLine[];
}
export interface PdfOcrDetails {
    version: 1;
    pages: PdfOcrPage[];
}
