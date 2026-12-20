/**
 * Language-signal contract shared by the tokenizer, evidence checks and the comment rule. The
 *  shape keeps every independent signal visible so tests can assert why a comment was
 *  classified as Spanish.
 * @file language-types.ts
 */

/** Resolved signals behind a language decision (useful in rule tests). */
type LanguageSignal = {
  /** Number of accented Spanish tokens found in the prose. */
  accentedTokens: number,

  /** Number of English function words found in the prose. */
  englishStopwords: number,

  /** Number of tokens with Spanish morphology found in the prose. */
  morphologyTokens: number,

  /** Number of Spanish function words found in the prose. */
  spanishStopwords: number,

  /** Number of Spanish content words found in the prose. */
  spanishWords: number,
}

export type { LanguageSignal }
