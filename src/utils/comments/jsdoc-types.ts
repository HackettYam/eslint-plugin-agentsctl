/**
 * Shared JSDoc parsed shapes: the parser and prose checks consume the same tag shape and
 *  finding record. The budget contract lives in `jsdoc-budget-types.ts` and the tag-parse
 *  helpers in `jsdoc-parser-types.ts`.
 * @file jsdoc-types.ts
 */

/** A parsed tag line with its subject and accumulated description. */
type JsdocTag = {
  /** Concatenated prose that follows the tag and its continuations. */
  description: string,

  /** Zero-based line index inside the comment block. */
  line: number,

  /** Tag name without the leading `@`. */
  name: string,

  /** Param/property name, or an empty string for value tags. */
  subject: string,
}

/** Parsed shape consumed by the quality checks. */
type ParsedJsdoc = {
  /** Prose before the first tag, including continuation lines. */
  summary: string,

  /** Tags in source order. */
  tags: JsdocTag[],
}

/** One quality finding tied to a line of the block. */
type JsdocIssue = {
  /** Zero-based line index inside the comment block. */
  line: number,

  /** Rule message id that describes the finding. */
  messageId: string,

  /** Tag or param name used in the report data. */
  subject: string,

  /** Offending description text. */
  text: string,
}

export type {
  JsdocIssue,
  JsdocTag,
  ParsedJsdoc,
}
