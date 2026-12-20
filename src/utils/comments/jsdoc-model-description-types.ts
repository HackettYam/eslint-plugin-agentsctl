/**
 * Description types of the shared `jsdoc-model` family: the block description read shape
 *  and the setter signatures of the description rewrites (the vendor `SetBlockDescription`
 *  contract ported to the block mutation).
 * @file jsdoc-model-description-types.ts
 */

import type { Tokens } from 'comment-parser'

/** Resolved description state of a block (the vendor `getDescription` return shape). */
export type BlockDescription = {
  /** Description lines joined on newlines. */
  description: string,

  /** Description lines before the first tag or end token. */
  descriptions: string[],

  /** Zero-based block line index of the last description line. */
  lastDescriptionLine: number,
}

/** Delimiter info of the description run the setter receives (the vendor `info`). */
export type BlockDescriptionInfo = {
  /** Delimiter token of the first description line. */
  delimiter: string,

  /** Post-delimiter token of the first description line. */
  postDelimiter: string,

  /** Start token of the first description line. */
  start: string,
}

/** Rebuilt description line set input of the block-description setter. */
export type BlockDescriptionSetterInput = {
  /** Description lines before the first tag or end token. */
  descLines: string[],

  /** Delimiter info of the first description line. */
  info: BlockDescriptionInfo,

  /** Post-delimiter tokens of the description lines. */
  postDelims: string[],

  /** Token seeder of the rebuilt lines. */
  seedTokens: (tokens: Partial<Tokens>) => Tokens,
}

/**
 * Setter of the block description rewrite: receives the rebuilt input bundle and returns
 *  the rebuilt source lines.
 */
export type BlockDescriptionSetter = (input: BlockDescriptionSetterInput) => Array<{
  /** Line number written by the setter (the vendor writes `0` for unnumbered lines). */
  number: number,

  /** Raw source text of the line (empty for rebuilt lines). */
  source: string,

  /** Tokens of the rebuilt line. */
  tokens: Tokens,
}>

/** Resolved bounds of the block description run (the splice arguments and opener info). */
export type DescriptionRunBounds = {
  /** End index of the description run (the first tag or end line). */
  endIdx: number | undefined,

  /** Delimiter info of the first description line, `undefined` with no description run. */
  info: BlockDescriptionInfo | undefined,

  /** Tokens of the description run lines. */
  runLines: Tokens[],

  /** Start index of the description run. */
  startIdx: number | undefined,
}
