/**
 * Node gate for `agentsctl/jsdoc-names`, ported from the `eslint-plugin-jsdoc`
 *  `check-param-names` rule: the allowed node list and the parameter claim that runs the
 *  check once per qualifying node (the vendor context gate plus the attachment machinery).
 * @file jsdoc-names-param-nodes.ts
 */

import type { SourceCode } from 'eslint'

import { isEquals } from '../predicates.js'

import { findAttachedEntry, resolveAttachedComment } from './jsdoc-model-attach.js'
import type { JsdocEntry } from './jsdoc-model-types.js'
import type { JsdocVisitState } from './jsdoc-model-visit-types.js'
import { ALLOWED_PARAM_NODE_TYPES } from './jsdoc-names-param-constants.js'
import type { LooseParamNode } from './jsdoc-names-param-node-types.js'

/**
 * Tells whether the rule visitor node is an allowed node for the parameter-name check;
 *  `TSPropertySignature` only qualifies when it types a function (the vendor gate).
 * @param node Node of the rule visitor, or `null`.
 * @returns True when the parameter check runs over the node.
 */
export const isAllowedParamNode = (node: LooseParamNode | null): boolean => {
  if (!node) {
    return false
  }

  const allowedType = node.type as typeof ALLOWED_PARAM_NODE_TYPES[number]
  const isAllowedType = ALLOWED_PARAM_NODE_TYPES.includes(allowedType)
  if (!isAllowedType) {
    return false
  }

  const isPropertySignature = isEquals(node.type, 'TSPropertySignature')
  if (!isPropertySignature) {
    return true
  }

  const annotationType = node.typeAnnotation?.typeAnnotation?.type

  return isEquals(annotationType, 'TSFunctionType')
}

/**
 * Claims the parameter-name check of one rule visitor node (the vendor flat-visitor
 *  wiring plus the claim machinery): the gate runs first — a wrapper claim like an
 *  `ExportNamedDeclaration` visited before its declaration never consumes the comment —
 *  and the claim tracks the comment on its own set, so the declaration node that resolves
 *  the same comment later still runs the check.
 * @param sourceCode Source code of the lint pass.
 * @param node Node of the rule visitor.
 * @param state Visit state of the rule instance.
 * @returns The attached entry when the node qualifies and the comment was not yet
 *  parameter-claimed, `undefined` otherwise.
 */
export const claimParamEntry = (
  sourceCode: SourceCode,
  node: LooseParamNode,
  state: JsdocVisitState,
): JsdocEntry | undefined => {
  if (!isAllowedParamNode(node)) {
    return undefined
  }

  const comment = resolveAttachedComment(sourceCode, node)
  if (!comment || state.paramTracked.has(comment)) {
    return undefined
  }

  state.paramTracked.add(comment)

  return findAttachedEntry(sourceCode, comment)
}
