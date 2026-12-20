/**
 * English content: every string value in the repository is English prose, with the sole
 *  exception of the Spanish i18n copy resources and the docs trees (which are data); the
 *  detector ignores code spans, URLs, regex literals and JSX attribute values (owned by
 *  `i18n-copy-ban`), then combines Spanish function words, content words, morphology and
 *  accents: a single isolated loanword never reports.
 * @file english-content.ts
 */

import type { Rule } from 'eslint'

import {
  checkEnglishLiteral,
  checkEnglishTemplateElement,
} from '../utils/comments/content-checks.js'
import { isContentExemptFile } from '../utils/comments/content-shape.js'

export const englishContent: Rule.RuleModule = {
  create(context) {
    if (isContentExemptFile(context.filename)) return {}

    return {
      Literal: (node) => checkEnglishLiteral(context, node),
      TemplateElement: (node) => checkEnglishTemplateElement(context, node),
    }
  },
  meta: {
    docs: {
      description: 'Every string value is written in English; only i18n copy resources and docs trees keep Spanish text.',
    },
    messages: {
      spanishContent: 'Spanish string: rewrite it in English (only i18n copy resources and docs trees keep Spanish text).',
    },
    schema: [],
    type: 'suggestion',
  },
}
