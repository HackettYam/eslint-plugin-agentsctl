/**
 * Return check for a custom hook: no callback or derived collection may travel without
 *  `useCallback` or `useMemo`, and no condition is evaluated inline in the return (it is named
 *  in the body). Already-named conditions are exempt because the name is the contract.
 * @file stability-check.ts
 */

import type { Rule } from 'eslint'

import { isNode, type Node } from '../components/node.js'
import { isString } from '../predicates.js'

import {
  collectDeclarations,
  declarationLabel,
  walkScope,
} from './declarations.js'
import { FALLBACK_LABELS } from './expression-constants.js'
import { propertyLabel, unwrap } from './expressions.js'
import { isHookFunction } from './names.js'
import { classifyValue } from './stability-classify.js'
import { reportValue } from './stability-report.js'
import type { StabilityContext } from './stability-types.js'

/**
 * Resolves the local declaration that an identifier points to, or
 *  null.
 * @param value Expression inspected for an identifier name.
 * @param contextOfValue Stability context holding the declaration map.
 * @returns Declarator or function node the identifier resolves to.
 */
const declarationOf = (
  value: Node,
  contextOfValue: StabilityContext,
): Node | null => {
  const isIdentifier = value.type === 'Identifier'
  if (!isIdentifier) return null
  const { name } = value
  const isName = isString(name)
  if (!isName) return null

  return contextOfValue.declarations.get(name) ?? null
}

/**
 * Checks a returned expression, resolving local identifiers and
 *  reporting on the declaration (the natural fix location) or on the
 *  inline value.
 * @param expression Returned expression unwrapped before
 *  classification.
 * @param label Visible label attached to the reported value.
 * @param contextOfValue Stability context with declarations and
 *  reports.
 */
const checkExpression = (
  expression: Node,
  label: string,
  contextOfValue: StabilityContext,
): void => {
  const value = unwrap(expression)
  const kind = classifyValue(value, contextOfValue)
  const isStable = kind === 'stable'
  if (isStable) return
  // Named condition: the preceding constant IS the contract, so no report.
  const isNamedCondition = kind === 'condition' && value.type === 'Identifier'
  if (isNamedCondition) return
  const declaration = declarationOf(value, contextOfValue)
  if (declaration) {
    const target = {
      label: declarationLabel(declaration),
      node: declaration,
    }
    reportValue(
      kind,
      target,
      contextOfValue,
    )

    return
  }
  reportValue(
    kind,
    { label, node: value },
    contextOfValue,
  )
}

/**
 * Checks the value of one property in the returned object.
 * @param property Object property inspected for an unstable value.
 * @param contextOfValue Stability context shared across sibling
 *  properties.
 */
const checkProperty = (
  property: Node,
  contextOfValue: StabilityContext,
): void => {
  const isSpread = property.type === 'SpreadElement'
  if (isSpread) return
  const { value } = property
  if (!isNode(value)) return
  checkExpression(
    value,
    propertyLabel(property),
    contextOfValue,
  )
}

/**
 * Checks a return argument, walking object properties one by one.
 * @param value Returned value classified as object or standalone
 *  expression.
 * @param contextOfValue Stability context shared across the return
 *  properties.
 */
export const checkReturnValue = (
  value: Node,
  contextOfValue: StabilityContext,
): void => {
  const expression = unwrap(value)
  const isObject = expression.type === 'ObjectExpression'
  if (!isObject) {
    checkExpression(
      expression,
      FALLBACK_LABELS.return,
      contextOfValue,
    )

    return
  }
  const { properties } = expression
  const isProperties = Array.isArray(properties)
  if (!isProperties) return
  for (const property of properties) {
    const isProperty = isNode(property)
    if (isProperty) checkProperty(property, contextOfValue)
  }
}

/**
 * Entry point of the stability guard: only custom hooks (`use*`) reach the return check, and
 *  the hook function reports its unstable returns.
 * @param context Rule context used to report unstable returns.
 * @param value Function node whose return statements are inspected.
 */
export const checkHookStability = (
  context: Rule.RuleContext,
  value: unknown,
): void => {
  if (!isHookFunction(value)) return
  const { body } = value
  if (!isNode(body)) return
  const contextOfValue: StabilityContext = {
    context,
    declarations: collectDeclarations(body),
    reported: new Set(),
  }
  const isBlock = body.type === 'BlockStatement'
  if (!isBlock) {
    checkReturnValue(body, contextOfValue)

    return
  }
  walkScope(body, (node) => {
    const isReturn = node.type === 'ReturnStatement'
    if (!isReturn) return
    const { argument } = node
    if (isNode(argument)) checkReturnValue(argument, contextOfValue)
  })
}
