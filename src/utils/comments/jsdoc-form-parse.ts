/**
 * Comment tokenization for `agentsctl/jsdoc-form`: a single `comment-parser` parse produces
 *  the per-line tokens the seven structural checks read, `stringify` rebuilds the comment
 *  text from the same tokens (the identity round trip that makes every fixer a plain token
 *  mutation), and the comment node bridge names the one loose cast at the family boundary.
 * @file jsdoc-form-parse.ts
 */

import { parse, stringify } from 'comment-parser'

import type { FormComment, ParsedBlock } from './jsdoc-form-types.js'

/**
 * Parses a block comment body into tokens; `undefined` when the parse yields no block.
 * @param raw Raw comment text from opener through closing marker.
 * @returns Parsed comment block, or `undefined` when the tokenizer yields nothing.
 */
export const parseJsdocForm = (raw: string): ParsedBlock | undefined => {
  const [block] = parse(raw)

  return block
}

/**
 * Rebuilds the comment text from the (possibly mutated) parsed tokens.
 * @param block Parsed comment block whose tokens the fixer mutated.
 * @returns Rebuilt comment text with the same markers and line structure.
 */
export const stringifyJsdocForm = (block: ParsedBlock): string => {
  return stringify(block)
}

/**
 * Casts the ESLint comment node to the structural shape the checks read.
 * @param comment Comment node the rule visitor received from the source scan.
 * @returns Structural comment view with the position and range the checks need.
 */
export const asFormComment = (comment: unknown): FormComment => {
  return comment as FormComment
}
