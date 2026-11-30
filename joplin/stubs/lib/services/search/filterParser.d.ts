// STUB (types only). Generated from Joplin d3e0bc8ffd062541113397856bb7efb80112cca2, packages/lib/services/search/filterParser.
// There is no implementation: provide your own module with these exports to wire the UI up.
export interface Term {
    name: string;
    value: string;
    negated: boolean;
    quoted?: boolean;
    wildcard?: boolean;
}
export default function filterParser(searchString: string): Term[];
