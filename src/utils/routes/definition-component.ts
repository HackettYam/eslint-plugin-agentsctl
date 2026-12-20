/**
 * Walks the config object of the `route-composition-only` contract: only component slots are
 *  watched; the rest of the config belongs to the router (values outside component slots are
 *  not inspected). The `Route` declarator lives in `definition-statement.ts` and the component
 *  body in `definition-composition.ts`.
 * @file definition-component.ts
 */

import type { Rule } from 'eslint'

import { isNode, type Node } from '../components/node.js'
import { asArray, isDefined } from '../predicates.js'

import { checkRouteComponentBody } from './definition-composition.js'
import { COMPONENT_KEYS } from './definition-constants.js'
import { pagesLabelOf } from './definition-derive.js'

/**
 * Validates a component slot: an imported reference or a pure inline
 *  composition.
 * @param context Rule context used to report an invalid slot value.
 * @param value Value assigned to the slot, accepted only as reference or pure
 *  JSX function.
 */
function checkComponentSlot(context: Rule.RuleContext, value: unknown): void {
  const hasSlotValue = isDefined(value) && isNode(value)
  if (!hasSlotValue) return
  const component = value
  const isNamedComponent = component.type === 'Identifier'
  if (isNamedComponent) return
  const isArrowSlot = component.type === 'ArrowFunctionExpression'
  const isFnSlot = component.type === 'FunctionExpression'
  if (!isArrowSlot && !isFnSlot) {
    context.report({
      data: { pages: pagesLabelOf(context) },
      messageId: 'componentValue',
      node: component,
    })

    return
  }
  checkRouteComponentBody(context, component)
}

/**
 * Inspects one config property and delegates when its key names a component
 *  slot.
 * @param context Rule context that reports malformed entries and nested slot
 *  values.
 * @param property Config object entry checked for a component slot key.
 */
function checkConfigProperty(context: Rule.RuleContext, property: Node): void {
  const isEntry = property.type === 'Property'
  if (!isEntry) {
    context.report({
      data: { pages: pagesLabelOf(context) },
      messageId: 'componentValue',
      node: property,
    })

    return
  }
  const { key, value } = property
  const isComponentSlot = (
    isNode(key) && key.type === 'Identifier' && COMPONENT_KEYS.has(key.name as string)
  )
  if (!isComponentSlot) return
  checkComponentSlot(context, value)
}

/**
 * Checks every property of the route config object against the component-slot
 *  guard.
 * @param context Rule context used to report config values that break the
 *  contract.
 * @param config Object expression passed to the route factory and inspected entry
 *  by entry.
 */
export function checkRouteConfig(context: Rule.RuleContext, config: Node): void {
  const properties = asArray(config.properties)
  for (const candidate of properties) {
    if (!isNode(candidate)) continue
    checkConfigProperty(context, candidate)
  }
}
