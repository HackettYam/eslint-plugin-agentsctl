/**
 * Option regex parsing of the `agentsctl/jsdoc-names` check, ported from the
 *  `eslint-plugin-jsdoc` utils (`getRegexFromString`): the optional `/` delimiters and
 *  flags of the option regex strings, with the `v` flag as the default.
 * @file jsdoc-names-regex.ts
 */

import {
  isGreaterThan,
  isNull,
  isUndefined,
} from '../predicates.js'

import {
  MATCH_FLAGS_GROUP,
  MATCH_PATTERN_GROUP,
} from './jsdoc-names-param-constants.js'
import type { RegexParts } from './jsdoc-names-regex-types.js'

/**
 * Splits the vendor option regex string into its body and flags (the optional `/`
 *  delimiters and flags of the vendor `getRegexFromString`).
 * @param regexString Regex string with optional `/` delimiters and flags.
 * @returns The body and the matched flags, with the raw string when the delimiters are
 *  absent.
 */
const parseRegexDelimiters = (regexString: string): RegexParts => {
  const match = (/^\/(.*)\/([gimyvus]*)$/su).exec(regexString)
  const matchedPattern = match?.at(MATCH_PATTERN_GROUP)
  const matchedFlags = match?.at(MATCH_FLAGS_GROUP)
  const isDelimited = !isNull(match) && !isUndefined(matchedPattern)
  if (!isDelimited) {
    return { flags: '', pattern: regexString }
  }

  return {
    flags: matchedFlags ?? '',
    pattern: matchedPattern,
  }
}

/**
 * Parses an option regex string into a RegExp (the vendor `getRegexFromString`): the
 *  delimiters and flags are optional and the `v` flag is the default.
 * @param regexString Regex string with optional `/` delimiters and flags.
 * @returns Compiled regular expression of the option pattern.
 */
export const getRegexFromString = (regexString: string): RegExp => {
  const { flags: matchedFlags, pattern } = parseRegexDelimiters(regexString)
  const isFlagged = isGreaterThan(matchedFlags.length, 0)
  const flags = isFlagged ? matchedFlags : 'v'

  return new RegExp(pattern, [...new Set(flags)].join(''))
}
