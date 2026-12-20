/**
 * Documents the census state of `prefer-param-destructuring`: property groups per variable,
 *  recorded writes, and the parameter bindings excluded from the fix.
 * @file repeated-census-types.ts
 */

import type { Scope } from 'eslint'

import type { Node } from '../components/node.js'

/**
 * Holds the mutable census that indexes the property accesses of the function
 *  body.
 */
export type CensusState = {
  groups: Map<Scope.Variable, Map<string, Node[]>>,
  paramVariables: Set<Scope.Variable>,
  unsafeKeys: Map<Scope.Variable, Set<string>>,
  unsafeVariables: Set<Scope.Variable>,
}

/**
 * Describes a non-computed `MemberExpression` as the object node plus the
 *  property name it selects.
 */
export type MemberShape = {
  object: Node,
  propertyName: string,
}

/**
 * Pairs a visited node with its parent, so the walk can classify reads and
 *  writes.
 */
export type WalkContext = {
  parent: Node | null,
  value: unknown,
}

/** Classifies one property access as read, write, or skipped. */
export type MemberKind = 'read' | 'skip' | 'write'

/**
 * Records one read or write of a property on a parameter, with the member node
 *  that produced it.
 */
export type AccessRecord = {
  kind: MemberKind,
  member: Node,
  propertyName: string,
}
