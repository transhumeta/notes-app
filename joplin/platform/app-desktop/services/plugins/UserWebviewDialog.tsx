// Written for notes-app. Plugin dialogs: none in the browser version.
import type { Props as UserWebviewProps } from './UserWebview';

interface Props extends UserWebviewProps {
	buttons?: unknown[];
}

export default function UserWebviewDialog(_props: Props): null {
	return null;
}
