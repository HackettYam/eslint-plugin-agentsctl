/**
 * `no-skipped-tests`: the suite that backs the coverage claim is never trimmed at call frames
 *  — `.skip`/`.only`/`.todo`/`.skipIf`/`.runIf` and the bare aliases
 *  (`xit`/`xtest`/`xdescribe`) declare a path WITHOUT verification or decide it at runtime,
 *  breaking the 100% coverage contract and the TDD cycle (the red step and the case steps stop
 *  running). File gating (basename `.test.`, `__tests__/` dir and standalone `tests/` dirs)
 *  lives in `utils/tests/test-file.ts`, callee classification in `utils/tests/skip-ban.ts`
 *  and the per-run runner in `utils/tests/skip-check.ts`.
 * @file no-skipped-tests.ts
 */

import type { Rule } from 'eslint'

import { createSkipRunner } from '../utils/tests/skip-check.js'
import { isTestScopedFile } from '../utils/tests/test-file.js'

export const noSkippedTests: Rule.RuleModule = {
  create(context) {
    const filename = context.filename.replaceAll('\\', '/')
    if (!isTestScopedFile(filename)) return {}
    const runner = createSkipRunner(context)

    return {
      CallExpression: (node) => runner.call(node),
    }
  },
  meta: {
    docs: {
      description: 'Test suites are never silently trimmed: no skip/only/todo/conditional variants.',
    },
    messages: {
      skippedTest: '"{{ what }}" trims the suite: the skipped case is a path WITHOUT verification — fix it or remove it with its case (100% coverage contract).',
    },
    schema: [],
    type: 'problem',
  },
}
