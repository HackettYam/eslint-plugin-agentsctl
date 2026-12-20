/**
 * Type shapes of the param fix family: the signature rewrite a param produces and the fixer
 *  factory the rule composes.
 * @file fix-param-types.ts
 */

/** Pairs the declaration to insert with the range and replacement of the signature param. */
export type ParamRewrite = {
  declaration: string,
  range: [number, number],
  replacement: string,
}
