/**
 * Promise contract: the `recommended` surface of `eslint-plugin-promise`, shared by ALL
 *  scopes. Covers `then` chains that return nothing, constructors with parameters outside the
 *  convention, missing `catch` blocks, nesting of promises and callbacks, and `return` inside
 *  `finally`. Contract normalization: the platform has no warning tier and the gate runs with
 *  `--max-warnings=0`, so the five `warn` entries of the recommended set (`no-nesting`,
 *  `no-promise-in-callback`, `no-callback-in-promise`, `no-return-in-finally`, `valid-params`)
 *  are raised to `error`. `no-native` and `avoid-new` stay `off`: the target runtime is Node 24
 *  (native Promise) and the house builds promises manually only in test and time adapters. No
 *  overlap with the local plugin: `no-floating-promises` (type-aware TS) watches how the
 *  promise is consumed, while this contract watches the internal shape of the chain.
 *  `always-return` coexists with `consistent-return` because it demands a return on EACH branch
 *  of the callback.
 * @file promise-sections.ts
 */

import type { Linter } from 'eslint'

export const promiseRules: Linter.RulesRecord = {
  'promise/always-return': 'error',
  'promise/avoid-new': 'off',
  'promise/catch-or-return': 'error',
  'promise/no-callback-in-promise': 'error',
  'promise/no-native': 'off',
  'promise/no-nesting': 'error',
  'promise/no-new-statics': 'error',
  'promise/no-promise-in-callback': 'error',
  'promise/no-return-in-finally': 'error',
  'promise/no-return-wrap': 'error',
  'promise/param-names': 'error',
  'promise/valid-params': 'error',
}
