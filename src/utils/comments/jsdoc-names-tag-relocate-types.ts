/**
 * Types of the property relocation fixer of the tag-name check of `agentsctl/jsdoc-names`
 *  (the `eslint-plugin-jsdoc` `check-tag-names` port): the description moves and the
 *  relocation outcome.
 * @file jsdoc-names-tag-relocate-types.ts
 */

import type { JsdocTagWithInline } from '@es-joy/jsdoccomment'
import type { Rule, SourceCode } from 'eslint'

import type { JsdocEntry } from './jsdoc-model-types.js'

/** One description move: the tag text onto its object property node. */
export type PropertyTagMove = {
  /** Description text of the tag, without the leading hyphen. */
  description: string,

  /** Property node the description moves onto. */
  prop: Rule.Node,

  /** Tag whose source lines the comment loses. */
  tag: JsdocTagWithInline,
}

/** Relocation outcome: the moves when every tag can move, the failed state otherwise. */
export type RelocationOutcome = {
  /** Whether every property tag moved onto its object property. */
  canRelocate: boolean,

  /** Description moves in tag order. */
  moves: PropertyTagMove[],
}

/** Line sets of the tag strip: the cleared description lines and the dropped lines. */
export type StripLineSets = {
  /** Block line numbers whose tag tokens clear (described tags). */
  clearTagLine: Set<number>,

  /** Block line numbers the strip drops (undescribed tags). */
  dropLines: Set<number>,
}

/** Input bundle of the relocation fix application (the vendor fixes-array arguments). */
export type RelocationFixInput = {
  /** Parsed entry the fixes operate over. */
  entry: JsdocEntry,

  /** ESLint fixer of the applied fix. */
  fixer: Rule.RuleFixer,

  /** Description moves of the relocation. */
  moves: PropertyTagMove[],

  /** Source code of the lint pass. */
  sourceCode: SourceCode,
}

/** Move scan input bundle (the vendor move scan arguments). */
export type RelocationMoveScanInput = {
  /** Parsed entry the tags move from. */
  entry: JsdocEntry,

  /** Name-to-member map of the attached object. */
  properties: Map<string, Rule.Node>,

  /** Source code of the lint pass. */
  sourceCode: SourceCode,

  /** Property tags of the block. */
  tags: JsdocTagWithInline[],
}
