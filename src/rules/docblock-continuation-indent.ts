/**
 * Docblock wrap contract (`docblock-continuation-indent`): each block comment paragraph
 *  carries one extra blank beyond its parent line, so a wrapped sentence reads as a wrap and no
 *  line break splits the block mid-line. A run opens at its first content line — prose or a
 *  `@tag` — continues through consecutive lines and closes at a blank line. The mechanics live
 *  in the `utils/comments` docblock family (the `*`-aware content column, the run partition and
 *  the comment walker); the rule only composes the `Program` visitor over `getAllComments`:
 *  line comments and tooling directives (`eslint`, `v8`, environment tags) never count as prose
 *  paragraphs.
 * @file docblock-continuation-indent.ts
 */

import type { Rule } from 'eslint'

import { checkSourceComments } from '../utils/comments/docblock-wrap.js'

export const docblockContinuationIndent: Rule.RuleModule = {
  create(context) {
    return {
      Program: () => checkSourceComments(context),
    }
  },
  meta: {
    docs: {
      description: 'Docblock paragraphs indent every continuation line one blank beyond the parent line.',
    },
    messages: {
      shallowWrap: 'Line {{line}} is not wrapped inside the comment: the continuation carries {{indent}} spaces and needs at least {{expected}}; indent the wrap under the parent line.',
    },
    schema: [],
    type: 'layout',
  },
}
