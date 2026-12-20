/**
 * JSDoc access-control contract: one rule owns the `eslint-plugin-jsdoc` `check-access`
 *  semantics at the composed house defaults — every `@access` tag names exactly one valid
 *  level, the generic tag does not combine with the specific access-control tags and at most
 *  one access-control tag lives in a block. The checks live in the
 *  `utils/comments/jsdoc-access` family and share the `jsdoc-model` comment cache with the
 *  other ported rules.
 * @file jsdoc-access.ts
 */

import type { Rule } from 'eslint'

import { runFileAccessChecks } from '../utils/comments/jsdoc-access.js'

export const jsdocAccess: Rule.RuleModule = {
  create(context) {
    return {
      Program: () => runFileAccessChecks(context),
    }
  },
  meta: {
    docs: {
      description: 'Access-control tags stay single and valid: one `@access` level per tag, no mix of the generic tag with the specific access-control tags and one access-control tag per block.',
    },
    messages: {
      combinedTags: 'The @access tag may not be used with specific access-control tags (@package, @private, @protected, or @public).',
      missingLevel: 'Missing valid JSDoc @access level.',
      multipleTags: 'At most one access-control tag may be present on a JSDoc block.',
    },
    schema: [],
    type: 'suggestion',
  },
}
