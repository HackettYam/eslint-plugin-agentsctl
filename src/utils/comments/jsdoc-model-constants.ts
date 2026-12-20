/**
 * Constants of the shared `jsdoc-model` family: the per-file entry cache and the block-comment
 *  opener gate the collector reads (the vendor skip condition) — the values the
 *  `jsdoc-model-cache` module consumes.
 * @file jsdoc-model-constants.ts
 */

import type { SourceCode } from 'eslint'

import type { JsdocEntry } from './jsdoc-model-types.js'

/** Parsed entries of one file, keyed by the source code object of the lint pass. */
export const ENTRIES_BY_SOURCE = new WeakMap<SourceCode, JsdocEntry[]>()

/** Block comments are accepted only when whitespace follows the opener (the vendor gate). */
export const JSDOC_OPENER_PATTERN = /^\/\*\*\s/

/** Opening delimiter that marks a JSDoc block the closer keep decision reads. */
export const JSDOC_OPENER_DELIMITER = '/**'

/** Minimum tag count for a first-line tag removal to keep the opening delimiter. */
export const MIN_TAGS_FOR_DELIMITER_KEEP = 2

/** Vendor comment-finding settings at the composed house defaults (no `settings.jsdoc`). */
export const JSDOC_PARSER_SETTINGS = {
  /** Maximum empty lines between the comment and its subject (vendor default `1`). */
  maxLines: 1,

  /** Minimum empty lines between the comment and its subject (vendor default `0`). */
  minLines: 0,

  /** Parser mode of the ported rules (the vendor default). */
  mode: 'typescript' as const,
} as const
