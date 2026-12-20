/**
 * Defines the generic type names and reserved words that shape the generated param name.
 * @file param-name-constants.ts
 */

/**
 * Names the minimum length a derived candidate must reach before it is usable (shorter names
 *  fall back to `props`).
 */
export const MIN_NAME_LENGTH = 3

/**
 * Names the first numeric suffix tried when the preferred local name is already taken.
 */
export const FIRST_SUFFIX = 2

/**
 * Lists utility type names that do not describe a param, so the generated name falls back to
 *  `props`.
 */
export const GENERIC_TYPES = new Set([
  'Array',
  'Awaited',
  'Exclude',
  'Extract',
  'InstanceType',
  'NonNullable',
  'Omit',
  'Parameters',
  'Partial',
  'Pick',
  'Readonly',
  'Record',
  'Required',
  'ReturnType',
])

/** Lists reserved words that a lowered type name could produce, so the generator avoids them. */
export const RESERVED = new Set([
  'await',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'debugger',
  'default',
  'delete',
  'do',
  'else',
  'enum',
  'export',
  'extends',
  'false',
  'finally',
  'for',
  'function',
  'if',
  'import',
  'in',
  'instanceof',
  'new',
  'null',
  'return',
  'super',
  'switch',
  'this',
  'throw',
  'true',
  'try',
  'typeof',
  'var',
  'void',
  'while',
  'with',
  'yield',
])
