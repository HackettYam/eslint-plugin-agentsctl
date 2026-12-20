/**
 * Type shapes of the docblock wrap checker: the block comment the
 *  checker reads.
 * @file docblock-wrap-types.ts
 */

/**
 * Comment shape the checker reads: block comment with its value, its
 *  line position and a `type` discriminator wide enough for the ESLint
 *  report surface. The loc stays optional — the caller skips comments
 *  ESLint could not position.
 */
export type DocblockComment = {
  loc?:
    | null
    | undefined
    | {
      end: { column: number, line: number },
      start: { column: number, line: number },
    },
  type: string,
  value: string,
}
