/**
 * `typeof` guards for primitives without a domain of their own, with the exact semantics of
 *  the operator they replace and without processing the value. This is the only place those
 *  operators appear: rule conditions compose them instead of writing them raw (rule
 *  `agentsctl/no-raw-predicates`).
 * @file primitives.ts
 */

export const isNumber = (value: unknown): value is number => typeof value === 'number'

export const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean'

export const isSymbol = (value: unknown): value is symbol => typeof value === 'symbol'

export const isBigInt = (value: unknown): value is bigint => typeof value === 'bigint'
