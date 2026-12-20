/**
 * Types of the option regex parsing for the `agentsctl/jsdoc-names` check: the body/flags
 *  shape the vendor `getRegexFromString` parses out of an option regex string.
 * @file jsdoc-names-regex-types.ts
 */

/** Body and flags of a parsed option regex string. */
export type RegexParts = {
  /** Matched flags of the delimiters, empty when absent. */
  flags: string,

  /** Regex body without the `/` delimiters. */
  pattern: string,
}
