// Written for notes-app. Joplin draws plugin panels and dialogs in this
// component. Plugins don't run in the browser version, so it draws nothing.
import * as React from 'react';
import { forwardRef, useImperativeHandle } from 'react';
import type { Props, UserWebviewRef } from '../../../../stubs/app-desktop/services/plugins/UserWebview';

export type { Props, UserWebviewRef };

const UserWebview = (_props: Props, ref: React.ForwardedRef<UserWebviewRef>) => {
	useImperativeHandle(ref, () => ({ formData: (): unknown => null, focus: () => {} }), []);
	return null as React.ReactElement | null;
};

export default forwardRef(UserWebview);
