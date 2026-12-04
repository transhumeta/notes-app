// Written for notes-app. Injected into every module of the browser build:
// Node.js globals that Joplin's code and its libraries expect.
import processPolyfill from 'process';
import { Buffer as BufferPolyfill } from 'buffer';

const g = globalThis as unknown as { process?: unknown; Buffer?: unknown };
if (!g.process) g.process = processPolyfill;
if (!g.Buffer) g.Buffer = BufferPolyfill;

export const process = g.process as typeof processPolyfill;
export const Buffer = g.Buffer as typeof BufferPolyfill;
