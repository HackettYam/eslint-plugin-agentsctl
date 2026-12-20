/**
 * GCC template-name parsing of the `agentsctl/jsdoc-names` check, ported from the
 *  `eslint-plugin-jsdoc` utils: the top-level comma split and the template entry name and
 *  default extraction (replaced by index scans, since the vendor regexes backtrack
 *  superlinearly).
 * @file jsdoc-names-template-paths.ts
 */

import type { Spec } from 'comment-parser'

import { isEquals, isLessThan } from '../predicates.js'

import type { TemplateEntryParts } from './jsdoc-names-template-types.js'

/**
 * Advances the nesting depth of one template-name character: the bracket characters open
 *  and close the type-expression nesting (the vendor comma-split depth state).
 * @param depth Nesting depth before the character.
 * @param char Template-name character being scanned.
 * @returns The nesting depth after the character.
 */
const advanceNestingDepth = (depth: number, char: string): number => {
  const opensNesting = char === '<' || char === '{' || char === '('
  const closesNesting = char === '>' || char === '}' || char === ')'
  if (opensNesting) {
    return depth + 1
  }

  if (closesNesting) {
    return Math.max(0, depth - 1)
  }

  return depth
}

/**
 * Splits one template entry into its name and default type (the vendor name and default
 *  replacements: the optional default clause after the first `=`, with the optional
 *  brackets stripped on both sides).
 * @param entry Template entry text.
 * @returns The entry name and its default type, empty when the entry carries none.
 */
const extractTemplateEntryParts = (entry: string): TemplateEntryParts => {
  const equalsIndex = entry.indexOf('=')
  const isDefaultCarrying = !isLessThan(equalsIndex, 0)
  if (!isDefaultCarrying) {
    return {
      defaultType: '',
      name: entry,
    }
  }

  const beforeEquals = entry.slice(0, equalsIndex)
  const withoutBracket = beforeEquals.startsWith('[') ? beforeEquals.slice(1) : beforeEquals

  return {
    defaultType: (
      entry.slice(equalsIndex + 1).replace(/\]?$/u, '')
        .trim()
    ),
    name: withoutBracket.trimEnd(),
  }
}

/**
 * Splits a `@template` tag's names on commas that separate template entries, ignoring commas
 *  nested within a type expression (the vendor `splitTopLevelCommas`; square brackets are
 *  deliberately not counted, since `[...]` is the optional/default wrapper).
 * @param value Template name text.
 * @returns Comma-separated entries at the top nesting level.
 */
const splitTopLevelCommas = (value: string): string[] => {
  const parts: string[] = []
  let depth = 0
  let current = ''
  for (const char of value) {
    depth = advanceNestingDepth(depth, char)
    const isTopComma = char === ',' && isEquals(depth, 0)
    if (isTopComma) {
      parts.push(current)
      current = ''
    } else {
      current += char
    }
  }

  parts.push(current)

  return parts
}

/**
 * Parses GCC generic/template names of a `@template` tag (the vendor
 *  `parseClosureTemplateTag`): the entry names with any default stripped.
 * @param tag Template tag whose name carries the entries.
 * @returns Template entry names in documented order.
 */
export const parseClosureTemplateTag = (tag: Spec): string[] => {
  return splitTopLevelCommas(tag.name).map((entry) => {
    return extractTemplateEntryParts(entry.trim()).name
  })
}

/**
 * Gets the default types of GCC generic/template types (the vendor
 *  `getClosureTemplateTagDefaults`), e.g. `T[]` for `@template [U=T[]]`.
 * @param tag Template tag whose name carries the entries.
 * @returns Non-empty default types of the entries, in documented order.
 */
export const getClosureTemplateTagDefaults = (tag: Spec): string[] => {
  return (
    splitTopLevelCommas(tag.name)
      .map((entry) => {
        return extractTemplateEntryParts(entry.trim()).defaultType
      })
      .filter(Boolean)
  )
}
