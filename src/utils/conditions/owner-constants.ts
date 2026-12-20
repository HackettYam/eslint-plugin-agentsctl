/**
 * Collect the parent figures, predicate prefixes and function-like census used by the
 *  named-condition owner rules.
 * @file owner-constants.ts
 */

/** List the parent node types whose key or id names a function binding. */
export const KEY_PARENT_TYPES: string[] = [
  'Property',
  'MethodDefinition',
  'PropertyDefinition',
]

/** Match camel-case predicate prefixes such as `is`, `has`, `can` and `should` at a name start. */
export const PREDICATE_PREFIX = /^(?:is|are|was|were|has|have|had|can|could|should|would|will|did|does|needs?|not|no|must|any|all|every|some|none|check|verify)[A-Z]/u

export const CONDITION_NAME = /^(?:matches|equals|includes|contains|exists|empty|valid|ready|enabled|same)$/u

export const FUNCTION_LIKE = new Set([
  'ArrowFunctionExpression',
  'FunctionDeclaration',
  'FunctionExpression',
])
