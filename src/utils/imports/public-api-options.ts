/**
 * Option shape of the `public-api-only` rule: the zone directory names whose members must be
 *  imported through their barrel.
 * @file public-api-options.ts
 */

/** Options of the `public-api-only` rule. */
export type PublicApiOnlyOptions = {
  zones?: string[],
}
