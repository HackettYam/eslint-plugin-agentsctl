/**
 * Type shapes of the destructuring detector: the signature parameter paired with its inner
 *  pattern.
 * @file destructured-types.ts
 */

import type { Node } from '../components/node.js'

/** Pairs a signature parameter node with the destructuring pattern found inside it. */
export type DestructuredParam = {
  param: Node,
  pattern: Node,
}
