/**
 * Merging consecutive destructurings with the SAME source object: `const { cols } = options`
 *  plus `const { rows } = options` (consecutive) is BAD, since a single `const { cols, rows } =
 *  options` reads better. Only ObjectPattern with an Identifier init is considered; patterns
 *  holding a RestElement, type annotations or duplicated props break the run (no fix). The run
 *  and plan mechanics live in `utils/declarations/merge-run.ts`.
 * @file merge-destructuring.ts
 */

import type { Rule } from 'eslint'

import { checkRun } from '../utils/declarations/merge-run.js'

export const mergeDestructuring: Rule.RuleModule = {
  create(context) {
    return {
      VariableDeclaration: (node) => checkRun(context, node),
    }
  },
  meta: {
    docs: {
      description: 'Consecutive destructurings of the same source merge into one declaration.',
    },
    fixable: 'whitespace',
    messages: {
      splitDestructuring: 'Consecutive destructurings of the same object: merge them into one declaration.',
    },
    schema: [],
    type: 'layout',
  },
}
