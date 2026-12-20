/**
 * Mechanics of `no-inline-rules`: guard of the `rules` key Property that is not computed (an
 *  inline block) in the ESLint composition file. The property shape lives in
 *  `inline-rules-types.ts`.
 * @file inline-rules.ts
 */

import type { RulesKeyProperty } from './inline-rules-types.js'

/**
 * Is the property a non-computed `rules` key (an inline block)?
 * @param property Object property proposed as an inline block.
 * @returns True when the property declares inline rules.
 */
export const isRulesKey = (property: RulesKeyProperty): boolean => (
  property.type === 'Property'
  && property.computed === false
  && property.key?.type === 'Identifier'
  && property.key.name === 'rules'
)
