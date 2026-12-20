/**
 * Record-custody checks of the `no-env-record-access` rule: binding, destructuring and
 *  member reads of the whole-record snapshot report the keyed-access messages, and every
 *  keyed call keeps the declared-key walk of the accessors family (`env-accessors.ts`).
 * @file env-record.ts
 */

import type { Rule } from 'eslint'

import { calleeName, typeOf } from '../ast/guards.js'
import { asLooseNode } from '../components/node.js'
import { isEquals } from '../predicates.js'

import { reportUndeclaredKeyArgument } from './env-accessors.js'
import {
  ENV_RECORD_NAME,
  ENV_SNAPSHOT_NAME,
} from './env-constants.js'

/**
 * Checks one assignment: binding the env record to a target reports the bind or
 *  destructure message.
 * @param context Rule context that reports the finding.
 * @param node Assignment-expression node whose right side is inspected.
 */
export const checkEnvRecordAssignment = (context: Rule.RuleContext, node: Rule.Node): void => {
  const assignment = asLooseNode(node)
  const isBoundCall = isEquals(calleeName(assignment.right), ENV_RECORD_NAME)
  if (!isBoundCall) return
  const isPatternTarget = isEquals(typeOf(assignment.left), 'ObjectPattern')
  context.report({
    messageId: isPatternTarget ? 'recordDestructure' : 'recordBind',
    node,
  })
}

/**
 * Checks one binding declaration: destructuring the env record into a pattern or binding it
 *  to a name reports the destructure or bind message.
 * @param context Rule context that reports the finding.
 * @param node Variable-declarator node whose initializer is inspected.
 */
export const checkEnvRecordBinding = (context: Rule.RuleContext, node: Rule.Node): void => {
  const declarator = asLooseNode(node)
  const isBoundCall = isEquals(calleeName(declarator.init), ENV_RECORD_NAME)
  if (!isBoundCall) return
  const isPatternBinding = isEquals(typeOf(declarator.id), 'ObjectPattern')
  context.report({
    messageId: isPatternBinding ? 'recordDestructure' : 'recordBind',
    node,
  })
}

/**
 * Checks one call: the bare whole-record snapshot reports the keyed-access message, and
 *  every keyed accessor keeps the declared-key argument walk.
 * @param context Rule context that reports the finding.
 * @param node Call-expression node whose callee and arguments are inspected.
 */
export const checkEnvRecordCall = (context: Rule.RuleContext, node: Rule.Node): void => {
  const isSnapshotCall = isEquals(calleeName(node), ENV_SNAPSHOT_NAME)
  if (isSnapshotCall) {
    context.report({ messageId: 'keyedAccess', node })
  }
  reportUndeclaredKeyArgument(context, node)
}

/**
 * Checks one member read: reading members out of the env record call reports the member
 *  message (the snapshot is child-process inheritance only).
 * @param context Rule context that reports the finding.
 * @param node Member-expression node whose object is inspected.
 */
export const checkEnvRecordMember = (context: Rule.RuleContext, node: Rule.Node): void => {
  const member = asLooseNode(node)
  const isRecordCall = isEquals(calleeName(member.object), ENV_RECORD_NAME)
  if (!isRecordCall) return
  context.report({ messageId: 'recordMember', node })
}
