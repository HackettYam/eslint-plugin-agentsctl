/**
 * Shapes of the merge plan (mechanics of `merge-destructuring`): the run anchor, the merge
 *  plan and the input bundles the walk threads. The declaration shapes live in
 *  `merge-run-shape.ts`.
 * @file merge-run-plan-types.ts
 */

import type { Rule } from 'eslint'

import type { PropertyEntry } from './merge-run-shape.js'

/** Run anchor: kind plus source name (identifier). */
type RunAnchor = {
  kind: string,
  sourceName: string,
}

/** Merge plan: range to replace plus merged properties. */
type MergePlan = {
  properties: readonly PropertyEntry[],
  range: [number, number],
}

/** Inputs of one run check (a param bundle of at most 3). */
type RunCheckInputs = {
  anchor: RunAnchor,
  body: readonly unknown[],
  node: Rule.Node,
}

/** Inputs of the continuous declaration walk. */
type RunContinuation = {
  anchor: RunAnchor,
  declaration: unknown,
  previousEnd: number | undefined,
}

export type {
  MergePlan,
  RunAnchor,
  RunCheckInputs,
  RunContinuation,
}
