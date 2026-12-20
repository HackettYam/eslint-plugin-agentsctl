/**
 * Escapes the regular-expression metacharacters of a value so it embeds verbatim inside a
 *  `RegExp` source. Shared by the rule families that build patterns from dynamic tag or path
 *  names (the `jsdoc-names` fixer and the routes derivation).
 * @file escape-regexp.ts
 */

/**
 * Escapes every metacharacter of the value with a backslash.
 * @param value Raw text to embed into a regular-expression source.
 * @returns Text safe to interpolate into `new RegExp`.
 */
export const escapeRegExp = (value: string): string => value.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`)
