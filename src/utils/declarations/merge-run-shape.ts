/**
 * Shapes of the merge-destructuring mechanics (a run of consecutive declarations destructured
 *  from the SAME source object): destructured declarator of the run, minimal
 *  VariableDeclaration shape (plus range for the fix) and prop of the destructured pattern.
 *  Consumers: `merge-run-props`, `merge-run-continuity`, `merge-run-plan` and
 *  `merge-run-check`; the rule-facing surface lives on the original path
 *  `utils/declarations/merge-run.ts`.
 * @file merge-run-shape.ts
 */

/** Destructured declarator of the run (minimal shape). */
type DestructureDeclarator = {
  id?: { properties?: unknown, type?: unknown } | undefined,
  init?: { name?: string, type?: unknown } | undefined,
  typeAnnotation?: unknown,
}

/** Minimal VariableDeclaration shape (plus range for the fix). */
type DeclarationShape = {
  declarations?: unknown,
  kind?: string | undefined,
  range?: [number, number] | undefined,
}

/** Prop of the destructured pattern: canonical key plus source text. */
type PropertyEntry = {
  key: string,
  text: string,
}

export type {
  DeclarationShape,
  DestructureDeclarator,
  PropertyEntry,
}
