/**
 * Language-detection patterns: the morphology suffixes, accent families and token boundaries
 *  that separate prose evidence from identifiers. The patterns are intentionally small and
 *  linear-time so the lint rule never backtracks on long comment lines.
 * @file language-patterns.ts
 */

/** Spanish suffix families that English technical prose does not share. */
const SPANISH_MORPHOLOGY = /(?:ción|ciones|idad|mente|ando|iendo|ado|ido|ía|ías|aron|ieron|aba|aban|amos|emos|imos)$/u

/** Accented characters that are strong evidence of Spanish prose. */
const SPANISH_ACCENTS = /[áéíóúüñ¿¡]/iu

/** Code spans and URLs are identifiers or data, never prose evidence. */
const CODE_SPAN = /`[^`]*`/gu
const URL = /https?:\/\/\S+/gu
const WORD = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/gu

export {
  CODE_SPAN,
  SPANISH_ACCENTS,
  SPANISH_MORPHOLOGY,
  URL,
  WORD,
}
