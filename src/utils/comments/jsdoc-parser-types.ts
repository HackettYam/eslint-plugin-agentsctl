/**
 * Type shapes of the JSDoc tag parsing: the split results the tag helpers produce.
 * @file jsdoc-parser-types.ts
 */

/** Param/property subject plus the description that follows it. */
type NamedTagParts = {
  /** Description that follows the param/property name. */
  description: string,

  /** Param/property name without brackets or default value. */
  subject: string,
}

/** Tag name plus the raw text that follows it on the same line. */
type TagNameParts = {
  /** Tag name without the leading `@`. */
  name: string,

  /** Payload left after the tag name. */
  rest: string,
}

export type {
  NamedTagParts,
  TagNameParts,
}
