/**
 * Comment collection for the ported `eslint-plugin-jsdoc` rules: every JSDoc block of the
 *  file is parsed ONCE per lint pass through the vendor tokenizer (`parseComment`, which
 *  wraps `comment-parser` and adds the inline tags) and the entries are cached per source
 *  code object, so the ported rules (access, names and types families) share a single parse
 *  instead of the vendor per-rule re-parse. The constants live in `jsdoc-model-constants.ts`.
 * @file jsdoc-model-cache.ts
 */

import { parseComment } from '@es-joy/jsdoccomment'
import type { SourceCode } from 'eslint'

import { ENTRIES_BY_SOURCE, JSDOC_OPENER_PATTERN } from './jsdoc-model-constants.js'
import { asJsdocComment, type JsdocEntry } from './jsdoc-model-types.js'

/**
 * Gathers the parsed JSDoc entries of one file, parsing each block comment once per source
 *  code object and caching the result for the other ported rules of the same pass.
 * @param sourceCode Source code of the lint pass whose comments are collected.
 * @returns Parsed entries in comment order, each with its block and comment node.
 */
export const readJsdocBlocks = (sourceCode: SourceCode): JsdocEntry[] => {
  const cached = ENTRIES_BY_SOURCE.get(sourceCode)
  if (cached) return cached

  const entries: JsdocEntry[] = []
  for (const comment of sourceCode.getAllComments()) {
    const isBlockComment = comment.type === 'Block'
    if (!isBlockComment) continue

    const hasJsdocOpener = JSDOC_OPENER_PATTERN.test(sourceCode.getText(comment))
    if (!hasJsdocOpener) continue

    const node = asJsdocComment(comment)
    entries.push({
      block: parseComment(node),
      comment: node,
      text: sourceCode.text,
    })
  }

  ENTRIES_BY_SOURCE.set(sourceCode, entries)

  return entries
}
