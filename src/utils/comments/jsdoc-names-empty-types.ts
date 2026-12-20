/**
 * Types of the empty-tags check of `agentsctl/jsdoc-names` (the `eslint-plugin-jsdoc`
 *  `empty-tags` port): the report input bundle of one content-bearing empty-expected tag.
 * @file jsdoc-names-empty-types.ts
 */

import type { Rule } from 'eslint'

import type { JsdocEntry } from './jsdoc-model-types.js'

/** Report input bundle of one content-bearing empty-expected tag. */
export type EmptyReportInput = {
  /** Rule context that reports the findings. */
  context: Rule.RuleContext,

  /** Parsed entry the finding anchors at. */
  entry: JsdocEntry,

  /** Index of the tag inside the empty-expected list. */
  key: number,

  /** Empty-expected tags of the block. */
  list: JsdocEntry['block']['tags'],

  /** Tag currently validated. */
  tag: JsdocEntry['block']['tags'][number],
}
