/**
 * Inserts the project barrel import (the helpers entry the consumer declares) at the
 *  alphabetically correct spot of its group, falling back to the walk insertion point.
 * @file barrel-insert.ts
 */

import type { Rule, SourceCode } from 'eslint'

import { isLessThan } from '../predicates.js'

import { type ImportPlan } from './barrel-shape.js'
import {
  importsOf,
  sortAsc,
  sourceValueOf,
  topOffsetOf,
} from './barrel-walk.js'

const groupOf = (sourceCode: SourceCode, prefix: string): Rule.Node[] => (
  importsOf(sourceCode).filter((imp) => sourceValueOf(imp).startsWith(prefix))
)

const beforeFirstOf = (
  fixer: Rule.RuleFixer,
  group: Rule.Node[],
  text: string,
): Rule.Fix | null => {
  const [first] = group
  if (!first) return null

  return fixer.insertTextBefore(first, text)
}

const afterLastOf = (
  fixer: Rule.RuleFixer,
  group: Rule.Node[],
  text: string,
): Rule.Fix | null => {
  const last = group.at(-1)
  if (!last) return null

  return fixer.insertTextAfter(last, text)
}

/**
 * Inserts the barrel import before the first greater specifier of the parent group, or after the
 *  last import.
 * @param fixer Rule fixer used to insert or replace text in the file.
 * @param group Sibling imports that form the parent group where the new import belongs.
 * @param plan Import plan holding the barrel specifier and the full import line.
 * @returns Fix that inserts the new import at its ordered position.
 */
const orderedFixIn = (
  fixer: Rule.RuleFixer,
  group: Rule.Node[],
  plan: ImportPlan,
): Rule.Fix | null => {
  const firstGreater = group.find((imp) => isLessThan(sortAsc(plan.spec, sourceValueOf(imp)), 0))
  if (firstGreater) return fixer.insertTextBefore(firstGreater, `${plan.text}\n`)

  return afterLastOf(
    fixer,
    group,
    `\n${plan.text}`,
  )
}

/**
 * Inserts the new barrel import at its ordered slot inside the target group.
 * @param fixer Fixer used to insert or replace text in the file.
 * @param sourceCode Source code whose imports define the insertion groups.
 * @param plan Import plan with the barrel specifier and full import text.
 * @returns Fix list placing the import in the parent, sibling, external or top group.
 */
const insertImportFix = (
  fixer: Rule.RuleFixer,
  sourceCode: SourceCode,
  plan: ImportPlan,
): Rule.Fix[] => {
  const parentFix = orderedFixIn(
    fixer,
    groupOf(sourceCode, '..'),
    plan,
  )
  if (parentFix) return [parentFix]
  const siblingFix = beforeFirstOf(
    fixer,
    groupOf(sourceCode, './'),
    `${plan.text}\n\n`,
  )
  if (siblingFix) return [siblingFix]
  const lastFix = afterLastOf(
    fixer,
    importsOf(sourceCode),
    `\n\n${plan.text}`,
  )
  if (lastFix) return [lastFix]

  return [fixer.insertTextBeforeRange(topOffsetOf(sourceCode), `${plan.text}\n\n`)]
}

export { insertImportFix }
