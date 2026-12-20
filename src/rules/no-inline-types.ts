/**
 * Inline types are forbidden: the SHAPE of a type (an object) is never defined directly in an
 *  annotation — function args and props, declared variables, class fields and RETURNS name the
 *  type (an interface or type alias in its canonical layer) and consume it. Inline callback
 *  signatures (`(x: T) => U`) are idiomatic annotations and stay allowed. `satisfies` is not an
 *  override and stays allowed. The type-subtree walk lives in `utils/ast/traversal.ts`
 *  (hasInlineType), the holder and signature shapes live in `utils/ast/inline-types.ts` and
 *  the checks in `utils/ast/inline-types-checks.ts`.
 * @file no-inline-types.ts
 */

import type { Rule } from 'eslint'

import {
  checkInlineAnnotation,
  checkInlineDeclarator,
  checkInlineSignature,
} from '../utils/ast/inline-types-checks.js'

export const noInlineTypes: Rule.RuleModule = {
  create(context) {
    return {
      ArrowFunctionExpression: (node) => checkInlineSignature(context, node),
      FunctionDeclaration: (node) => checkInlineSignature(context, node),
      FunctionExpression: (node) => checkInlineSignature(context, node),
      PropertyDefinition: (node) => checkInlineAnnotation(
        context,
        node,
        node,
      ),
      TSDeclareFunction: (node: Rule.Node) => checkInlineSignature(context, node),
      TSEmptyBodyFunctionExpression: (node: Rule.Node) => checkInlineSignature(context, node),
      TSMethodSignature: (node: Rule.Node) => checkInlineSignature(context, node),
      VariableDeclarator: (node) => checkInlineDeclarator(context, node),
    }
  },
  meta: {
    docs: { description: 'Types are declared with a name, not inline in params/variables.' },
    messages: { inline: 'Inline type forbidden in args/props/variables: declare a named interface/type alias and consume it.' },
    schema: [],
    type: 'problem',
  },
}
