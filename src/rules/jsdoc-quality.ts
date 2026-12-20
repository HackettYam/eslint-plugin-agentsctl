/**
 * JSDoc quality gate: summaries name a concrete behavior, `@param` tags explain the real role
 *  of the parameter and `@returns` tags describe the value plus its shape. Placeholder prose
 *  ("Result of the operation", "Value", "Props") and descriptions shorter than the configured
 *  budget are rejected, so generated documentation cannot regress to boilerplate.
 * @file jsdoc-quality.ts
 */

import type { Rule } from 'eslint'

import { checkJsdocQuality } from '../utils/comments/jsdoc-quality.js'

export const jsdocQuality: Rule.RuleModule = {
  create(context) {
    return {
      Program: () => checkJsdocQuality(context),
    }
  },
  meta: {
    docs: {
      description: 'JSDoc summaries and tags describe concrete behavior, not placeholder prose.',
    },
    messages: {
      paramFlat: 'Flat @param description for "{{ subject }}": explain the parameter role and content, not "{{ text }}".',
      paramTooShort: 'Thin @param description for "{{ subject }}": at least three content words that explain its real role.',
      propertyFlat: 'Flat @property description for "{{ subject }}": describe the shape of "{{ text }}" instead of a placeholder.',
      propertyTooShort: 'Thin @property description for "{{ subject }}": at least two content words that identify the stored value.',
      returnsFlat: 'Flat @returns description: describe the value and its shape, not "{{ text }}".',
      returnsTooShort: 'Thin @returns description: at least three content words that name the returned value and shape.',
      summaryFlat: 'Flat summary: name the concrete behavior and object instead of "{{ text }}".',
      summaryMissing: 'Missing summary: the block must open with prose that names the concrete behavior.',
      summaryTooShort: 'Thin summary: at least three content words that name the behavior and its object.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          minParamWords: { minimum: 1, type: 'integer' },
          minPropertyWords: { minimum: 1, type: 'integer' },
          minReturnsWords: { minimum: 1, type: 'integer' },
          minSummaryWords: { minimum: 1, type: 'integer' },
        },
        type: 'object',
      },
    ],
    type: 'suggestion',
  },
}
