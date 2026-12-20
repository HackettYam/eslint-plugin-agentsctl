/**
 * Defaults of `no-loose-declarations`: dedicated files by default (constants, contracts and
 *  types live in the dedicated files of the family), and the rule compiles them into glob
 *  patterns of exempt files. Consumer: the `rules/no-loose-declarations.ts` rule through the
 *  original path `utils/declarations/loose.ts`.
 * @file loose-defaults.ts
 */

/** Default dedicated files: constants, contracts and type declarations. */
const DEFAULT_PATTERNS = [
  '**/constants.ts',
  '**/*-constants.ts',
  '**/types.ts',
  '**/*-types.ts',
  '**/*-type.ts',
  '**/contract.ts',
  '**/contracts.ts',
  '**/*-contract.ts',
  '**/*-contracts.ts',
  '**/contracts/**',
  /*
   * File-route contracts (TanStack Router): `export const Route` is the
   *  API the framework scans, not a stray constant.
   */
  '**/routes/**',
  // Dedicated copy/prompt modules: one constant contract per family.
  '**/*-copy.ts',
  '**/*-prompt.ts',
  '**/i18n/**',
]

export { DEFAULT_PATTERNS }
