/**
 * Types of the inline-tag collection of `agentsctl/jsdoc-names` (the vendor `getInlineTags`
 *  port): the inline tag entry shape with its line anchor.
 * @file jsdoc-names-tag-inline-types.ts
 */

/** One inline tag entry with the line anchor the check reports at. */
export type InlineTagEntry = {
  /** Block-relative line the vendor anchors the finding at. */
  line: number,

  /** Inline tag name without the braces. */
  tag: string,
}
