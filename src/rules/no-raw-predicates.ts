/**
 * Universal predicates (`no-raw-predicates`): named conditions (declarator init, assignment
 *  RHS, arrow expression body, and the return of a predicate owner — `isFoo`/`hasX`/`:
 *  boolean`/getter) compose the predicate helpers of the project utils family
 *  (isString/isNumber/isEquals/isGreaterThan/...), so raw operators never write conditions
 *  inside the app code. The positions this rule does NOT watch (if, ternary and case tests,
 *  plus
 *  returns of non-predicate owners) are already flagged by `no-loose-conditionals`, with no
 *  double report: extracting the condition converges into the named init that this rule does
 *  watch. Exact mapping (semantics identical to the operator): typeof X === '<kind>'   →
 *  isKind(X)  (object → isRecord: null stays excluded by house design, while raw typeof accepts
 *  it — footgun) typeof X !== 'object'   → exempt (no exact helper) typeof X ===/!==
 *  'undefined' → exempt: typeof does not evaluate the operand (idiom for undeclared globals —
 *  window/document in node/SSR), and isUndefined(X) would evaluate them → ReferenceError X ===
 *  undefined / X !== undefined → isUndefined(X) / !isUndefined(X) X === null / X !== null
 *  → isNull(X) / !isNull(X) X == null / X != null             → isNullish(X) / isDefined(X) A
 *  === B / A !== B                 → isEquals(A, B) / isNotEquals(A, B) A > B / A >= B / A < B
 *  / A <= B   → isGreaterThan / isGreaterThanOrEquals / isLessThan / isLessThanOrEquals
 *  Array.isArray(X)        → exempt (canonical API; the `isArray` alias is available) A chain
 *  of exactly 2 parts over the SAME operand → composed helper: typeof X === 'object' && X !==
 *  null         → isRecord(X) typeof X === 'string' && (X !== ''|len > 0) → isFilled(X) X !==
 *  null && X !== undefined               → isDefined(X) X === null || X === undefined
 *  → isNullish(X) Built-in exemptions: `in` and `instanceof` (no universal helper), generic
 *  loose equality (`==`/`!=` beyond null), truthiness, `.includes()`, call args and prop values
 *  (not named conditions), and the files listed in `ignoreFilePatterns` (the home of the
 *  helpers themselves). Autofix: rewrites the expression and merges or inserts the barrel
 *  import in its sorted group (`utils/imports/barrel.ts`) — the import rides along only when
 *  the consumer declares `predicateBarrel`; without it the rule reports without a fix.
 * @file no-raw-predicates.ts
 */

import type { Rule } from 'eslint'

import { stateOf, visitorsOf } from '../utils/conditions/walk.js'

export const noRawPredicates: Rule.RuleModule = {
  create(context) {
    const state = stateOf(context)
    if (!state) return {}

    return visitorsOf(state)
  },
  meta: {
    docs: { description: 'Named conditions and predicate definitions compose the predicate helpers of the project utils family, never raw operators.' },
    fixable: 'code',
    messages: {
      raw: 'Raw predicate: compose through the predicate helper `{{ util }}` of the project utils family (exact operator semantics).',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          ignoreFilePatterns: { items: { type: 'string' }, type: 'array' },
          predicateBarrel: {
            additionalProperties: false,
            properties: {
              directoryFormPatterns: { items: { type: 'string' }, type: 'array' },
              entry: { type: 'string' },
            },
            required: ['entry'],
            type: 'object',
          },
        },
        type: 'object',
      },
    ],
    type: 'problem',
  },
}
