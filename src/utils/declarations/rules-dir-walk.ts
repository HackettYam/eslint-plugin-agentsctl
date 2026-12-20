/**
 * Walk of the purity guard (`rules/rules-dir-purity`): traverse the Program body of the rules
 *  directory and report every non-rule def (`helper`) — ONLY the rule module ({meta, create})
 *  stays exempt, since types (options and shape contracts) are module defs too and live in
 *  `src/utils/**`. Helper family of the guard; the shapes live in
 *  `utils/declarations/rules-dir-shape.ts`.
 * @file rules-dir-walk.ts
 */

import type { Rule } from 'eslint'

import { typeOf } from '../ast/guards.js'
import { asLooseNode } from '../components/node.js'
import {
  isNullish,
  isUndefined,
  asArray,
} from '../predicates.js'

import { KIND_LABEL_BY_NODE_TYPE } from './rules-dir-constants.js'
import { isRuleVariable } from './rules-dir-shape.js'

/**
 * Walk statement: label of the non-rule def (exempt yields undefined).
 * @param statement Statement classified as a module def or edge.
 * @returns Definition kind label, or undefined when the statement is
 *  exempt.
 */
const nonRuleKind = (statement: unknown): string | undefined => {
  const { declaration, type } = asLooseNode(statement)
  const isModuleEdge = (
    type === 'ImportDeclaration'
    || type === 'ExportAllDeclaration'
    || (
      type === 'ExportNamedDeclaration'
      && (isNullish(declaration))
    )
  )
  if (isModuleEdge) return undefined
  const isWrapped = (
    type === 'ExportNamedDeclaration' || type === 'ExportDefaultDeclaration'
  )
  const inner = isWrapped ? declaration : statement
  const innerType = typeOf(inner)
  const isRule = (
    innerType === 'VariableDeclaration' && isRuleVariable(inner)
  )
  if (isRule) return undefined
  const isVariableKind = innerType === 'VariableDeclaration'

  return (isVariableKind ? 'const' : KIND_LABEL_BY_NODE_TYPE[innerType] ?? 'definition')
}

/**
 * Walk statement: a non-rule def becomes a report (`helper`).
 * @param context ESLint rule context used to report findings.
 * @param statement Program statement inspected by the walk.
 */
const visitBodyStatement = (context: Rule.RuleContext, statement: unknown): void => {
  const kind = nonRuleKind(statement)
  const isExempt = isUndefined(kind)
  if (isExempt) return
  context.report({
    data: { kind },
    messageId: 'helper',
    node: statement as Rule.Node,
  })
}

/**
 * Walk of the Program body in the rules directory.
 * @param context ESLint rule context used to report findings.
 * @param program Program node of the rule file.
 */
export const walkRulesDirProgram = (context: Rule.RuleContext, program: unknown): void => {
  const { body } = asLooseNode(program)
  for (const statement of asArray(body)) {
    visitBodyStatement(context, statement)
  }
}
