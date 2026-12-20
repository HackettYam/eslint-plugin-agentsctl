/**
 * Type shapes of the component binding collection: a component function paired with the name
 *  it was declared under.
 * @file props-binding-types.ts
 */

import type { Node } from './node-types.js'

/** Pair a component function node with the name it was declared under in the module. */
export type ComponentBinding = {
  fn: Node,
  name: string,
}
