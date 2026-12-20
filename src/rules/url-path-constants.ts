/**
 * URL paths (`url-path-constants`): literals shaped like a path (`/api/...`) live in their
 *  contract file, and the rest of the code CONSUMES them through imports: a loose path breaks
 *  in silence when the route changes and duplicates the source. The shape is defined by
 *  `pathPrefixes` (mandatory; the consumer composition declares it) and the files allowed to
 *  declare those literals by `declarePatterns`; with no `pathPrefixes` the rule stays inert.
 *  The helper families live in `utils/routes/` — shape/binding/report in
 *  `url-path-constants-checks.ts`, the literal and template checks in
 *  `url-path-constants-literal.ts`. Tests and Storybook: the test overlay turns the rule off.
 * @file url-path-constants.ts
 */

import type { Rule } from 'eslint'

import { globToRegExp } from '../utils/glob-to-regexp.js'
import type { UrlPathConstantsOptions } from '../utils/routes/url-path-constants-checks.js'
import { checkUrlLiteral, checkUrlTemplate } from '../utils/routes/url-path-constants-literal.js'

export const urlPathConstants: Rule.RuleModule = {
  create(context) {
    const options = (context.options[0] ?? {}) as UrlPathConstantsOptions
    const declarePatterns = options.declarePatterns ?? []
    const declares = declarePatterns.some(
      (pattern) => globToRegExp(pattern).test(context.filename),
    )
    if (declares) return {}

    return {
      Literal: (node) => checkUrlLiteral(context, node),
      TemplateLiteral: (node) => checkUrlTemplate(context, node),
    }
  },
  meta: {
    docs: {
      description: 'URL paths live in their contract file; call sites import the contract constant.',
    },
    messages: {
      path: 'URL path as a loose string ("{{ value }}"): it lives in its contract file (the declared constants) and is consumed imported.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          declarePatterns: { items: { type: 'string' }, type: 'array' },
          pathPrefixes: { items: { type: 'string' }, type: 'array' },
        },
        type: 'object',
      },
    ],
    type: 'problem',
  },
}
