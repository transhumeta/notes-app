// Written for notes-app. The few parts of Node's "os" module Joplin reads.
export const EOL = '\n';
export const tmpdir = () => '/tmp';
export const homedir = () => '/home';
export const platform = () => 'browser';
export const hostname = () => (typeof location !== 'undefined' ? location.hostname : 'browser');
export default { EOL, tmpdir, homedir, platform, hostname };
