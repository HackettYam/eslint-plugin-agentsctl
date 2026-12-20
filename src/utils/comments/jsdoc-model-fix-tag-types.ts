/**
 * Types of the tag removal fixer of the ported `eslint-plugin-jsdoc` rules: the input
 *  bundle of the vendor `removeTag` source-line drop (the max-params bundle the house
 *  contract requires).
 * @file jsdoc-model-fix-tag-types.ts
 */

import type { JsdocBlockWithInline, JsdocTagWithInline } from '@es-joy/jsdoccomment'

/** Input bundle of the vendor `removeTag` source-line drop over one block. */
export type DropTagInput = {
  /** Block clone the mutation operates over. */
  block: JsdocBlockWithInline,

  /** Whether the removal drops the whole comment when it becomes contentless. */
  removeEmptyBlock: boolean,

  /** Block index of the tag first source line. */
  sourceIndex: number,

  /** Tag whose source lines the removal drops from the block. */
  tag: JsdocTagWithInline,

  /** Index of the tag first source line inside `tag.source`. */
  tagIdx: number,
}
