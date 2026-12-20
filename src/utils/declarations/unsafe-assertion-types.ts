/**
 * Type shapes of the unsafe-assertion mechanics: the TypeScript assertion node outside the
 *  ESLint core contract and the named type reference shape.
 * @file unsafe-assertion-types.ts
 */

import type { Rule } from 'eslint'

/** Does the target type subtree contain unknown or any? */
export type TypeRefAnnotation = {
  type?: string,
  typeName?: {
    name?: string,
    type?: string,
  } | undefined,
}

/**
 * TypeScript assertion node outside the ESLint core contract. The
 *  annotation is OPTIONAL so that `Rule.Node` (which lacks
 *  `typeAnnotation` on most of its members) still assigns to the
 *  visitor without a cast.
 */
export type TsAssertionNode = Rule.Node & { typeAnnotation?: unknown }
