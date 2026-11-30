// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/components/shared/config/useNoteLockMode.
// There is no implementation: provide your own module with these exports to wire the UI up.
export declare const noteLockPasswordErrorMessage: (error: unknown, preserveMessage?: boolean) => string;
export declare enum ActionMode {
    Collapsed = "collapsed",
    Create = "create",
    Change = "change",
    Reset = "reset"
}
declare const useNoteLockMode: (hasKey: boolean) => {
    mode: any;
    onModeChange: any;
    currentPassword: any;
    setCurrentPassword: any;
    password: any;
    setPassword: any;
    passwordRepeat: any;
    setPasswordRepeat: any;
    error: any;
    setError: any;
    saving: any;
    setSaving: any;
    passwordMismatch: boolean;
    canSave: boolean;
    forgotPasswordDescription: string;
    resetPasswordTitle: string;
    passwordReminder: string;
    title: string;
};
export default useNoteLockMode;
