/**
 * Repeated destructuring (`prefer-param-destructuring`): when a declared function reads the
 *  same prop of a parameter 2+ times, it destructures it once at the start of the body and uses
 *  the local name (`function X(planDraft) { const { contents } = planDraft }`). Arrows stay
 *  out, and writes to the prop or to the param binding invalidate the fix (single-read
 *  semantics). The mechanics live in `utils/params/repeated-*`.
 * @file prefer-param-destructuring.ts
 */

import type { Rule } from 'eslint'

import { checkRepeatedAccesses } from '../utils/params/repeated-check.js'
import { createVariableResolver } from '../utils/params/repeated-references.js'

export const preferParamDestructuring: Rule.RuleModule = {
  create(context) {
    const resolver = createVariableResolver(context)

    return {
      FunctionDeclaration: (node) => checkRepeatedAccesses(
        context,
        node,
        resolver,
      ),
      FunctionExpression: (node) => checkRepeatedAccesses(
        context,
        node,
        resolver,
      ),
    }
  },
  meta: {
    docs: {
      description: 'Repeated property reads of a declared function parameter destructure once inside the body.',
    },
    fixable: 'code',
    messages: {
      repeated: 'Repeated reads of {{access}}: destructure the parameter once and use the local name.',
    },
    schema: [],
    type: 'suggestion',
  },
}
