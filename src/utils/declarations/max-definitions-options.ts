/**
 * Schema options of `max-definitions-per-file` (the census family: the definition counter
 *  lives in `utils/declarations/census.ts`).
 * @file max-definitions-options.ts
 */

export type MaxDefinitionsPerFileOptions = {
  /** Cap of module definitions per file (default 5). */
  max?: number,
}
