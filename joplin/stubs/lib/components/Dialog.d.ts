// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/components/Dialog.
// There is no implementation: provide your own module with these exports to wire the UI up.
import type { FC, CSSProperties, ReactNode } from 'react';
type OnCancelListener = () => void;
type OnShowListener = () => void;
type OnBeforeShowListener = (dialog: HTMLDialogElement) => void;
interface Props {
    className?: string;
    contentClassName?: string;
    onCancel?: OnCancelListener;
    onShow?: OnShowListener;
    onBeforeShow?: OnBeforeShowListener;
    contentStyle?: CSSProperties;
    open?: boolean;
    preventAutoCloseOnCancel?: boolean;
    contentFillsScreen?: boolean;
    children: ReactNode;
}
declare const Dialog: FC<Props>;
export default Dialog;
