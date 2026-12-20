/**
 * Constants of the comment mutation fixers of the ported `eslint-plugin-jsdoc` rules: the
 *  vendor blanking field list and the content-key order the closing-trim reads.
 * @file jsdoc-model-fix-constants.ts
 */

import type { Tokens } from 'comment-parser'

/** Token fields the blanking operations clear (the vendor blanking list). */
export const BLANKABLE_TOKEN_FIELDS: ReadonlyArray<keyof Tokens> = [
  'postDelimiter',
  'tag',
  'postTag',
  'type',
  'postType',
  'name',
  'postName',
  'description',
]

/** Line content fields read from the last non-empty key (the vendor `contentKeys`). */
export const CONTENT_KEYS: ReadonlyArray<keyof Tokens> = [
  'description',
  'postName',
  'name',
  'postType',
  'type',
  'postTag',
  'tag',
]
