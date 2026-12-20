/**
 * Type shapes of the loose AST node model used by manual walks and the guards built on it.
 * @file node-types.ts
 */

/** Describe a loose AST node with a `type` tag and an open index signature for bounded casts. */
export type Node = {
  [key: string]: unknown,
  type: string,
}

/** Describe a loose AST node that also carries its `[start, end]` source range. */
export type RangedNode = Node & { range: [number, number] }
