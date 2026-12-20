/**
 * Checks the inline composition of the route component in the `route-composition-only`
 *  contract: recursive JSX walk (plain tag, pure attributes, pure children: text or binding;
 *  nested JSX recurses) and the component slot body (expression JSX or return(s) in a block: no
 *  declarations, no hooks, no conditionals). The config object lives in
 *  `definition-component.ts`.
 * @file definition-composition.ts
 */

import type { Rule } from 'eslint'

import { isNode, type Node } from '../components/node.js'
import { asArray } from '../predicates.js'

import { pagesLabelOf } from './definition-derive.js'
import { checkJsxAttributes, checkJsxTag } from './definition-elements.js'
import { isJsxRoot, isPlainJsxChild } from './definition-values.js'

/**
 * Reports one child that carries inline logic outside the composition.
 * @param context Rule context used to report nodes that fall outside the
 *  composition.
 * @param child Child node classified as plain JSX or reported.
 */
function checkJsxChild(context: Rule.RuleContext, child: Node): void {
  const isPlainChild = isPlainJsxChild(child)
  if (isPlainChild) return
  context.report({
    data: { pages: pagesLabelOf(context) },
    messageId: 'routeLogic',
    node: child,
  })
}

/**
 * Walks a JSX subtree recursively and reports any child that carries inline
 *  logic.
 * @param context Rule context used to report nodes that fall outside the
 *  composition.
 * @param node JSX element or fragment whose tag, attributes and children are
 *  checked.
 */
function checkJsxComposition(context: Rule.RuleContext, node: Node): void {
  const isRenderElement = node.type === 'JSXElement'
  if (isRenderElement) {
    checkJsxTag(context, node)
    checkJsxAttributes(context, node)
  }
  const children = asArray(node.children)
  for (const child of children) {
    if (!isNode(child)) continue
    if (isJsxRoot(child)) {
      checkJsxComposition(context, child)

      continue
    }
    checkJsxChild(context, child)
  }
}

/**
 * Accepts only a `return <jsx/>` statement inside the route component block.
 * @param context Rule context used to report statements that carry route logic.
 * @param statement Body statement inspected for a JSX return argument.
 */
function checkRouteComponentStatement(context: Rule.RuleContext, statement: Node): void {
  const { argument } = statement
  const isJsxReturn = statement.type === 'ReturnStatement' && isNode(argument) && isJsxRoot(argument)
  if (!isJsxReturn) {
    context.report({
      data: { pages: pagesLabelOf(context) },
      messageId: 'routeLogic',
      node: statement,
    })

    return
  }
  checkJsxComposition(context, argument)
}

/**
 * Validates the route component body: expression JSX or block return(s) of JSX,
 *  without declarations, hooks or conditionals.
 * @param context Rule context that reports statements outside the allowed
 *  composition.
 * @param component Component slot node whose body or arrow expression is
 *  inspected.
 */
export function checkRouteComponentBody(context: Rule.RuleContext, component: Node): void {
  const { body } = component
  if (!isNode(body)) return
  if (isJsxRoot(body)) {
    checkJsxComposition(context, body)

    return
  }
  const statements = asArray(body.body)
  for (const statement of statements) {
    if (!isNode(statement)) continue
    checkRouteComponentStatement(context, statement)
  }
}
