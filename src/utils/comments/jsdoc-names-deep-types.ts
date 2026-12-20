/**
 * Types of the deep tag collection for the `agentsctl/jsdoc-names` check: the name/type
 *  entry shape of a tag with its block index, which the nested (dotted) name validations
 *  walk (the vendor `getJsdocTagsDeep` entries).
 * @file jsdoc-names-deep-types.ts
 */

import type { Rule } from 'eslint'

import type { JsdocEntry } from './jsdoc-model-types.js'

/** One deep tag entry: the block index plus the tag name and type as written. */
export type DeepTagEntry = {
  /** Zero-based index of the tag inside `block.tags`. */
  idx: number,

  /** Tag name as written in the comment. */
  name: string,

  /** Tag type expression as written in the comment. */
  type: string,
}

/** Walk input bundle of one family's deep path validation. */
export type DeepPathWalkInput = {
  /** Rule context that reports the findings. */
  context: Rule.RuleContext,

  /** Deep entries of the tag family, in block order. */
  deepTags: DeepTagEntry[],

  /** Parsed entry the findings anchor at. */
  entry: JsdocEntry,

  /** Message id of the path-before-real finding. */
  messageIdBeforeReal: string,

  /** Message id of the root-mismatch finding. */
  messageIdRootMismatch: string,

  /** Tag name the messages name (the family's canonical tag). */
  tagName: string,
}
