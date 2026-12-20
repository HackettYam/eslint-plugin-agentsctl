/**
 * Single-line tag rewrite of the comment mutation fixers of the ported
 *  `eslint-plugin-jsdoc` rules (the vendor `setTag` port at the house indent: the comment
 *  start column).
 * @file jsdoc-model-fix-tag-set.ts
 */

import type { JsdocTagWithInline } from '@es-joy/jsdoccomment'
import type { Tokens } from 'comment-parser'

import { seedTokens } from './jsdoc-model-fix-tokens.js'

/**
 * Rewrites a tag down to a single source line (the vendor `setTag` port at the house
 *  indent: the comment start column). The line number is the anchor the vendor reads from
 *  the `tag.line` expando its report machinery writes; the port reads it from the tag's
 *  own first source line.
 * @param tag Tag reduced to one line.
 * @param tokens Token shape of the reduced line.
 * @param indent Indentation string of the comment start.
 */
export const setTagSingleLine = (
  tag: JsdocTagWithInline,
  tokens: Partial<Tokens>,
  indent: string,
): void => {
  const anchorLine = tag.source.at(0)?.number ?? 0

  tag.source = [
    {
      number: anchorLine,
      source: '',
      tokens: seedTokens({
        delimiter: '*',
        postDelimiter: ' ',
        start: `${indent} `,
        tag: `@${tag.tag}`,
        ...tokens,
      }),
    },
  ]
}
