/**
 * Defines the minimal import declaration shape plus the new-import and merge plans shared by
 *  the barrel fixer mechanics.
 * @file barrel-shape.ts
 */

import type { Rule } from 'eslint'

import type { PredicateBarrel } from './barrel-spec.js'

/**
 * Models a loose-walk `ImportDeclaration` with its import kind, text range, source value and local
 *  specifier names.
 */
type ImportShape = {
  importKind?: string,
  range: [number, number],
  source: { value?: unknown },
  specifiers: Array<{ local: { name: string } }>,
}

/** Pairs the barrel specifier with the complete import line the fixer inserts. */
type ImportPlan = { spec: string, text: string }

/** Pairs the barrel specifier with the specifier names the caller wants merged. */
type MergePlan = { spec: string, wanted: readonly string[] }

/** Named arguments of the barrel import fixer (barrel, context, fixer and names). */
type UtilsImportFixArgs = {
  /** Barrel location the consumer declared, or null when unset. */
  barrel: PredicateBarrel | null,

  /** Rule context that provides the filename and source code. */
  context: Rule.RuleContext,

  /** Fixer used to rewrite or insert the import declaration. */
  fixer: Rule.RuleFixer,

  /** Specifier names that the file still has to import. */
  names: readonly string[],
}

export type {
  ImportPlan,
  ImportShape,
  MergePlan,
  UtilsImportFixArgs,
}
