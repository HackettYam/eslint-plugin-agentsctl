/**
 * Constants of the markdown wrap family: the leading blank pattern the indent counters match.
 * @file wrap-columns-constants.ts
 */

/**
 * Names the blanks a continuation line gains beyond the parent indent (plain paragraphs wrap
 *  deeper instead of breaking flush).
 */
export const CONTINUATION_INDENT = 2

/** Leading blank run the indent counter matches from any position. */
export const LEADING_BLANKS_PATTERN = /^[\t ]+/u
