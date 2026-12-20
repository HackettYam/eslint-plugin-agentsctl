/**
 * Type shapes of the `no-magic-string` mechanics: the derived config the rule builds from its
 *  options. The option surface lives in `magic-options.ts`.
 * @file magic-shape.ts
 */

/**
 * Carries the derived config of the rule: compiled allow regexes, exempt call
 *  set and minimum length.
 */
export type NoMagicStringConfig = {
  allowRegExps: RegExp[],
  ignoreCalls: ReadonlySet<string>,
  minLength: number,
}

/** Describes a template element whose cooked text may be any value. */
export type TemplateCooked = {
  value?: {
    cooked?: unknown,
  } | undefined,
}
