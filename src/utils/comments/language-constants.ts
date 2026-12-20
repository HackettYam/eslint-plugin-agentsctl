/**
 * Constants of the language detection family: the JSDoc tag patterns that strip structural tag
 *  text before the prose scoring.
 * @file language-constants.ts
 */

/** Names the token ceiling under which accent evidence is accepted (short texts). */
export const SHORT_TOKEN_CEILING = 4

/** Names the Spanish content-word count that confirms lexical evidence on its own. */
export const MIN_SPANISH_WORDS = 2

/** Names the prose-token floor a stopword-dominant decision requires. */
export const MIN_PROSE_TOKENS = 3

/** JSDoc tags whose first token is a parameter/property subject. */
export const NAMED_TAG = /@(?:arg|argument|augments|borrows|callback|const|emits|enum|event|extends|field|fires|func|function|let|listens|member|method|mixes|param|prop|property|requires|template|this|typedef|uses|var)\b(?:\s*\{[^}]*\})?\s*(?:\[[^\]]*\]|\S+)?/gu

/** Any remaining JSDoc tag marker. */
export const TAG = /@[a-z]+/gu
