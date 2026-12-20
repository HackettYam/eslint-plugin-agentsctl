/**
 * Destructuring outside the signature (`no-param-destructuring`): a declared function receives
 *  the whole param and destructures in its body (`function X(props: XProps) { const { a } =
 *  props }`), never in the signature (`function X({ a }: XProps)`). It applies to
 *  FunctionDeclaration and FunctionExpression (methods included), while arrows stay outside the
 *  contract. Fixable: it moves the pattern to the start of the body and names the param after
 *  its type (`props` for `<X>Props`, `args` for arrays). The mechanics live in
 *  `utils/params/**`.
 * @file no-param-destructuring.ts
 */

import type { Rule } from 'eslint'

import { checkSignature } from '../utils/params/check.js'

export const noParamDestructuring: Rule.RuleModule = {
  create(context) {
    return {
      FunctionDeclaration: (node) => checkSignature(context, node),
      FunctionExpression: (node) => checkSignature(context, node),
    }
  },
  meta: {
    docs: {
      description: 'Declared functions destructure parameters inside the body, never in the signature.',
    },
    fixable: 'code',
    messages: {
      destructured: 'Destructuring in the parameters of a declared function: receive the whole param and destructure in the body (`function X(props) { const { ... } = props }`).',
    },
    schema: [],
    type: 'suggestion',
  },
}
