/**
 * Declared-key family of the record-custody rule (`no-env-record-access`): the names of the
 *  keyed accessors the shared node home defines and the report of the declared-key shape —
 *  the first argument of every keyed call IS the variable name being declared, so the walk
 *  helper keeps the `ENV_KEYS.<NAME>` member in the argument slot and the runtime guard reads
 *  it there.
 * @file env-accessors.ts
 */

import type { Rule } from 'eslint'

import { calleeName } from '../ast/guards.js'
import { asLooseNode } from '../components/node.js'
import { asArray } from '../predicates.js'

import {
  ENV_KEYED_ACCESSOR_NAMES,
  ENV_KEYS_RECORD_NAME,
} from './env-constants.js'

export {
  ENV_KEYED_ACCESSOR_NAMES,
  ENV_KEYS_RECORD_NAME,
} from './env-constants.js'

/**
 * Decides whether the node is the `ENV_KEYS.<NAME>` member shape of the env contract.
 * @param node The member-read node under test (any `ENV_KEYS` argument slot).
 * @returns True when the node is a non-computed member read off `ENV_KEYS`.
 */
export function isEnvKeysMember(node: unknown): boolean {
  const member = node as {
    computed?: boolean | undefined,
    object?: { name?: string | undefined, type?: string | undefined } | undefined,
    property?: { type?: string | undefined } | undefined,
    type?: string | undefined,
  } | undefined

  return (
    member?.type === 'MemberExpression'
    && member.computed === false
    && member.object?.type === 'Identifier'
    && member.object.name === ENV_KEYS_RECORD_NAME
    && member.property?.type === 'Identifier'
  )
}

/**
 * Reports the keyed accessor call when its first argument is not a declared key.
 * @param context The rule context of the visiting pass.
 * @param node The call node under visitation.
 * @returns True when the finding was reported.
 */
export function reportUndeclaredKeyArgument(
  context: Rule.RuleContext,
  node: unknown,
): boolean {
  const isKeyedAccessor = ENV_KEYED_ACCESSOR_NAMES.has(calleeName(node))
  if (!isKeyedAccessor) return false

  const { arguments: args } = asLooseNode(node)
  const [keyArgument] = asArray(args)
  const hasDeclaredKey = isEnvKeysMember(keyArgument)
  if (hasDeclaredKey) return false

  context.report({ messageId: 'declaredKey', node: node as Rule.Node })

  return true
}
