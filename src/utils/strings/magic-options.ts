/**
 * Describes the options schema of `no-magic-string` (magic family; the config DERIVED from
 *  these options, with compiled regexes and sets, lives in `utils/strings/magic.ts`).
 * @file magic-options.ts
 */

export type NoMagicStringOptions = {
  allow?: string[],
  ignoreCalls?: string[],
  ignoreFilePatterns?: string[],
  minLength?: number,
}
