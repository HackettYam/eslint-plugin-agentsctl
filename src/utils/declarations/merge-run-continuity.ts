/**
 * Run continuity of `merge-destructuring`: run check inputs (a param bundle of at most 3), the
 *  walk inputs of one continuous declaration, comment detection in the gap (it cuts the run),
 *  the continuity test (same kind, same source identifier, comment-free gap) and the run of
 *  consecutive declarations starting at the node. Consumer: `merge-run-plan`, while the
 *  rule-facing surface lives on the original path `utils/declarations/merge-run.ts`.
 * @file merge-run-continuity.ts
 */

import type { Rule } from 'eslint'

import { isUndefined } from '../predicates.js'

import type {
  RunCheckInputs,
  RunContinuation,
} from './merge-run-plan-types.js'
import { declaratorOf } from './merge-run-props.js'
import type {
  DeclarationShape,
} from './merge-run-shape.js'

/**
 * Any comments in the gap between declarations? (that cuts the run).
 * @param context ESLint rule context exposing the source text.
 * @param end End offset of the previous declaration.
 * @param start Start offset of the next declaration.
 * @returns True when the gap holds a block or line comment.
 */
const hasCommentsBetween = (
  context: Rule.RuleContext,
  end: number,
  start: number,
): boolean => {
  const gap = context.sourceCode.text.slice(end, start)

  return gap.includes('/*') || gap.includes('//')
}

/**
 * Does the declaration continue the anchor run? (same kind, same source,
 *  comment-free gap).
 * @param context ESLint rule context exposing the source text.
 * @param continuation Continuation data of the candidate declaration.
 * @returns True when the declaration extends the run.
 */
const continuesRun = (context: Rule.RuleContext, continuation: RunContinuation): boolean => {
  const {
    anchor,
    declaration,
    previousEnd,
  } = continuation
  const shape = declaration as DeclarationShape
  const isSameKind = shape.kind === anchor.kind
  if (!isSameKind) return false
  const declarator = declaratorOf(declaration)
  const isSameSource = declarator?.init?.name === anchor.sourceName
  if (!isSameSource) return false
  const nextStart = shape.range?.[0]
  const hasGap = !isUndefined(previousEnd) && !isUndefined(nextStart)
  const hasComments = (
    hasGap && hasCommentsBetween(
      context,
      previousEnd,
      nextStart,
    )
  )
  if (hasComments) return false

  return true
}

/**
 * Run of consecutive declarations sharing the same source (starting at
 *  the node).
 * @param context ESLint rule context exposing the source text.
 * @param inputs Run check inputs with anchor, body and node.
 * @returns Declarations that form the mergeable run.
 */
const collectRun = (context: Rule.RuleContext, inputs: RunCheckInputs): readonly Rule.Node[] => {
  const {
    anchor,
    body,
    node,
  } = inputs
  const declarations: Rule.Node[] = [node]
  let previousEnd = node.range?.[1]
  const firstIndex = body.indexOf(node) + 1
  for (const declaration of body.slice(firstIndex)) {
    const continuation = {
      anchor,
      declaration,
      previousEnd,
    }
    const continues = continuesRun(context, continuation)
    if (!continues) break
    const current = declaration as Rule.Node
    declarations.push(current)
    previousEnd = current.range?.[1]
  }

  return declarations
}

export { collectRun }

export type { RunCheckInputs }
