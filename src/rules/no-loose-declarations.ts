/**
 * Loose constants and type declarations are FORBIDDEN outside dedicated files. A logic file
 *  (its family) never declares module-level constants or types: they live in the dedicated
 *  files of the family directory (`types.ts`/`constants.ts`, or `*-types.ts`/`*-constants.ts`,
 *  or the `contracts` of its scope) and are consumed through imports as contracts shared by
 *  scope or family. Exempt by design: - function and class values (helpers of the family:
 *  arrow, function, class); - `export default` (module API) and re-exports (`export { X }
 *  from`); - dedicated files (patterns of the `declarationFilePatterns` option). The mechanics
 *  live in `utils/declarations/loose.ts`.
 * @file no-loose-declarations.ts
 */

import type { Rule } from 'eslint'

import type { LooseOptions } from '../utils/declarations/loose-options.js'
import { DEFAULT_PATTERNS, reportLooseStatements } from '../utils/declarations/loose.js'
import { globToRegExp } from '../utils/glob-to-regexp.js'

export const noLooseDeclarations: Rule.RuleModule = {
  create(context) {
    const options = (context.options[0] ?? {}) as LooseOptions
    const patterns = (options.declarationFilePatterns ?? DEFAULT_PATTERNS).map(
      globToRegExp,
    )
    const filename = context.filename.replaceAll('\\', '/')
    const isDedicatedFile = patterns.some((pattern) => pattern.test(filename))
    if (isDedicatedFile) {
      return {}
    }

    return {
      Program: (program) => reportLooseStatements(context, program),
    }
  },
  meta: {
    docs: { description: 'Module-scope constants and types live in dedicated family files (types.ts / constants.ts / contracts), not in logic files.' },
    messages: {
      moveConstant: 'Loose constant in a logic file: move it to the family directory `constants.ts` (or inline it inside the function that uses it) and import it.',
      moveType: 'Type/interface/enum declared in a logic file: move it to the family directory `types.ts` (or its scope contracts) and import it.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          declarationFilePatterns: {
            items: { type: 'string' },
            type: 'array',
          },
        },
        type: 'object',
      },
    ],
    type: 'problem',
  },
}
