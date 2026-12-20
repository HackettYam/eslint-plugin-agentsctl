/**
 * Entry files (composition root: `src/main.{ts,tsx}`, `src/app.ts`, `src/server.ts`) hold
 *  imports, UPPER_SNAKE contracts and the exported API. An entry only composes and never
 *  implements. Forbidden in its module body: - functions and classes that are NOT exported →
 *  extract them to the module of their family (reusable utils/helpers) and import them; - types
 *  and interfaces declared here → they belong to their contract family, so the entry imports
 *  and consumes them; - loose camelCase variables → a module-level UPPER_SNAKE contract const,
 *  or a local binding inside a function. The mechanics live in `utils/declarations/entry.ts`.
 * @file no-entry-inline-logic.ts
 */

import type { Rule } from 'eslint'

import type { NoEntryInlineLogicOptions } from '../utils/declarations/entry-options.js'
import { DEFAULT_PATTERNS, checkEntryProgram } from '../utils/declarations/entry.js'
import { globToRegExp } from '../utils/glob-to-regexp.js'

export const noEntryInlineLogic: Rule.RuleModule = {
  create(context) {
    const options = (context.options[0] ?? {}) as NoEntryInlineLogicOptions
    const patterns = (options.patterns ?? DEFAULT_PATTERNS).map(globToRegExp)
    const filename = context.filename.replaceAll('\\', '/')
    if (!patterns.some((pattern) => pattern.test(filename))) {
      return {}
    }

    return {
      Program: (program) => checkEntryProgram(context, program),
    }
  },
  meta: {
    docs: { description: 'Entry files only compose: imported modules, UPPER_SNAKE contracts, exported API.' },
    messages: {
      inlineLogic: 'Entry declares unexported inline logic: extract the function/class into the family module (reusable utils/helpers) and import it.',
      inlineType: 'Entry declares a type/interface: they live with their contract family — consume them imported, never declared here.',
      looseVariable: 'Loose variable in the entry: module level only holds const UPPER_SNAKE (contract); everything else lives inside functions.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          patterns: {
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
