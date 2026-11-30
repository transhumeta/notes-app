// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/profileConfig/types.
// There is no implementation: provide your own module with these exports to wire the UI up.
export declare const DefaultProfileId = "default";
export declare const CurrentProfileVersion = 2;
export interface Profile {
    name: string;
    id: string;
}
export interface ProfileConfig {
    version: number;
    currentProfileId: string;
    profiles: Profile[];
}
export declare const defaultProfile: () => Profile;
export declare const defaultProfileConfig: () => ProfileConfig;
export type ProfileSwitchClickHandler = (profileIndex: number) => void;
