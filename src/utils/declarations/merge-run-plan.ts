/**
 * Merge plan of `merge-destructuring`: run anchor (kind plus the source name of the
 *  identifier), the `[start, end]` range to replace, the complete plan (more than 1
 *  declaration, mergeable props, range) and the merged pattern text (inline up to 3 props; 4+
 *  go multiline with a trailing comma and cascading indent). Consumer: `merge-run-check`, while
 *  the rule-facing surface lives on the original path `utils/declarations/merge-run.ts`.
 * @file merge-run-plan.ts
 */

import type { Rule } from 'eslint'

import {
  isGreaterThan,
  isLessThanOrEquals,
  isNull,
  isString,
  isUndefined,
} from '../predicates.js'

import { MAX_INLINE_PROPS } from './merge-run-constants.js'
import { collectRun, type RunCheckInputs } from './merge-run-continuity.js'
import type {
  MergePlan,
  RunAnchor,
} from './merge-run-plan-types.js'
import { declaratorOf, propertiesOfRun } from './merge-run-props.js'
import type { PropertyEntry } from './merge-run-shape.js'

/**
 * Run anchor of the node: kind plus source name (identifier).
 * @param node Declaration node whose anchor is derived.
 * @returns Anchor shape, or null when the init is not a named identifier.
 */
const runAnchorOf = (node: Rule.Node): RunAnchor | null => {
  const declarator = declaratorOf(node)
  const sourceName = declarator?.init?.name
  const hasAnchor = !isNull(declarator) && isString(sourceName)
  if (!hasAnchor) return null
  const kind = (node as { kind?: string }).kind ?? ''

  return { kind, sourceName }
}

/**
 * `[start, end]` range of the merge, or null when ranges are missing.
 * @param first First declaration of the merged run.
 * @param last Last declaration of the merged run.
 * @returns Replacement range, or null when an offset is absent.
 */
const rangeSpanOf = (first: Rule.Node, last: Rule.Node): [number, number] | null => {
  const start = first.range?.[0]
  const end = last.range?.[1]
  const hasRange = !isUndefined(start) && !isUndefined(end)
  if (!hasRange) return null

  return [start, end]
}

/**
 * Merge plan (more than 1 declaration, mergeable props, range).
 * @param context ESLint rule context exposing the source text.
 * @param inputs Run check inputs with anchor, body and node.
 * @returns Merge plan, or null when the run cannot merge.
 */
const mergePlanOf = (context: Rule.RuleContext, inputs: RunCheckInputs): MergePlan | null => {
  const { node } = inputs
  const declarations = collectRun(context, inputs)
  const canMerge = isGreaterThan(declarations.length, 1)
  if (!canMerge) return null
  const properties = propertiesOfRun(context, declarations)
  if (!properties) return null
  const last = declarations[declarations.length - 1] as Rule.Node
  const range = rangeSpanOf(node, last)
  if (!range) return null

  return { properties, range }
}

/**
 * Merged pattern text: inline up to 3 props, and 4+ go multiline (one per
 *  line plus trailing comma, cascading indent).
 * @param properties Props collected from the merged run.
 * @returns Source text of the merged object pattern.
 */
const mergedPatternOf = (properties: readonly PropertyEntry[]): string => {
  const texts = properties.map(({ text }) => text)
  const isFlat = isLessThanOrEquals(texts.length, MAX_INLINE_PROPS)
  if (isFlat) return `{ ${texts.join(', ')} }`

  return `{\n  ${texts.map((text) => `${text},`).join('\n  ')}\n}`
}

export {
  mergePlanOf,
  mergedPatternOf,
  runAnchorOf,
}
