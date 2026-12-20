/**
 * Mechanics of `no-unsafe-assertion`: detection of silencing keywords (unknown and any) inside
 *  the target type subtree and of `as const` (exempt by design). The constants live in
 *  `unsafe-assertion-constants.ts` and the TS assertion shapes in
 *  `unsafe-assertion-types.ts`.
 * @file unsafe-assertion.ts
 */

import { isNull, isRecord } from '../predicates.js'

import { SILENT_KEYWORDS } from './unsafe-assertion-constants.js'
import type {
  TsAssertionNode,
  TypeRefAnnotation,
} from './unsafe-assertion-types.js'

export const typeContainsSilent = (value: unknown): boolean => {
  if (isNull(value) || !isRecord(value)) return false
  if (Array.isArray(value)) return value.some(typeContainsSilent)
  const node = value
  const hasSilentType = typeof node.type === 'string' && SILENT_KEYWORDS.has(node.type)
  if (hasSilentType) {
    return true
  }

  return Object.entries(node).some(
    ([key, child]) => (
      key !== 'parent'
      && !isNull(child)
      && isRecord(child)
      && typeContainsSilent(child)
    ),
  )
}

/**
 * Checks whether the assertion is `as const`, which freezes literal
 *  types and never replaces the expression.
 * @param node AST node inspected for a frozen literal assertion.
 * @returns True when the assertion narrows the expression to `as const`.
 */
export const isConstAssertion = (node: TsAssertionNode): boolean => {
  const annotation = node.typeAnnotation as TypeRefAnnotation | undefined

  return (
    annotation?.type === 'TSTypeReference'
    && annotation.typeName?.type === 'Identifier'
    && annotation.typeName.name === 'const'
  )
}

export type { TsAssertionNode } from './unsafe-assertion-types.js'
