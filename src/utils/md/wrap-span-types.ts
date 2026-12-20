/**
 * Type shapes of the markdown wrap span: the span of one wrapped paragraph with its required
 *  indent.
 * @file wrap-span-types.ts
 */

/** Source span of one wrapped paragraph plus its required indent. */
export type WrapSpan = {
  endLine: number,
  expected: number,
  startLine: number,
}
