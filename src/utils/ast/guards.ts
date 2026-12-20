/**
 * Shared structural shape reads: bounded casts over the loose ESLint AST (TS and JSX nodes are
 *  not part of the core contract and arrive through the TS parser). Single-expression
 *  predicates with no rule logic; the universal type guards live in the vendored family
 *  (`utils/predicates.ts`).
 * @file guards.ts
 */

/**
 * Structural read of the `type` field from the core ESTree contract
 *  (bounded cast).
 * @param node AST node whose type tag is read.
 * @returns Node type string, or an empty string when the node has none.
 */
export const typeOf = (node: unknown): string => (node as { type?: string } | undefined)?.type ?? ''

/**
 * Name of the plain identifier callee of one call-shaped node, bounded over the
 *  loose AST (the runners of the plugin hand both core and TS nodes).
 * @param node AST node whose call extends into the callee identifier.
 * @returns Callee identifier name, or an empty string when the node is not a
 *  call with an identifier callee.
 */
export const calleeName = (node: unknown): string => {
  const call = node as {
    callee?: {
      name?: string,
      property?: { name?: string } | undefined,
      type?: string,
    } | undefined,
    type?: string,
  } | undefined
  const hasCallShape = call?.type === 'CallExpression'
  if (!hasCallShape) return ''
  const isBareCall = call.callee?.type === 'Identifier'
  const isMethodCall = call.callee?.type === 'MemberExpression'
  if (!isBareCall && !isMethodCall) return ''
  const bareName = call.callee?.name ?? ''
  const methodName = call.callee?.property?.name ?? ''

  return isBareCall ? bareName : methodName
}
