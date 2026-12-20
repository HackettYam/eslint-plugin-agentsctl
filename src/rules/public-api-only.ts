/**
 * Zone members are entered through their barrel: a relative import that climbs into a
 *  declared zone directory (`features/`, `modules/`, ...) must stop at the member name, never
 *  reach one of its internal files. The checks live in `utils/imports/public-api-checks.ts`.
 * @file public-api-only.ts
 */

import type { Rule } from 'eslint'

import { checkPublicApi } from '../utils/imports/public-api-checks.js'
import type { PublicApiOnlyOptions } from '../utils/imports/public-api-options.js'

export const publicApiOnly: Rule.RuleModule = {
  create(context) {
    const options = (context.options[0] ?? {}) as PublicApiOnlyOptions
    const zones = options.zones ?? []
    const check = (node: Rule.Node): void => checkPublicApi(
      context,
      node,
      zones,
    )

    return {
      ExportNamedDeclaration: check,
      ImportDeclaration: check,
    }
  },
  meta: {
    docs: {
      description: 'Zone members are imported through their barrel, never through an internal file.',
    },
    messages: {
      deep: 'Deep import into a zone member: enter it through the member barrel (e.g. `features/<name>`), not one of its internal files.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          zones: {
            items: { type: 'string' },
            type: 'array',
          },
        },
        required: ['zones'],
        type: 'object',
      },
    ],
    type: 'problem',
  },
}
