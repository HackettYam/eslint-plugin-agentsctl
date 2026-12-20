/**
 * Language detection entry point: combines punctuation, accent, morphology, content-word and
 *  function-word evidence into one decision. JSDoc tag names and parameter subjects are
 *  structural, so they are removed before scoring; only the prose descriptions count.
 * @file language.ts
 */

import { NAMED_TAG, TAG } from './language-constants.js'
import {
  hasAccentEvidence,
  hasLexicalEvidence,
  hasMorphologyEvidence,
  hasSpanishPunctuation,
  hasStopwordEvidence,
} from './language-evidence.js'
import { languageSignal, proseTokens } from './language-tokens.js'

/**
 * Removes JSDoc tag structure while keeping the prose descriptions.
 * @param text Comment body whose language is being classified.
 * @returns Text with tags and tag subjects replaced by spaces.
 */
function stripJsdocStructure(text: string): string {
  return text.replaceAll(NAMED_TAG, ' ').replaceAll(TAG, ' ')
}

/**
 * Decides whether a comment body is written in Spanish.
 * @param text Comment body whose language is being classified.
 * @returns True when the combined signals identify Spanish prose.
 */
function isSpanishComment(text: string): boolean {
  const prose = stripJsdocStructure(text)
  const signal = languageSignal(prose)
  const { length: tokenCount } = proseTokens(prose)
  if (hasSpanishPunctuation(prose)) return true
  if (hasAccentEvidence(signal, tokenCount)) return true
  if (hasMorphologyEvidence(signal)) return true
  if (hasLexicalEvidence(signal)) return true
  if (hasStopwordEvidence(signal, tokenCount)) return true

  return false
}

export {
  isSpanishComment,
  languageSignal,
  proseTokens,
  stripJsdocStructure,
}
