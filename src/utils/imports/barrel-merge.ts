/**
 * Merges the requested specifiers into an existing barrel import in alphabetical order and
 *  computes the specifier that decides merge versus insertion. The barrel location comes from
 *  the consumer options (`predicateBarrel`); with no barrel declared the fix yields nothing
 *  (the rule reports without the import autofix).
 * @file barrel-merge.ts
 */

import type { Rule, SourceCode } from 'eslint'

import {
  isGreaterThan,
  isNull,
  isUndefined,
} from '../predicates.js'

import { insertImportFix } from './barrel-insert.js'
import {
  type ImportPlan,
  type ImportShape,
  type MergePlan,
  type UtilsImportFixArgs,
} from './barrel-shape.js'
import { utilsSpecifierFor } from './barrel-spec.js'
import { sortAsc, sourceValueOf } from './barrel-walk.js'

const isUtilsImport = (stmt: Rule.Node, specifier: string): boolean => (
  stmt.type === 'ImportDeclaration' && sourceValueOf(stmt) === specifier
)

const utilsImportOf = (sourceCode: SourceCode, spec: string): (Rule.Node & ImportShape) | null => {
  const { ast } = sourceCode
  const body = ast.body as Rule.Node[]
  const found = body.find((stmt) => isUtilsImport(stmt, spec))

  return (found as (Rule.Node & ImportShape) | undefined) ?? null
}

/**
 * Builds the merge fix that appends the missing specifiers to an existing barrel import, sorted
 *  alphabetically.
 * @param fixer Rule fixer applied to replace the existing import declaration.
 * @param existing Existing import declaration with its import kind, range and local specifier
 *  names.
 * @param plan Merge plan carrying the barrel specifier and the wanted specifier names.
 * @returns Fixes that rewrite the import, or an empty list when it is type-only or already
 *  complete.
 */
const mergeFixOf = (
  fixer: Rule.RuleFixer,
  existing: Rule.Node & ImportShape,
  plan: MergePlan,
): Rule.Fix[] => {
  const { importKind } = existing
  const isTypeOnly = !isUndefined(importKind) && importKind !== 'value'
  if (isTypeOnly) return []
  const imported = existing.specifiers.map((entry) => entry.local.name)
  const missing = plan.wanted.filter((name) => !imported.includes(name))
  const hasMissing = isGreaterThan(missing.length, 0)
  if (!hasMissing) return []
  const merged = [...imported, ...missing].sort(sortAsc)

  return [fixer.replaceText(existing, `import { ${merged.join(', ')} } from '${plan.spec}'`)]
}

/**
 * Merges the wanted specifiers into the existing barrel import or adds the import.
 * @param root0 Named arguments (context, fixer, barrel and names).
 * @param root0.barrel Barrel location the consumer declared, or `null` when unset.
 * @param root0.context Rule context that provides the filename and source code.
 * @param root0.fixer Fixer used to rewrite or insert the import declaration.
 * @param root0.names Specifier names that the file still has to import.
 * @returns Fixes that complete the barrel import, empty when nothing is missing or the barrel
 *  is undeclared.
 */
const utilsImportFix = (root0: UtilsImportFixArgs): Rule.Fix[] => {
  const {
    barrel,
    context,
    fixer,
    names,
  } = root0
  const isUndeclared = isNull(barrel)
  if (isUndeclared) return []
  const spec = utilsSpecifierFor(context.filename, barrel)
  const wanted = [...names].sort(sortAsc)
  const existing = utilsImportOf(context.sourceCode, spec)
  if (existing) {
    return mergeFixOf(
      fixer,
      existing,
      { spec, wanted },
    )
  }
  const plan: ImportPlan = {
    spec,
    text: `import { ${wanted.join(', ')} } from '${spec}'`,
  }

  return insertImportFix(
    fixer,
    context.sourceCode,
    plan,
  )
}

export { utilsImportFix }
