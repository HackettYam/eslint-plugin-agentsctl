/**
 * Tokenizer constants of the `agentsctl/jsdoc-form` checks: the literal shapes the interior
 *  checks read, taken verbatim from the `eslint-plugin-jsdoc` rules the rule replaces so the
 *  semantics stay identical (asterisk runs of middle and closing lines, whitespace-only lines
 *  and the trailing newline run the tag-lines check measures).
 * @file jsdoc-form-constants.ts
 */

/** A middle description starting with spaces, tabs or a single (non-doubled) asterisk. */
export const MIDDLE_ASTERISKS = /^([\t ]|\*(?!\*))+/

/** Trailing asterisk run of a single-line block (needs two asterisks at the end). */
export const END_ASTERISKS_SINGLE_LINE = /\*([* \t]*)\*$/

/** Trailing asterisk run of a multiline block closer. */
export const END_ASTERISKS_MULTILINE = /([* \t]*)\*$/

/** Lines whose content is only blanks or tabs (blank description and indent test). */
export const WHITESPACE_LINE = /^\s*$/

/** Trailing blank-line run of a joined block description (the tag-lines start measure). */
export const TRAILING_BLANK_RUN = /\n+$/
