/**
 * Bad-block constants of `agentsctl/jsdoc-form`: the opener shapes and the directive tag set
 *  the bad-block check reads, verbatim from the `jsdoc/no-bad-blocks` rule it replaces — one
 *  or three-plus asterisks openers, the ESLint directive exemption and the opener length the
 *  normalized parse splices around.
 * @file jsdoc-form-bad-block-constants.ts
 */

/** A plain `/*` opener: JSDoc-shaped only when followed by a second asterisk. */
export const COMMENT_PLAIN_OPENER = /^\/\*(?!\*)/

/** An opener with three or more asterisks (`/***`). */
export const COMMENT_EXTRA_ASTERISK_OPENER = /^\/\*{3,}/

/** Length of the `/*` opener the normalized bad-block parse keeps in front. */
export const PLAIN_OPENER_LENGTH = 2

/** Opener state of a non-JSDoc block comment: the normalized parse slice and fix shape. */
export type BadBlockOpenerState = {
  /** Whether the opener carries three-plus asterisks (the fix drops them all). */
  extraAsterisks: boolean,

  /** Index where the comment body starts after the normalized opener. */
  sliceIndex: number,
}

/** Tags the bad-block check never reports (TypeScript and LibreJS directives). */
export const BAD_BLOCK_IGNORED_TAGS: readonly string[] = [
  'ts-check',
  'ts-expect-error',
  'ts-ignore',
  'ts-nocheck',
  'license',
  'license-end',
  'licstart',
  'licend',
  'source',
]
