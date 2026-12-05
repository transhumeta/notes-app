// Runs Joplin's own tests for the copied editor and fork-uslug packages,
// written for notes-app. Joplin modules resolve to the working shims in
// shims/, so these tests also check that the shims behave like Joplin's.
module.exports = {
	testEnvironment: 'jsdom',
	roots: ['<rootDir>/packages/editor', '<rootDir>/packages/fork-uslug', '<rootDir>/src/sync'],
	testMatch: ['**/*.test.ts'],
	moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
	transform: {
		'\\.(ts|tsx)$': ['ts-jest', { tsconfig: 'editor-demo/tsconfig.json', isolatedModules: true, diagnostics: false }],
	},
	moduleNameMapper: {
		'^@joplin/editor/(.*)$': '<rootDir>/packages/editor/$1',
		'^@joplin/fork-uslug/(.*)$': '<rootDir>/packages/fork-uslug/$1',
		'^@joplin/lib/(.*)$': '<rootDir>/shims/lib/$1',
		'^@joplin/utils/(.*)$': '<rootDir>/shims/utils/$1',
	},
	setupFilesAfterEnv: ['<rootDir>/jest.setup.editor.js'],
	testPathIgnorePatterns: ['/node_modules/'],
	// Run test files in separate worker processes. One upstream test
	// (ProseMirror/plugins/detailsPlugin.test.ts) passes but leaves a timer
	// running that throws after its page is torn down; in a single process
	// that crash would stop the whole run.
	maxWorkers: 2,
};
