/**
 * Type shapes of the module definition census: the definition container read off one
 *  `Rule.Node` statement.
 * @file census-types.ts
 */

import type { Rule } from 'eslint'

/** Statement seen as a definition container (single cast of `Rule.Node`). */
export type DeclarationNode = {
  declaration?: { type: string } | null | undefined,
  declarations?: Rule.Node[] | undefined,
  type: string,
}
