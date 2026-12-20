/**
 * Lists the forbidden local binding names shared by `prefer-param-destructuring`: language
 *  keywords plus sensitive globals that the destructuring must not shadow.
 * @file repeated-name-constants.ts
 */

import { RESERVED } from './param-name-constants.js'

/**
 * Collects the reserved names rejected for the fix local name: keywords plus
 *  `Infinity`, `NaN`, `arguments`, `eval` and `undefined`.
 */
export const ACCESS_RESERVED = new Set([
  ...RESERVED,
  'Infinity',
  'NaN',
  'arguments',
  'eval',
  'undefined',
])
