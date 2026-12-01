// Modified for notes-app on 2026-11-30 from Joplin d3e0bc8ffd06: no longer creates the AI embeddings tables.
import { SqlQuery } from '../types';

// This migration created the AI embeddings tables, which notes-app does not use. It is kept
// as a no-op so the database version numbers stay the same as Joplin's.
export default (): (SqlQuery|string)[] => {
	return [];
};
