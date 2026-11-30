// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/models/utils/checkPlaintextUploadConfirmed.
// There is no implementation: provide your own module with these exports to wire the UI up.
import { BaseItemEntity } from '../../services/database/types';
export interface PlaintextUploadConfirmation {
    id: string;
    updatedTime: number | null;
}
export type PlaintextUploadConfirmations = ReadonlyMap<string, number | null>;
declare const checkPlaintextUploadConfirmed: (item: BaseItemEntity, confirmations: PlaintextUploadConfirmations | null) => void;
export default checkPlaintextUploadConfirmed;
