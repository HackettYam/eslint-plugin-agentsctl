/**
 * Infinite loop (`no-infinite-loop`): a `for` WITHOUT an exit condition (`for (;;)`) is
 *  forbidden — the loop termination belongs in the header as a real condition evaluated on each
 *  iteration (`while (Date.now() < deadline)`, `for (let pending = true; pending; ...)`), since
 *  an internal break does not declare the exit contract. `while (true)` and `do-while (true)`
 *  are covered by the native `no-constant-condition` (`checkLoops: 'all'`); this rule fills
 *  only the gap of the missing test. The report runner lives in
 *  `utils/statements/infinite-loop.ts`.
 * @file no-infinite-loop.ts
 */

import type { Rule } from 'eslint'

import { reportInfiniteLoop } from '../utils/statements/infinite-loop.js'

export const noInfiniteLoop: Rule.RuleModule = {
  create(context) {
    return {
      ForStatement: (node) => reportInfiniteLoop(context, node),
    }
  },
  meta: {
    docs: {
      description: 'Loops declare their exit condition in the header; `for (;;)` is forbidden.',
    },
    messages: {
      infinite: 'Infinite loop (`for ;;`): the exit condition is named in the loop header — the inner break does not declare the closure.',
    },
    schema: [],
    type: 'problem',
  },
}
