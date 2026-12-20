/**
 * Describes the types of `prefer-param-destructuring` (params family): groups of repeated
 *  reads of the same property on one parameter.
 * @file repeated-types.ts
 */

import type { Rule, Scope } from 'eslint'

import type { Node } from '../components/node.js'

/**
 * Groups the repeated reads of one property on a declared parameter, with the
 *  group's scope variable.
 */
export type RepeatedGroup = {
  accesses: Node[],
  paramName: string,
  paramVariable: Scope.Variable,
  propertyName: string,
}

/** Pairs a repeated group with the local name chosen by the fix. */
export type RepeatedPlan = {
  group: RepeatedGroup,
  localName: string,
}

/** Resolves an `Identifier` to its real variable, nested scopes included. */
export type VariableResolver = (node: Node) => Scope.Variable | null

/** Produces the edits a rule applies from the fixer it receives. */
export type FixFactory = (fixer: Rule.RuleFixer) => Rule.Fix[]

/**
 * Indexes a scope reference by its identifier node, as reported by the scope
 *  manager.
 */
export type ReferenceMap = Map<unknown, Scope.Reference>
