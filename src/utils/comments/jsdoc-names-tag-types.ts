/**
 * Types of the tag-name check of `agentsctl/jsdoc-names` (the `eslint-plugin-jsdoc`
 *  `check-tag-names` port): the execution environment of the tag loop and the ambient
 *  context walk inputs.
 * @file jsdoc-names-tag-types.ts
 */

import type { JsdocBlockWithInline } from '@es-joy/jsdoccomment'
import type { Rule } from 'eslint'

import type { JsdocEntry } from './jsdoc-model-types.js'

/** Tag entry the tag loop validates (the parsed block tag). */
export type TagEntry = JsdocBlockWithInline['tags'][number]

/** Validation input bundle of one tag (the vendor per-tag loop arguments). */
export type TagValidationInput = {
  /** Check environment of the block. */
  env: TagCheckEnv,

  /** Block-level relocation fixer, `null` when the block hosts none. */
  relocationFixer: Rule.ReportFixer | null,

  /** Tag currently validated. */
  tag: TagEntry,

  /** Block index of the tag. */
  tagIndex: number,
}

/** Execution environment of the tag-name validation over one block. */
export type TagCheckEnv = {
  /** Rule context that reports the findings (carries the linted filename). */
  context: Rule.RuleContext,

  /** Parsed entry the checks run over. */
  entry: JsdocEntry,

  /** Visitor node the comment attached to, `null` for the unclaimed tail. */
  node: LooseVisitorNode | null,
}

/** Loose view of a rule visitor node (the estree fields the typed checks read). */
export type LooseVisitorNode = {
  /** Parent node of the visitor (the class-member and ambient walks read it). */
  parent?: LooseVisitorNode | undefined,

  /** Node type of the visitor. */
  type: string,
}
