/**
 * Maximum module definitions per file (local `agentsctl` rule): the cap (default 5) is a TOTAL
 *  over the census sum (`utils/declarations/census.ts`) — module-level fn, const, type,
 *  interface and enum. The goal is complexity bounded by family responsibility: one file equals
 *  one responsibility, so the N-th definition beyond the cap is reported and the file either
 *  spreads its surface (types and constants to the dedicated files of the family directory,
 *  helpers to the module of their family) or merges redundant trivial helpers. Re-exports and
 *  classes do not count (they are not new local definitions, and a class is a solid family
 *  unit). `.tsx` is exempt because `one-component-per-file` applies the component cap. The
 *  census report lives in `utils/declarations/census-check.ts`.
 * @file max-definitions-per-file.ts
 */

import type { Rule } from 'eslint'

import { reportDefinitionExcess } from '../utils/declarations/census-check.js'

export const maxDefinitionsPerFile: Rule.RuleModule = {
  create(context) {
    const filename = context.filename.replaceAll('\\', '/')
    if (filename.endsWith('.tsx')) return {}

    return {
      Program: (program) => reportDefinitionExcess(context, program),
    }
  },
  meta: {
    docs: {
      description: 'Cap module-scope definitions per file (function/const/type/interface/enum).',
    },
    messages: {
      excess: 'File with {{count}} module definitions ({{max}} allowed) — split by family responsibility (types/constants in the family dedicated files, helpers in the family module) or merge trivial helpers.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          max: { minimum: 1, type: 'integer' },
        },
        type: 'object',
      },
    ],
    type: 'problem',
  },
}
