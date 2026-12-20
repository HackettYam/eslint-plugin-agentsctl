/**
 * Shape of the `no-empty-named-imports` checks: the loose module-declaration face the dead-wiring
 *  check reads plus the boundary bridge onto it.
 * @file wiring-shape.ts
 */

import type { Rule } from 'eslint'

/**
 * Loose module-declaration shape the dead-wiring check reads: the source value plus the
 *  named specifiers.
 */
export type ModuleWiring = {
  source?: { value?: unknown } | undefined,
  specifiers?: unknown[] | undefined,
}

/**
 * Bridges the declaration node onto the loose module shape at the entry boundary.
 * @param node Import or export declaration node handed over by the rule visitor.
 * @returns The same node typed as the loose `ModuleWiring` face.
 */
export const asModuleWiring = (node: Rule.Node): ModuleWiring => node as ModuleWiring
