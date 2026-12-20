/**
 * Token operations of the comment mutation fixers of the ported `eslint-plugin-jsdoc`
 *  rules: the vendor `seedTokens` shape, the tag-field blanking loop, the closing trim and
 *  the spec-line rewiring (`comment-parser` tags carry their own copies of the lines they
 *  sit on, so the block source is rebuilt from the tag copies after a mutation).
 * @file jsdoc-model-fix-tokens.ts
 */

import type { JsdocBlockWithInline } from '@es-joy/jsdoccomment'
import type { Spec, Tokens } from 'comment-parser'

import {
  BLANKABLE_TOKEN_FIELDS,
  CONTENT_KEYS,
} from './jsdoc-model-fix-constants.js'

/**
 * Blanks the tag fields of a token record in place (the vendor blanking loop).
 * @param tokens Token record whose tag fields are cleared.
 */
export const blankTagFields = (tokens: Tokens): void => {
  for (const field of BLANKABLE_TOKEN_FIELDS) {
    tokens[field] = ''
  }
}

/**
 * Seeds a token record with the default shape the vendor `seedTokens` provides.
 * @param tokens Partial token record to seed.
 * @returns Complete token record with empty defaults for the missing fields.
 */
export const seedTokens = (tokens: Partial<Tokens>): Tokens => {
  return {
    delimiter: '',
    description: '',
    end: '',
    lineEnd: '',
    name: '',
    postDelimiter: '',
    postName: '',
    postTag: '',
    postType: '',
    start: '',
    tag: '',
    type: '',
    ...tokens,
  }
}

/**
 * Strips the trailing whitespace the closing delimiter preceded on a token record (the
 *  vendor `withoutClosing`/`moveClosingDelimiter` tail trim).
 * @param tokens Token record whose last content field is trimmed.
 */
export const trimClosingWhitespace = (tokens: Tokens): void => {
  const lastKey = CONTENT_KEYS.find((key) => {
    return tokens[key]
  })
  if (lastKey) {
    tokens[lastKey] = tokens[lastKey].trimEnd()
  }
}

/**
 * Rebuilds the block source lines from the tag line copies (the `comment-parser`
 *  `rewireSpecs` port: tags carry their own copies of the lines they sit on).
 * @param block Block clone the mutation operates over.
 */
export const rewireSpecs = (block: JsdocBlockWithInline): void => {
  const linesByNumber = new Map<number, unknown>()
  for (const spec of block.tags) {
    for (const line of spec.source) {
      linesByNumber.set(line.number, line)
    }
  }

  block.source = block.source.map((line) => {
    return linesByNumber.get(line.number) ?? line
  }) as JsdocBlockWithInline['source']
}

/**
 * Merges token changes into every source line of a tag (the vendor `changeTag` port).
 * @param tag Tag whose source tokens receive the changes.
 * @param tokens Token changes per source line index of the tag.
 */
export const changeTagTokens = (
  tag: Spec,
  tokens: Array<Partial<Tokens>>,
): void => {
  for (const [idx, src] of tag.source.entries()) {
    src.tokens = {
      ...src.tokens,
      ...tokens[idx],
    }
  }
}

