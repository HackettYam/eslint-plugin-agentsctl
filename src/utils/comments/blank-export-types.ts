/**
 * Type shapes of the flat `Program` statement classifiers: the statement node the
 *  blank-line and exports-footer rules read.
 * @file blank-export-types.ts
 */

/** Describe a `Program` body statement with its `type` tag and nullable start/end locations. */
export type ProgramStatementNode = {
  loc?: {
    end: { line: number },
    start: { line: number },
  } | null | undefined,
  type: string,
}
