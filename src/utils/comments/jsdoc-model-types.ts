/**
 * Type shapes of the shared `jsdoc-model` family: the structural view of an ESLint comment
 *  node and the parsed entry one comment produces for every ported rule of the migrated
 *  `eslint-plugin-jsdoc` surface (access, names and types families). The comment bridge
 *  names the one loose cast at the family boundary, and the parse and the per-file cache
 *  live in `jsdoc-model-cache.ts`.
 * @file jsdoc-model-types.ts
 */

import type { JsdocBlockWithInline } from '@es-joy/jsdoccomment'
import type { Spec } from 'comment-parser'

/** Structural shape of an ESLint comment node the ported checks read (position plus body). */
export type JsdocCommentNode = {
  /** End position of the comment in the source. */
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

  /** Comment kind: the ported rules only see `Block` comments. */
  type: 'Block',

  /** Comment body between the markers, without the opener and closer. */
  value: string,
}

/** One parsed JSDoc block with the comment node that anchors its findings. */
export type JsdocEntry = {
  /** Parsed block the `eslint-plugin-jsdoc` comment tokenizer produced. */
  block: JsdocBlockWithInline,

  /** Comment node that anchors the findings of the checks. */
  comment: JsdocCommentNode,

  /** Full source text of the lint pass (the removal-range calculations read it). */
  text: string,
}

/** Finding bundle of the tag-line report: the anchor pieces plus the declared message. */
export type TagLineReport = {
  /** Comment node that anchors the finding. */
  comment: JsdocCommentNode,

  /** Message id declared in the rule metadata. */
  messageId: string,

  /** Tag whose source line offsets the anchor. */
  tag: Spec,
}

/**
 * Casts the ESLint comment node to the structural shape the ported checks read.
 * @param comment Comment node the collector received from the source scan.
 * @returns Structural comment view with the position and body the checks need.
 */
export const asJsdocComment = (comment: unknown): JsdocCommentNode => {
  return comment as JsdocCommentNode
}
