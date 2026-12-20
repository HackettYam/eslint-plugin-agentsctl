/**
 * Language evidence: each function answers one independent question about the Spanish
 *  hypothesis (punctuation, accents, morphology, content words and function-word dominance).
 *  The decision composes the answers instead of hiding them in one dense conditional.
 * @file language-evidence.ts
 */

import {
  isGreaterThan,
  isGreaterThanOrEquals,
  isLessThanOrEquals,
} from '../predicates.js'

import {
  MIN_PROSE_TOKENS,
  MIN_SPANISH_WORDS,
  SHORT_TOKEN_CEILING,
} from './language-constants.js'
import type { LanguageSignal } from './language-types.js'

/**
 * Checks whether the comment contains Spanish question/exclamation marks.
 * @param text Comment body whose language is being classified.
 * @returns True when the punctuation itself is Spanish.
 */
function hasSpanishPunctuation(text: string): boolean {
  return (/[¿¡]/u).test(text)
}

/**
 * Checks accent evidence against the surrounding prose context.
 * @param signal Counts collected from the comment body.
 * @param tokenCount Number of prose tokens in the comment.
 * @returns True when accents are supported by Spanish words or a short text.
 */
function hasAccentEvidence(signal: LanguageSignal, tokenCount: number): boolean {
  const hasSpanishStopword = isGreaterThanOrEquals(signal.spanishStopwords, 1)
  const hasSpanishWord = isGreaterThanOrEquals(signal.spanishWords, 1)
  const isShortText = isLessThanOrEquals(tokenCount, SHORT_TOKEN_CEILING)
  const hasSupport = hasSpanishStopword || hasSpanishWord || isShortText

  return isGreaterThanOrEquals(signal.accentedTokens, 1) && hasSupport
}

/**
 * Checks morphology evidence against Spanish content words.
 * @param signal Counts collected from the comment body.
 * @returns True when Spanish suffixes appear beside Spanish vocabulary.
 */
function hasMorphologyEvidence(signal: LanguageSignal): boolean {
  const hasSpanishWord = isGreaterThanOrEquals(signal.spanishWords, 1)

  return isGreaterThanOrEquals(signal.morphologyTokens, 1) && hasSpanishWord
}

/**
 * Checks whether the comment has enough Spanish content words on its own.
 * @param signal Counts collected from the comment body.
 * @returns True when two Spanish words appear, or one in an English-free text.
 */
function hasLexicalEvidence(signal: LanguageSignal): boolean {
  const { englishStopwords, spanishWords } = signal
  const hasTwoWords = isGreaterThanOrEquals(spanishWords, MIN_SPANISH_WORDS)
  const hasIsolatedWord = isGreaterThanOrEquals(spanishWords, 1) && englishStopwords === 0

  return hasTwoWords || hasIsolatedWord
}

/**
 * Checks whether Spanish function words dominate the English hypothesis.
 * @param signal Counts collected from the comment body.
 * @param tokenCount Number of prose tokens in the comment.
 * @returns True when Spanish function words win and the text is long enough.
 */
function hasStopwordEvidence(signal: LanguageSignal, tokenCount: number): boolean {
  const { spanishStopwords } = signal
  const dominatesEnglish = isGreaterThan(spanishStopwords, signal.englishStopwords)
  const hasSpanishStopword = isGreaterThanOrEquals(spanishStopwords, 1)
  const isLongEnough = isGreaterThanOrEquals(tokenCount, MIN_PROSE_TOKENS)

  return dominatesEnglish && hasSpanishStopword && isLongEnough
}

export {
  hasAccentEvidence,
  hasLexicalEvidence,
  hasMorphologyEvidence,
  hasSpanishPunctuation,
  hasStopwordEvidence,
}
