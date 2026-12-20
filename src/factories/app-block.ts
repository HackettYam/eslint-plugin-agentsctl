/**
 * Implement `appBlock(files, options)`, the only mechanism that applies rules. Each scope
 *  declares one block: parser, globals, TypeScript resolver, plugins and `{ preset, extras }`.
 *  A dialect scope declares `language` (+ `languageOptions`) instead of a parser — mutually
 *  exclusive by guard; without either the block is a pure scope overlay (rules only, inheriting
 *  parser and settings from the parent flat-config entry). `parser: 'projectService'` aliases
 *  parserOptions projectService. The block builders live in `app-block-entries.ts` and the
 *  declarative option surface in `app-block-options.ts` (both sibling modules of this factory).
 * @file app-block.ts
 */

import type { Linter } from 'eslint'

import {
  codeBlock,
  dialectBlock,
  overlayBlock,
} from './app-block-entries.js'
import type { AppBlockOptions } from './app-block-options.js'

/**
 * Build the flat-config block for one scope by its declared option shape: a dialect scope
 *  emits the `language` block, a scope without a parser the pure overlay and a parser scope
 *  the code block with resolver settings.
 * @param files The file scope patterns the block applies to.
 * @param options The option surface declared by the scope block.
 * @returns The flat-config block entry for the scope.
 */
export const appBlock = (files: string[], options: AppBlockOptions): Linter.Config => {
  const dialectScoped = options.language !== undefined
  const withoutParser = options.parser === undefined

  if (dialectScoped) {
    return dialectBlock(files, options)
  }

  if (withoutParser) {
    return overlayBlock(files, options)
  }

  return codeBlock(files, options)
}

export type { AppBlockOptions, AppBlockParser } from './app-block-options.js'
