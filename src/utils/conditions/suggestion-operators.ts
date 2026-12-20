/**
 * Comparison operator predicates (shared by the universal helper suggestions of
 *  `no-raw-predicates`): raw equality and inequality.
 * @file suggestion-operators.ts
 */

export const isStrictEquals = (operator: string): boolean => operator === '==='

export const isStrictNotEquals = (operator: string): boolean => operator === '!=='

export const isLooseEquals = (operator: string): boolean => operator === '=='

export const isLooseNotEquals = (operator: string): boolean => operator === '!='

export const isStrictGreaterThan = (operator: string): boolean => operator === '>'
