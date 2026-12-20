/**
 * Markdown paragraph wrap contract (`md-wrap-continuation`): each wrapped paragraph indents
 *  every continuation line under its parent line — list items align with the list content
 *  column and plain paragraphs wrap two blanks deeper — so a wrap stays a deliberate one
 *  instead of a broken flush line. The mechanics live in the `utils/md` family:
 *  `wrap-columns.ts` (the content columns), `wrap-span.ts` (the indent formula and the line
 *  scan) and `wrap-check.ts` (the finding composer). The rule only composes the visitor: the
 *  `@eslint/markdown` language reports mdast and each paragraph node walks through the family
 *  API.
 * @file md-wrap-continuation.ts
 */

import type { Rule } from 'eslint'

import { reportParagraphWrap } from '../utils/md/paragraph-wrap.js'

export const mdWrapContinuation: Rule.RuleModule = {
  create(context) {
    return {
      paragraph: (node: Rule.Node) => reportParagraphWrap(context, node),
    }
  },
  meta: {
    docs: {
      description: 'Wrapped paragraphs indent every continuation line under the parent line (list content column or two blanks deeper).',
    },
    messages: {
      brokenWrap: 'Broken wrapped paragraph (line {{line}}): the continuation starts at column {{indent}} and needs at least {{expected}}; indent every wrap line under its parent line.',
    },
    schema: [],
    type: 'layout',
  },
}
