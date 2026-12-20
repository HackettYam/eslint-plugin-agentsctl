/**
 * Tag token rewrite of the comment mutation fixers of the ported `eslint-plugin-jsdoc`
 *  rules: the vendor `changeTag` port at the single-tokens-object call shape (the tag
 *  source lines carry the merged tokens on the first line).
 * @file jsdoc-model-fix-tag-change.ts
 */

import type { JsdocTagWithInline } from '@es-joy/jsdoccomment'
import type { Tokens } from 'comment-parser'

/**
 * Merges token changes into a tag's first source line (the vendor `changeTag` port: the
 *  callers pass one tokens object, so only the first line receives the merge).
 * @param tag Tag whose first source line is rewritten.
 * @param tokens Token changes merged into the first line tokens.
 */
export const changeTagFirstLine = (
  tag: JsdocTagWithInline,
  tokens: Partial<Tokens>,
): void => {
  const firstSource = tag.source.at(0)
  if (!firstSource) {
    return
  }

  firstSource.tokens = {
    ...firstSource.tokens,
    ...tokens,
  }
}
