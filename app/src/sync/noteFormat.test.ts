// Written for notes-app: tests for the note file format (noteFormat.ts).
import { NoteState, parseNote, serialiseNote } from './noteFormat';

const state = (s: Partial<NoteState>): NoteState => ({ title: '', body: '', notebook: '', tags: [], todo: '', ...s });

describe('noteFormat', () => {
	test('reads notes written by the first app', () => {
		expect(parseNote('# Shopping\nmilk\nbread')).toMatchObject({ title: 'Shopping', body: 'milk\nbread', notebook: '', tags: [], todo: '' });
		expect(parseNote('Shopping\n\nmilk')).toMatchObject({ title: 'Shopping', body: 'milk' });
		expect(parseNote('\n\n## Plans\nX')).toMatchObject({ title: 'Plans', body: 'X' });
		expect(parseNote('Only a title')).toMatchObject({ title: 'Only a title', body: '' });
		expect(parseNote('')).toMatchObject({ title: '', body: '' });
	});

	test('reads the header', () => {
		const note = parseNote('---\nnotebook: "Work/Q4 \\"plans\\""\ntags: [Ideas, "big one"]\ntodo: done\ncolour: red\n---\n# T\n\nB');
		expect(note).toMatchObject({ title: 'T', body: 'B', notebook: 'Work/Q4 "plans"', tags: ['big one', 'ideas'], todo: 'done', extra: ['colour: red'] });
		expect(parseNote('---\nnotebook: Notes\n---\n# T\n').notebook).toBe('');
	});

	test('writes the simplest form when there is nothing for the header', () => {
		expect(serialiseNote(state({ title: 'T', body: 'B' }))).toBe('# T\n\nB');
		expect(serialiseNote(state({ title: 'T' }))).toBe('# T\n');
		expect(serialiseNote(state({ title: 'T', body: 'B', notebook: 'Notes' }))).toBe('# T\n\nB');
	});

	test('writes the header', () => {
		expect(serialiseNote(state({ title: 'T', body: 'B', notebook: 'Projects/Notes app', tags: ['b', 'A'], todo: 'open' })))
			.toBe('---\nnotebook: Projects/Notes app\ntags: ["a","b"]\ntodo: open\n---\n# T\n\nB');
		expect(serialiseNote(state({ title: 'T', notebook: 'Odd: name' }))).toBe('---\nnotebook: "Odd: name"\n---\n# T\n');
	});

	test('keeps unchanged content as it is, and its style when changed', () => {
		const classic = 'Shopping\nmilk';
		expect(serialiseNote(state({ title: 'Shopping', body: 'milk' }), classic)).toBe(classic);
		expect(serialiseNote(state({ title: 'Shopping', body: 'milk\neggs' }), classic)).toBe('Shopping\nmilk\neggs');
		const withExtra = '---\ncolour: red\n---\n# T\n\nB';
		expect(serialiseNote(state({ title: 'T', body: 'B2' }), withExtra)).toBe('---\ncolour: red\n---\n# T\n\nB2');
	});

	test('round trips', () => {
		const cases: NoteState[] = [
			state({ title: 'T', body: 'B' }),
			state({ title: '', body: 'first line\nsecond' }),
			state({ title: 'T', body: '\nstarts with a blank line\n' }),
			state({ title: 'T', body: '---\nnot a header\n---' }),
			state({ title: 'Ünïcode 😀', body: 'x', notebook: 'A/B', tags: ['x y'], todo: 'done' }),
		];
		for (const c of cases) {
			const parsed = parseNote(serialiseNote(c));
			expect({ title: parsed.title, body: parsed.body, notebook: parsed.notebook, tags: parsed.tags, todo: parsed.todo }).toEqual(c);
		}
	});
});
