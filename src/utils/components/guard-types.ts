/**
 * Define the function-like, named-part and dispatcher contracts shared by the render-only
 *  component guard.
 * @file guard-types.ts
 */

import type { Rule } from 'eslint'

import type { Node } from './node.js'

/**
 * Describe a function-like candidate with a scannable body, optional own id and optional parent
 *  binding.
 */
type FunctionLike = {
  body: unknown,
  id?: { name?: string } | null | undefined,
  parent?: unknown,
}

/** Describe the optional `name` field read from a declarator id or an object key. */
type NamedPart = { name?: string } | undefined

/**
 * Type the injected dispatcher that re-checks one body statement with the rule context.
 */
type CheckStatementFn = (context: Rule.RuleContext, statement: unknown) => void

/** Bundle the block body, injected dispatcher and rule context needed by the block wrapper. */
type CheckBlockArgs = {
  body: unknown,
  checkStatement: CheckStatementFn,
  context: Rule.RuleContext,
}

/** Bundle the `IfStatement`, injected dispatcher and rule context needed by the guard check. */
type CheckGuardArgs = {
  checkStatement: CheckStatementFn,
  context: Rule.RuleContext,
  statement: Node,
}

export type {
  CheckBlockArgs,
  CheckGuardArgs,
  FunctionLike,
  NamedPart,
}
