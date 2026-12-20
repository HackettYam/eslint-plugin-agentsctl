/**
 * Type shapes of the exports-footer walk: the walk state the footer check advances.
 * @file exports-footer-types.ts
 */

import type { ProgramStatementNode } from './blank-export-types.js'

/**
 * Track the last export seen and whether the definition footer has already started during the walk.
 */
export type FooterState = {
  lastExport: ProgramStatementNode | undefined,
  seenDefinition: boolean,
}
