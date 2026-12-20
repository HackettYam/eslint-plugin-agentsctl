/**
 * Constants of the unsafe-assertion mechanics: the silencing keywords (lost contract) found
 *  anywhere in the target type subtree.
 * @file unsafe-assertion-constants.ts
 */

/**
 * Silencing keywords (lost contract), anywhere in the target type:
 *  unknown, any, and arrays or deep forms (`any[]`).
 */
export const SILENT_KEYWORDS = new Set(['TSAnyKeyword', 'TSUnknownKeyword'])
