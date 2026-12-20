/**
 * Type shapes of the `agentsctl/jsdoc-form` family: the structural view of an ESLint comment
 *  node, the check bundle one parsed comment feeds to every structural check, the joined
 *  description shape the tag-lines check measures and the finding bundle the line probes
 *  receive. The parse helpers live in `jsdoc-form-parse.ts`.
 * @file jsdoc-form-types.ts
 */

import type { Block } from 'comment-parser'
import type { Rule } from 'eslint'

/** Parsed comment block the `comment-parser` tokenizer produced. */
export type ParsedBlock = Block

/** Structural shape of an ESLint comment node the checks read (position plus text). */
export type FormComment = {
  /** End position of the comment in the source (needed by the report node contract). */
  loc: {
    end: {
      column: number,
      line: number,
    },
    start: {
      column: number,
      line: number,
    },
  },

  /** Start and end offsets of the comment in the source text. */
  range: [number, number],

  /** Comment kind: the form checks only see `Block` comments. */
  type: 'Block',

  /** Comment body between the markers, without the opener and closer. */
  value: string,
}

/** Joined description of a block: the description lines before the first tag or closer. */
export type BlockDescription = {
  /** Description lines joined with newlines, preserving blank runs between them. */
  description: string,

  /** Index of the last description line inside `block.source`. */
  lastDescriptionLine: number,
}

/** Common input of every form check: the parsed tokens plus the raw comment position. */
export type FormCheckParams = {
  /** Parsed comment block whose lines the check inspects. */
  block: ParsedBlock,

  /** Comment node that anchors the finding in source. */
  comment: FormComment,

  /** Rule context that reports findings and reads source text. */
  context: Rule.RuleContext,

  /** Whitespace prefix of the comment opener line. */
  indent: string,

  /** Raw comment text from opener through closing marker. */
  raw: string,
}

/** Report bundle the line probes receive to anchor the finding and feed the fixer. */
export type FormFindingBundle = {
  /** Parsed comment block the fixer rebuilds through the token round trip. */
  block: ParsedBlock,

  /** Comment node that anchors the finding in source. */
  comment: FormCheckParams['comment'],

  /** Rule context that reports findings and reads source text. */
  context: Rule.RuleContext,
}
