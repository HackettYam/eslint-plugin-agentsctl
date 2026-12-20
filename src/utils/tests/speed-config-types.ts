/**
 * Type shapes of the config block check (`vitest-speed-budget`): the declarative budget key
 *  target the block must hold exactly.
 * @file speed-config-types.ts
 */

/**
 * Pairs a declarative budget key of the config with the EXACT value it must
 *  hold.
 */
export type BudgetKeyTarget = {
  budget: number,
  key: 'slowTestThreshold' | 'testTimeout',
}
