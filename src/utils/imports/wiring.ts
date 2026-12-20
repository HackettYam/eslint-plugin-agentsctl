/**
 * Dead-wiring checks of the `no-empty-named-imports` rule: the empty braces clause of a
 *  static import or a named re-export reports `empty` — the statement binds nothing.
 * @file wiring.ts
 */

import type { Rule } from 'eslint'

import { isString } from '../predicates.js'

import { asModuleWiring } from './wiring-shape.js'

/**
 * Detects the empty braces clause of one import or export statement: the statement carries a
 *  source but binds no member.
 * @param text Raw text of the whole statement.
 * @returns True when the braces clause is empty and a `from` source follows.
 */
const isEmptyNamedClause = (text: string): boolean => {
  return (/\{\s*\}\s*from\s*['"]/u).test(text)
}

/**
 * Reports one `empty` finding on the dead statement.
 * @param context Rule context that reports the finding.
 * @param node Import or export declaration node whose braces clause binds nothing.
 * @param messageId Report message keyed by the statement kind.
 */
const reportAt = (
  context: Rule.RuleContext,
  node: Rule.Node,
  messageId: 'emptyExport' | 'emptyImport',
): void => {
  context.report({ messageId, node })
}

/**
 * Checks one static module declaration (import and named export-from): an empty braces
 *  clause over a source reports `empty`.
 * @param context Rule context that reports the finding.
 * @param node Import or export declaration node to check.
 * @param messageId Report message keyed by the statement kind.
 */
export const checkEmptyWiring = (
  context: Rule.RuleContext,
  node: Rule.Node,
  messageId: 'emptyExport' | 'emptyImport',
): void => {
  const { source, specifiers } = asModuleWiring(node)
  const hasSource = isString(source?.value)
  const bindsNothing = Array.isArray(specifiers) && specifiers.length === 0
  if (!hasSource || !bindsNothing) return

  const raw = context.sourceCode.getText(node)
  if (!isEmptyNamedClause(raw)) return

  reportAt(
    context,
    node,
    messageId,
  )
}
