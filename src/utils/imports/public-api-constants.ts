/**
 * Constants of the `public-api-only` rule: the barrel file names that close a zone member
 *  import (`features/auth/index.js`).
 * @file public-api-constants.ts
 */

/** Index of the first segment below the zone member name (`features/<member>/<below>`). */
export const MEMBER_OFFSET = 2

/**
 * Deepest remainder below a zone member that still counts as a barrel: `<member>/index.js`
 *  (depth 1) or `<member>/<subfolder>/index.js` (depth 2, a light barrel).
 */
export const LIGHT_BARREL_DEPTH = 2

/** Barrel file names that close a zone member import. */
export const BARREL_FILES: ReadonlySet<string> = new Set([
  'index',
  'index.js',
  'index.ts',
  'index.tsx',
])
