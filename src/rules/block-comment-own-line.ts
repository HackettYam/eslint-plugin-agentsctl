/**
 * Block comment on its own line: a block comment never shares a line with code — neither
 *  before nor after (a doc comment glued to an `import` is BAD; the comment goes above, on its
 *  own line). Line comments (`//`) are not this rule's business: their position is governed by
 *  `@stylistic/line-comment-position` (above). Block comments whose remaining line holds only
 *  braces or whitespace are exempt (JSX containers and inline empty objects). The mechanics
 *  (shapes, sides, fix) live in `utils/comments/block-comment.ts`.
 * @file block-comment-own-line.ts
 */

import type { Rule } from 'eslint'

import { checkProgram } from '../utils/comments/block-comment.js'

export const blockCommentOwnLine: Rule.RuleModule = {
  create(context) {
    return {
      Program: () => checkProgram(context),
    }
  },
  meta: {
    docs: {
      description: 'Block comments sit on their own line (no code shares it).',
    },
    fixable: 'whitespace',
    messages: {
      sharedLine: 'Block comment owns its line: it never shares a line with code.',
    },
    schema: [],
    type: 'layout',
  },
}
