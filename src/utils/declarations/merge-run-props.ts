/**
 * Property extraction of `merge-destructuring`: declarator → ObjectPattern → props (canonical
 *  key plus source text), props of ONE declarator (no annotation, no RestElement) and props of
 *  the whole run without duplicates across declarations (the first duplicate cuts the run).
 *  Consumers: `merge-run-continuity` and `merge-run-plan`; the rule-facing surface lives on the
 *  original path `utils/declarations/merge-run.ts`.
 * @file merge-run-props.ts
 */

import type { Rule } from 'eslint'

import type {
  DeclarationShape,
  DestructureDeclarator,
  PropertyEntry,
} from './merge-run-shape.js'

/**
 * Pattern props (`Rule.Node`) of the declarator, or null.
 * @param declarator Declarator whose ObjectPattern is read.
 * @returns Pattern property nodes, or null when no ObjectPattern exists.
 */
const patternPropertiesOf = (declarator: DestructureDeclarator): readonly Rule.Node[] | null => {
  const { id: pattern } = declarator
  const isObjectPattern = pattern?.type === 'ObjectPattern'
  const hasProperties = Array.isArray(pattern?.properties)
  if (!isObjectPattern || !hasProperties) return null

  return pattern.properties as Rule.Node[]
}

/**
 * Declarator of the declaration, or null when it holds several.
 * @param declaration Declaration node that holds the declarators.
 * @returns Single declarator, or null for multi-declarator statements.
 */
const declaratorOf = (declaration: unknown): DestructureDeclarator | null => {
  const shape = declaration as DeclarationShape
  const { declarations } = shape
  const isSingleDeclarator = (
    Array.isArray(declarations) && declarations.length === 1
  )
  if (!isSingleDeclarator) return null

  return declarations[0] as DestructureDeclarator
}

/**
 * Props of ONE declarator: no annotation, no rest, keys plus text.
 * @param context ESLint rule context exposing the source text.
 * @param declarator Declarator whose pattern props are extracted.
 * @returns Extracted properties, or null when the pattern is unsuitable.
 */
const propertiesOf = (
  context: Rule.RuleContext,
  declarator: DestructureDeclarator,
): readonly PropertyEntry[] | null => {
  const hasAnnotation = declarator.typeAnnotation !== undefined
  if (hasAnnotation) return null
  const patternProperties = patternPropertiesOf(declarator)
  if (!patternProperties) return null
  const hasRest = patternProperties.some(
    (property) => property.type === 'RestElement',
  )
  if (hasRest) return null

  return patternProperties.map((property) => {
    const keyNode = (property as { key?: Rule.Node }).key as Rule.Node
    const key = context.sourceCode.getText(keyNode)

    return { key, text: context.sourceCode.getText(property) }
  })
}

/**
 * Adds props without duplicates (the first duplicate cuts the run).
 * @param seen Keys already added by previous declarators.
 * @param entries Accumulator that receives the new entries.
 * @param properties Props of the next declarator in the run.
 * @returns True when every property was unique and appended.
 */
const appendUniqueEntries = (
  seen: Set<string>,
  entries: PropertyEntry[],
  properties: readonly PropertyEntry[],
): boolean => {
  for (const property of properties) {
    const isDuplicate = seen.has(property.key)
    if (isDuplicate) return false
    seen.add(property.key)
    entries.push(property)
  }

  return true
}

/**
 * Props of the whole run: keys without duplicates across declarations.
 * @param context ESLint rule context exposing the source text.
 * @param declarations Declarations that form the mergeable run.
 * @returns Merged properties, or null when a declarator does not qualify.
 */
const propertiesOfRun = (
  context: Rule.RuleContext,
  declarations: readonly unknown[],
): readonly PropertyEntry[] | null => {
  const seen = new Set<string>()
  const entries: PropertyEntry[] = []
  for (const declaration of declarations) {
    const declarator = declaratorOf(declaration)
    if (!declarator) return null
    const ownProperties = propertiesOf(context, declarator)
    if (!ownProperties) return null
    const appended = appendUniqueEntries(
      seen,
      entries,
      ownProperties,
    )
    if (!appended) return null
  }

  return entries
}

export { declaratorOf, propertiesOfRun }
