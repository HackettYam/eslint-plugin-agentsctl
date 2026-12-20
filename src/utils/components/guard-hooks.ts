/**
 * Enforce the hook contract of `.tsx` components: one relative controller hook, with every
 *  other hook pushed into it.
 * @file guard-hooks.ts
 */

import type { Rule } from 'eslint'

import { SKIP_KEYS } from '../ast/traversal.js'
import { isString } from '../predicates.js'

import { HOOK_FALLBACK } from './guard-hooks-constants.js'
import type { ImportSources } from './guard-import-types.js'
import { isHookCallee } from './hooks.js'
import {
  asReportNode,
  isNode,
  type Node,
} from './node.js'

/**
 * Test whether an import source points at a relative module of the component family.
 * @param source Resolved import source for the callee, possibly `undefined` when the binding came
 *  from a parameter or global.
 * @returns True when the source starts with a dot, false for packages and unknown sources.
 */
const isRelativeSource = (source: string | undefined): boolean => (
  source?.startsWith('.') ?? false
)

/**
 * Read the hook name from an identifier callee or from a member callee's property.
 * @param callee Callee expression of a `use*` call; member chains contribute their property name
 *  while other shapes fall back.
 * @returns Readable hook name for the report data, or `'hook'` when the callee has no string name.
 */
const hookNameOf = (callee: unknown): string => {
  if (!isNode(callee)) return HOOK_FALLBACK
  const isMember = callee.type === 'MemberExpression'
  const candidate = (
    isMember
      ? (callee.property as Node | undefined)?.name
      : callee.name
  )
  const isNamed = isString(candidate)

  return isNamed ? candidate : HOOK_FALLBACK
}

/**
 * Collect hook calls made directly in a component body without crossing nested function boundaries.
 * @param root Body subtree to scan; traversal stops at arrow, function expression and function
 *  declaration nodes.
 * @returns Flat list of `CallExpression` nodes whose callee matches the hook prefix, in source
 *  order.
 */
const hookCallsIn = (root: unknown): Node[] => {
  const calls: Node[] = []
  const visit = (node: unknown): void => {
    if (!isNode(node)) return
    const isFunctionBoundary = (
      node.type === 'ArrowFunctionExpression'
      || node.type === 'FunctionExpression'
      || node.type === 'FunctionDeclaration'
    )
    if (isFunctionBoundary) return
    const isHookCall = (
      node.type === 'CallExpression'
      && isHookCallee(node.callee)
    )
    if (isHookCall) calls.push(node)
    for (const [key, child] of Object.entries(node)) {
      if (SKIP_KEYS.has(key)) continue
      const children = Array.isArray(child) ? child : [child]
      for (const nested of children) visit(nested)
    }
  }
  visit(root)

  return calls
}

/**
 * Verify that a component calls exactly one hook and that the hook comes from a relative module.
 * @param context Rule context that receives a `hook` report for every call outside the allowed
 *  contract.
 * @param body Component body scanned for direct hook calls before the single-controller rule is
 *  applied.
 * @param sources Map from local import names to module sources, used to accept only relative
 *  controller imports.
 */
export function checkHookContract(
  context: Rule.RuleContext,
  body: unknown,
  sources: ImportSources,
): void {
  const calls = hookCallsIn(body)
  const isSingle = calls.length === 1
  const isControllerCallee = (callee: unknown): boolean => {
    const isIdentifier = isNode(callee) && callee.type === 'Identifier'
    if (!isIdentifier) return false
    const { name } = callee
    const isNamed = isString(name)
    if (!isNamed) return false

    return isRelativeSource(sources.get(name))
  }
  for (const call of calls) {
    const allowed = isSingle && isControllerCallee(call.callee)
    if (allowed) continue
    context.report({
      data: { name: hookNameOf(call.callee) },
      messageId: 'hook',
      node: asReportNode(call),
    })
  }
}
