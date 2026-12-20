/**
 * Annotation checks of the `no-inline-types` rule: params, declared variables, class fields
 *  and returns run the type-subtree walk (`traversal.ts` hasInlineType) and report `inline`
 *  when an object shape is declared directly in the annotation.
 * @file inline-types-checks.ts
 */

import type { Rule } from 'eslint'

import { asLooseNode } from '../components/node.js'
import { isUndefined } from '../predicates.js'

import type {
  ParametrizedNode,
  ReturnTypedNode,
  TypeAnnotated,
} from './inline-types.js'
import { hasInlineType } from './traversal.js'

/**
 * Reports one `inline` finding on the node that carried the inline annotation.
 * @param context Rule context that reports the finding.
 * @param node Holder or signature node carrying the inline type.
 */
const reportInline = (context: Rule.RuleContext, node: Rule.Node): void => {
  context.report({ messageId: 'inline', node })
}

/**
 * Checks one annotation holder: an inline type inside the `TSTypeAnnotation` reports on the
 *  given node.
 * @param context Rule context that reports the finding.
 * @param holder Holder node carrying the optional annotation.
 * @param node Node the finding anchors on.
 */
export const checkInlineAnnotation = (
  context: Rule.RuleContext,
  holder: unknown,
  node: Rule.Node,
): void => {
  const annotated = holder as TypeAnnotated | undefined | null
  const type = annotated?.typeAnnotation?.typeAnnotation
  const hasType = !isUndefined(type)
  if (hasType && hasInlineType(type)) {
    reportInline(context, node)
  }
}

/**
 * Checks one declarator: the binding id holds the annotation, and the finding anchors on the
 *  declarator itself.
 * @param context Rule context that reports the finding.
 * @param node Variable-declarator node whose id carries the annotation.
 */
export const checkInlineDeclarator = (context: Rule.RuleContext, node: Rule.Node): void => {
  const declarator = asLooseNode(node)
  checkInlineAnnotation(
    context,
    declarator.id,
    node,
  )
}

/**
 * Checks one function signature: an inline type in a param or in the return annotation
 *  reports on the signature node.
 * @param context Rule context that reports the finding.
 * @param node Function-like or TS signature node carrying the params and return type.
 */
export const checkInlineSignature = (context: Rule.RuleContext, node: Rule.Node): void => {
  const signature = node as ParametrizedNode & ReturnTypedNode
  for (const param of signature.params) {
    checkInlineAnnotation(
      context,
      param,
      param as Rule.Node,
    )
  }
  const type = signature.returnType?.typeAnnotation
  const hasType = !isUndefined(type)
  if (hasType && hasInlineType(type)) {
    reportInline(context, node)
  }
}
