/**
 * Ban on ESLint directives inside source code: no rule is silenced or reconfigured from a
 *  comment (`eslint-disable*`, `eslint-enable`, inline-config, env). Scope deviations are
 *  declared through `appBlock` and justified `extras` in the composition — silencing a rule is
 *  a platform decision, not a file decision. The text guard and the comment walk live in
 *  `utils/comments/eslint-directive.ts`.
 * @file no-eslint-disable.ts
 */

import type { Rule } from 'eslint'

import { reportEslintDirectives } from '../utils/comments/eslint-directive.js'

export const noEslintDisable: Rule.RuleModule = {
  create(context) {
    return {
      Program: () => reportEslintDirectives(context),
    }
  },
  meta: {
    docs: {
      description: 'Source code must not silence or reconfigure ESLint rules via directive comments.',
    },
    messages: {
      directive: 'ESLint directive forbidden: declare/remove the rule through appBlock/justified extras, never through a comment.',
    },
    schema: [],
    type: 'problem',
  },
}
