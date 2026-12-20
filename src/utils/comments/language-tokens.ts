/**
 * Comment tokenizer: strips inline code and URLs, emits lowercase prose tokens and counts the
 *  independent Spanish/English signals that drive the language decision.
 * @file language-tokens.ts
 */

import {
  ENGLISH_LOANWORDS,
  ENGLISH_STOPWORDS,
  SPANISH_STOPWORDS,
  SPANISH_WORDS,
} from './language-data.js'
import {
  CODE_SPAN,
  SPANISH_ACCENTS,
  SPANISH_MORPHOLOGY,
  URL,
  WORD,
} from './language-patterns.js'
import type { LanguageSignal } from './language-types.js'

/**
 * Tokenizes prose while dropping inline code and URLs.
 * @param text Comment body whose language is being classified.
 * @returns Lowercase word tokens that carry prose evidence.
 */
function proseTokens(text: string): string[] {
  const prose = text.replaceAll(CODE_SPAN, ' ').replaceAll(URL, ' ')

  return (prose.match(WORD) ?? []).map((token) => token.toLowerCase())
}

/**
 * Checks whether a token is a normal word rather than an acronym.
 * @param token Lowercase token produced by the prose tokenizer.
 * @returns True when the token is not written entirely in uppercase.
 */
function isNotAcronym(token: string): boolean {
  return token !== token.toUpperCase()
}

/**
 * Counts the distinct tokens that belong to a vocabulary set.
 * @param tokens Prose tokens to scan.
 * @param vocabulary Set of words that count as matches.
 * @returns Number of distinct tokens present in the vocabulary.
 */
function countMatching(tokens: string[], vocabulary: Set<string>): number {
  return new Set(tokens.filter((token) => vocabulary.has(token))).size
}

/**
 * Counts the tokens accepted by a predicate.
 * @param tokens Prose tokens to scan.
 * @param predicate Test applied to each token.
 * @returns Number of tokens accepted by the predicate.
 */
function countWhere(tokens: string[], predicate: (token: string) => boolean): number {
  return tokens.filter(predicate).length
}

/**
 * Collects the independent language signals used by the detector.
 * @param text Comment body whose language is being classified.
 * @returns Counts for function words, content words and Spanish morphology.
 */
function languageSignal(text: string): LanguageSignal {
  const tokens = proseTokens(text)
  const proseWithoutAcronyms = tokens.filter((token) => isNotAcronym(token))
  const spanishStopwords = countMatching(proseWithoutAcronyms, SPANISH_STOPWORDS)
  const englishStopwords = countMatching(proseWithoutAcronyms, ENGLISH_STOPWORDS)
  const spanishWords = countMatching(proseWithoutAcronyms, SPANISH_WORDS)
  const accentedTokens = countWhere(tokens, (token) => (
    SPANISH_ACCENTS.test(token) && !ENGLISH_LOANWORDS.has(token)
  ))
  const morphologyTokens = countWhere(tokens, (token) => (
    SPANISH_MORPHOLOGY.test(token)
  ))

  return {
    accentedTokens,
    englishStopwords,
    morphologyTokens,
    spanishStopwords,
    spanishWords,
  }
}

export { languageSignal, proseTokens }
