/**
 * Closing `return` of a block (`blank-line-before-return`): the `return` that ends a block
 *  (last statement of a function body, if, loop, try/catch or switch case) is not glued to the
 *  previous code — a blank line separates them. With no preceding statement (a lone return)
 *  there is no gap to demand, and returns that do not close the block stay out. Fixable. The
 *  mechanics live in `utils/statements/blank-return.ts`.
 * @file blank-line-before-return.ts
 */

import type { Rule } from 'eslint'

import { checkStatements } from '../utils/statements/blank-return.js'

export const blankLineBeforeReturn: Rule.RuleModule = {
  create(context) {
    return {
      BlockStatement: (node) => checkStatements(context, node),
      SwitchCase: (node) => checkStatements(context, node),
    }
  },
  meta: {
    docs: {
      description: 'The return closing a block is separated from the previous code by a blank line.',
    },
    fixable: 'whitespace',
    messages: {
      blankLine: 'The return that closes a block is separated from the previous code by a blank line.',
    },
    schema: [],
    type: 'layout',
  },
}
