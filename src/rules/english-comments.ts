/**
 * English comments: every comment in the repository is English prose, with the sole exception
 *  of the Spanish i18n copy resources (which are string data, not comments). The detector
 *  ignores code spans, URLs and directive comments, then combines Spanish function words,
 *  content words, morphology and accents — a single isolated loanword never reports.
 * @file english-comments.ts
 */

import type { Rule } from 'eslint'

import { checkSpanishComments } from '../utils/comments/language-scan.js'

export const englishComments: Rule.RuleModule = {
  create(context) {
    return {
      Program: () => checkSpanishComments(context),
    }
  },
  meta: {
    docs: {
      description: 'Every comment is written in English; only i18n copy resources keep Spanish strings.',
    },
    messages: {
      spanishComment: 'Spanish comment: rewrite it in English (only i18n copy resources keep Spanish text).',
    },
    schema: [],
    type: 'suggestion',
  },
}
