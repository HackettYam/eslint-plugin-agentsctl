/**
 * Define the minimal loose AST node shape used by manual walks and the guards built on it, plus
 *  the two boundary bridges (`asReportNode`/`asLooseNode`) that convert between the walk surface
 *  and the typed `Rule.Node` face of the rule context. The shapes live in `node-types.ts` and
 *  are re-exported as the module import face.
 * @file node.ts
 */

import type { Rule } from 'eslint'

import { isRecord } from '../predicates.js'

import type { Node, RangedNode } from './node-types.js'

/**
 * Narrow an unknown value to a non-array object that can act as an AST node.
 * @param value Any value produced by the walk; arrays, primitives and `null` are rejected as nodes.
 * @returns True when the value is a plain object node, false otherwise, with a type predicate for
 *  narrowing.
 */
export const isNode = (value: unknown): value is Node => isRecord(value) && !Array.isArray(value)

/**
 * Cast a loose walk node to the ranged shape used by index and range reads.
 * @param node Node produced by the walk; parsed nodes always carry a `range` pair, so the cast only
 *  narrows the static type.
 * @returns The same node typed as `RangedNode`, exposing its `[start, end]` offsets.
 */
export const asRanged = (node: Node): RangedNode => node as RangedNode

/**
 * Convert a walk value into the report-node union the rule context accepts at the reporting
 *  boundary: the walk surface is untyped by design and the report descriptor is the typed face
 *  of the context.
 * @param node Walk value that names an AST node at the report boundary.
 * @returns The same value typed as the `Rule.Node` union.
 */
export const asReportNode = (node: unknown): Rule.Node => node as Rule.Node

/**
 * Convert a typed AST value into the loose node model the walk utilities accept at their entry
 *  boundary: the rule visitor hands over full `Rule.Node` unions while the walk surface is the
 *  open shape (the inverse direction of `asReportNode`).
 * @param node Typed node value handed over at the walk entry boundary.
 * @returns The same value typed as the loose `Node` model.
 */
export const asLooseNode = (node: unknown): Node => node as Node

export type { Node, RangedNode } from './node-types.js'
