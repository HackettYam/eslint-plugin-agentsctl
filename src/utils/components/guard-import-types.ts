/**
 * Define the import-source map type that lets the hook guard resolve a controller's module
 *  origin.
 * @file guard-import-types.ts
 */

/** Map each locally imported binding name to the module source it was imported from. */
export type ImportSources = ReadonlyMap<string, string>
