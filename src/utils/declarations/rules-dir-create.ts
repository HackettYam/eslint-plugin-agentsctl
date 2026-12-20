/**
 * Create-body walk of the rules-directory purity guard (`rules/rules-dir-purity`): the
 *  interior of the rule `create` may only COMPOSE — option/scope gates (early `if`
 *  returns), thin single-expression aliases and one-expression listeners that delegate to
 *  the family in `src/utils/**`. Block-bodied functions, recursive walkers, loops and
 *  multi-branch dispatches inside create are rule logic and report `logic`/`statement`/
 *  `listener`. The module-level walk lives in `utils/declarations/rules-dir-walk.ts`, the
 *  statement classifier in `utils/declarations/rules-dir-classify.ts` and the listener
 *  walk in `utils/declarations/rules-dir-listeners.ts`.
 * @file rules-dir-create.ts
 */

import type { Rule } from 'eslint'

import { asLooseNode, isNode } from '../components/node.js'
import { asArray } from '../predicates.js'

import { classifyStatement } from './rules-dir-classify.js'
import type { LooseBodyNode } from './rules-dir-create-types.js'
import { walkListenerReturns } from './rules-dir-listeners.js'
import { isRuleModuleShape } from './rules-dir-shape.js'
import { walkRulesDirProgram } from './rules-dir-walk.js'

/**
 * Walks one rule module: the `create` property body runs the statement classifier and its
 *  listener returns run the block-body gate.
 * @param context Rule context used to report findings.
 * @param init Rule module object expression.
 */
const walkRuleCreate = (context: Rule.RuleContext, init: unknown): void => {
  const moduleNode = asLooseNode(init) as LooseBodyNode
  for (const property of asArray(moduleNode.properties)) {
    const propertyNode = asLooseNode(property) as LooseBodyNode
    const key = propertyNode.key as { name?: string } | undefined
    const isCreate = key?.name === 'create'
    if (!isCreate) {
      continue
    }

    const { body: createBody } = asLooseNode(propertyNode.value) as LooseBodyNode
    const createStatements = asArray((asLooseNode(createBody) as LooseBodyNode).body)
    for (const createStatement of createStatements) {
      classifyStatement(context, createStatement)
    }

    walkListenerReturns(context, createBody)
  }
}

/**
 * Walks the rule modules of the rules file: every declarator whose init is the rule
 *  module shape (an object exposing `meta` and `create`) runs the create-body walk.
 * @param context Rule context used to report findings.
 * @param program Program node of the rule file.
 */
const walkRuleModules = (context: Rule.RuleContext, program: unknown): void => {
  const programNode = asLooseNode(program) as LooseBodyNode
  for (const statement of asArray(programNode.body)) {
    const { declaration } = asLooseNode(statement)
    if (!isNode(declaration)) {
      continue
    }

    const declarationNode = asLooseNode(declaration) as LooseBodyNode
    for (const declarator of asArray(declarationNode.declarations)) {
      const { init } = (asLooseNode(declarator) as LooseBodyNode)
      const isModule = isRuleModuleShape(init)
      if (!isModule) {
        continue
      }

      walkRuleCreate(context, init)
    }
  }
}

/**
 * Combined walk of the rules-directory purity guard: the module-level def walk plus the
 *  create-body composition walk (the single entry the rule visitor composes).
 * @param context Rule context used to report findings.
 * @param program Program node of the rule file.
 */
export const walkRulesDirAll = (
  context: Rule.RuleContext,
  program: unknown,
): void => {
  walkRulesDirProgram(context, program)
  walkRuleModules(context, program)
}
