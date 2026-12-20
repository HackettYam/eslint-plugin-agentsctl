/**
 * Types of the typed-redundancy checks of `agentsctl/jsdoc-names` (the
 *  `eslint-plugin-jsdoc` `check-tag-names` port): the redundancy report input bundle.
 * @file jsdoc-names-tag-typed-types.ts
 */

import type { TagCheckEnv, TagEntry } from './jsdoc-names-tag-types.js'

/** Redundancy report input bundle (the vendor `reportWithTagRemovalFixer` arguments). */
export type TypedRedundancyInput = {
  /** Extra token changes of the described-tag branch, `undefined` for the bare report. */
  additionalTokens?: Partial<Record<'postTag' | 'tag', string>> | undefined,

  /** Check environment of the block. */
  env: TagCheckEnv,

  /** Message id of the redundancy finding. */
  findingMessage: string,

  /** Tag the finding anchors at. */
  tag: TagEntry,

  /** Block index of the tag. */
  tagIndex: number,
}
