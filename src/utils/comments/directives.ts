/**
 * Comment directives: tooling comments carry configuration payloads rather than prose, so the
 *  English and quality gates leave them untouched. The match anchors the EXACT directive forms
 *  (`eslint-disable`, `v8 ignore`, `@ts-ignore`, test environments) — a leading family prefix
 *  alone (`eslint.config.ts —`) is prose and must document code. The forms live in
 *  `directives-constants.ts`.
 * @file directives.ts
 */

import { DIRECTIVE_FORMS } from './directives-constants.js'

/**
 * Checks whether a comment is a tooling directive rather than prose.
 * @param text Raw comment body, including its leading marker.
 * @returns True when the comment configures a tool and must stay untouched.
 */
export function isDirectiveComment(text: string): boolean {
  const normalized = text.replace(/^[\s*/]+/u, '').trim()

  return DIRECTIVE_FORMS.some((form) => normalized.startsWith(form))
}
