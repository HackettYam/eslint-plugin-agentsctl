/**
 * JSDoc prose checks: normalize a description for placeholder matching, count the words that
 *  actually carry domain meaning and decide whether the text is a generic stub. The checks are
 *  shared by the rule and its focused unit tests.
 * @file jsdoc-prose.ts
 */

import {
  CONTENT_STOPWORDS,
  GENERIC_DESCRIPTIONS,
  GENERIC_PATTERNS,
} from './jsdoc-generic.js'

/**
 * Normalizes prose for generic-phrase comparisons.
 * @param text Description text taken from a JSDoc tag or summary.
 * @returns Lowercase, accent-free, punctuation-free prose.
 */
function normalizeDescription(text: string): string {
  return (
    text
      .replaceAll('`', '')
      .replaceAll(/\s+/gu, ' ')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replaceAll(/\p{Diacritic}/gu, '')
      .replaceAll(/[.;:,!?]+$/gu, '')
      .replace(/^(?:the|a|an) /u, '')
      .trim()
  )
}

/**
 * Counts content words while ignoring English function words.
 * @param text Description text taken from a JSDoc tag or summary.
 * @returns Number of words that carry domain meaning.
 */
function contentWordCount(text: string): number {
  const words = text.match(/[A-Za-z][A-Za-z'-]*/gu) ?? []

  return words.filter((word) => !CONTENT_STOPWORDS.has(word.toLowerCase())).length
}

/**
 * Decides whether a description is a placeholder instead of behavior.
 * @param text Description text taken from a JSDoc tag or summary.
 * @returns True when the normalized text belongs to a generic family.
 */
function isFlatDescription(text: string): boolean {
  const normalized = normalizeDescription(text)
  const isBlank = normalized === ''
  if (isBlank) return false
  if (GENERIC_DESCRIPTIONS.has(normalized)) return true

  return GENERIC_PATTERNS.some((pattern) => pattern.test(normalized))
}

export {
  contentWordCount,
  isFlatDescription,
  normalizeDescription,
}
