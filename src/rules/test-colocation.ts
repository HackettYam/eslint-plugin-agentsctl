/**
 * `test-colocation`: every test lives next to its subject —
 *  `<dir>/__tests__/<subject>.test.ts` — or in a standalone directory authorized by option
 *  (e.g. a disk-heavy integration suite), and the canonical suffix is `.test.` (a
 *  `*.spec.*` file falls outside the vitest include: a test INVISIBLE to the coverage gate).
 *  Classification lives in `utils/tests/test-file.ts`, and the report runner in
 *  `utils/tests/colocation-check.ts`.
 * @file test-colocation.ts
 */

import type { Rule } from 'eslint'

import { reportColocation } from '../utils/tests/colocation-check.js'

export const testColocation: Rule.RuleModule = {
  create(context) {
    return {
      Program: (program) => reportColocation(context, program),
    }
  },
  meta: {
    docs: {
      description: 'Test files live colocated in the sibling __tests__ directory (or an option-authorized standalone dir) with the .test. suffix.',
    },
    messages: {
      colocate: 'The test lives next to its subject: move it to __tests__/<subject>.test.ts (house colocation) — or register the standalone dir in the rule option.',
      suffix: 'The test suffix is `.test.` (vitest include contract): rename <subject>.spec.ts → <subject>.test.ts — a `*.spec.*` file is an INVISIBLE test for the coverage gate.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          standalone: { items: { type: 'string' }, type: 'array' },
        },
        type: 'object',
      },
    ],
    type: 'problem',
  },
}
