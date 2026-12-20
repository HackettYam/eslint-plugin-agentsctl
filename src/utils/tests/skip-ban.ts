/**
 * Documents the suite-trimming ban family (`no-skipped-tests`): a suite claiming 100% coverage
 *  cannot skip cases - `.skip`, `.only`, `.todo`, `.skipIf`/`.runIf` (conditional) and the bare
 *  aliases (`xit`/`xtest`/`xdescribe`) declare an UNVERIFIED path or decide at runtime.
 *  Classification lives here; the file gate lives in `utils/tests/test-file.ts`.
 * @file skip-ban.ts
 */

import type { Rule } from 'eslint'

import { asReportNode } from '../components/node.js'
import { isNull, isUndefined } from '../predicates.js'

import {
  BARE_SKIP_CALLEES,
  SKIP_PROPERTIES,
  SKIP_RECEIVERS,
} from './skip-ban-constants.js'
import type { ChainShape } from './test-shape.js'

/**
 * Reads the base identifier and property names of a member chain.
 * @param node Expression node walked down through its member accesses.
 * @returns Chain shape with the base name (or `null`) and the collected props.
 */
export const chainScan = (node: Rule.Node): ChainShape => {
  const isMember = node.type === 'MemberExpression'
  if (!isMember) {
    const isIdentifier = node.type === 'Identifier'
    const name = isIdentifier ? (node as { name: string }).name : null

    return { base: name, props: [] }
  }
  const {
    computed,
    object,
    property,
  } = node
  const inner = chainScan(asReportNode(object))
  const isNamedIdentifier = property.type === 'Identifier'
  const props = isNamedIdentifier && !computed ? [...inner.props, property.name] : inner.props

  return { base: inner.base, props }
}

/**
 * Classifies the callee of a banned call, returning a label or null.
 * @param callee Callee node examined for a banned property or bare alias.
 * @returns Label such as `it.skip` or `xit`, or `null` when the call is allowed.
 */
export const skippedCallKind = (callee: Rule.Node): string | null => {
  const isWrappedCall = callee.type === 'CallExpression'
  const direct = isWrappedCall ? (callee.callee as Rule.Node) : callee
  const { base, props } = chainScan(direct)
  const knownReceiver = !isNull(base) && SKIP_RECEIVERS.has(base)
  const banned = props.find((property) => SKIP_PROPERTIES.has(property))
  const hasBannedProp = !isUndefined(banned)
  if (hasBannedProp) {
    return knownReceiver ? `${base}.${banned}` : null
  }
  const isSkipper = !isNull(base) && BARE_SKIP_CALLEES.has(base)

  return isSkipper ? base : null
}
