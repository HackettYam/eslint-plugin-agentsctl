/**
 * Composition guard: the ESLint composition file (`eslint.config.ts`) allows NO blocks with
 *  inline `rules` — every rule is declared ONLY through `appBlock(files, { preset, extras })`
 *  with its scope, and deviations live justified in `appExtras` (platform-preset.ts). The shape
 *  and the key guard live in `utils/declarations/inline-rules.ts`, and the call walk in
 *  `utils/declarations/inline-rules-check.ts`.
 * @file no-inline-rules.ts
 */

import type { Rule } from 'eslint'

import { reportInlineRules } from '../utils/declarations/inline-rules-check.js'

export const noInlineRules: Rule.RuleModule = {
  create(context) {
    return {
      CallExpression: (node) => reportInlineRules(context, node),
    }
  },
  meta: {
    docs: { description: 'ESLint composition declares rules only via appBlock scopes.' },
    messages: { inlineRules: 'Inline `rules` block forbidden: declare through appBlock(files, { preset, extras }) with scope and justification.' },
    schema: [],
    type: 'problem',
  },
}
