/**
 * Constants of the import-extension contract family: the script extensions a relative
 *  specifier must carry when the house ESM rule applies.
 * @file extensions-constants.ts
 */

/** Names the lowest index a REAL extension dot may occupy (relative prefixes sit below it). */
export const MIN_EXTENSION_INDEX = 2

export const SCRIPT_EXTENSIONS = new Set('cts cjs js jsx mts mjs ts tsx'.split(' '))
