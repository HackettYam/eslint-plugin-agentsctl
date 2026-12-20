/**
 * Mechanics of `merge-destructuring`: module surface consumed by the rule — a run of
 *  consecutive declarations destructured from the SAME source object (kind plus identifier) and
 *  the merge plan (range to replace plus merged properties without duplicates). The mechanics
 *  tree lives split by family across the siblings (shapes in `merge-run-shape`, prop extraction
 *  in `merge-run-props`, run continuity in `merge-run-continuity`, merge plan in
 *  `merge-run-plan`, run guard in `merge-run-check`). Patterns holding a RestElement, type
 *  annotations or duplicated props cut the run (no fix). Consumers keep the original import
 *  path.
 * @file merge-run.ts
 */

export { checkRun } from './merge-run-check.js'
