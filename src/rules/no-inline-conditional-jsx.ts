/**
 * Every `.tsx` file (not only the product layer) composes its render UNCONDITIONALLY: an
 *  inline ternary or logical expression with JSX (`{open ? <Comp/> : null}`, `{open &&
 *  <Comp/>}`) leaks the render decision (and the raw data behind it) into the parent tree. The
 *  condition lives in a conditioned component of the family, with an internal guard (`if
 *  (!open) return null`) or a ternary return as the body of that component itself, while the
 *  parent receives the value through props and composes it without deciding. Any conditional
 *  whose branch holds JSX is reported unless it is the ternary return of the conditioned
 *  component itself (with no JSX ancestor): inline in the tree (children, attributes, arrays
 *  and fragments), inside list callbacks (`items.map((item) => cond ? … : null)`) and in local
 *  component variables (`const node = cond ? … : null`). Guards pass (`if (!x) return null`),
 *  as do conditionals that render no JSX (copy and params). JSX branch detection lives in
 *  `utils/jsx/conditional.ts`.
 * @file no-inline-conditional-jsx.ts
 */

import type { Rule } from 'eslint'

import { asLooseNode } from '../utils/components/node.js'
import { hasJsxBranch, isOwnRenderDecision } from '../utils/jsx/conditional.js'

export const noInlineConditionalJsx: Rule.RuleModule = {
  create(context) {
    const filename = context.filename.replaceAll('\\', '/')
    if (!filename.endsWith('.tsx')) return {}
    const report = (messageId: 'logical' | 'ternary') => (node: Rule.Node): void => {
      const astNode = asLooseNode(node)
      if (!hasJsxBranch(astNode) || isOwnRenderDecision(astNode)) return
      context.report({ messageId, node })
    }

    return {
      ConditionalExpression: report('ternary'),
      LogicalExpression: report('logical'),
    }
  },
  meta: {
    docs: {
      description: 'TSX composes unconditionally; render decisions live inside family conditioned components.',
    },
    messages: {
      logical: 'Inline conditional render (&&/|| with JSX): extract a conditioned component of the family (inner guard with the value by props) and compose it unconditionally in the parent.',
      ternary: 'Inline conditional render (ternary with JSX): extract a conditioned component of the family (inner guard with the value by props, or a ternary return of the component itself) and compose it unconditionally in the parent.',
    },
    schema: [],
    type: 'problem',
  },
}
