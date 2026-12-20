/**
 * Type shapes of the value-anchor linebreak guards: the minimal object property shape the
 *  colon guard inspects for plain init values.
 * @file linebreak-guards-types.ts
 */

/** Describes the minimal object property shape the colon guard inspects for plain init values. */
export type PropertyHolder = {
  kind?: string | undefined,
  method?: boolean | undefined,
  shorthand?: boolean | undefined,
  value?: unknown,
}
