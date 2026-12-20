/**
 * Named conditions (`no-loose-conditionals`): inline comparisons used as the test of an `if`,
 *  ternary or `case`, or as the value of a `return`, are extracted into variables or predicate
 *  functions with a name — the condition gets documented where it is read, and repeated
 *  comparisons converge into a single name. Watched positions: `IfStatement.test`,
 *  `ConditionalExpression.test` and `SwitchCase.test` (the `switch (true)` idiom), including
 *  comparisons nested in logical chains (`&&`/`||`), negations (`!`) and transparent wrappers
 *  (parentheses, TS casts, `ChainExpression`), plus `ReturnStatement.argument`, where the
 *  `return` hands back a bare comparison and is reported ONCE per statement, not per
 *  comparison. In returns the walk does not cross function boundaries: the body of a predicate
 *  callback is the ENDORSED pattern (`const isFoo = (bar: string) => bar === 'foo'`). Exempt in
 *  returns (the return IS the named condition definition and the origin of the endorsed
 *  pattern): - an owner whose name reads as a condition (`isFoo`/`hasX`/`can…`/
 *  `should…`/`needs…`/alias `matches`/`equals`/…), resolving anonymous callbacks up to the
 *  first named binding (declarator, key, assignment, id); - an owner whose return is annotated
 *  `: boolean` (a declared predicate) or a getter (the accessor already IS the condition name).
 *  Built-in exemptions: - loop tests (`for`/`while`/`do-while`), because the condition is
 *  re-evaluated on every iteration and extracting it into a `const` would freeze the value and
 *  change semantics; - conditions already named (VariableDeclarator init, predicate function
 *  bodies), which are not test or return positions; - files whose filename matches
 *  `ignoreFilePatterns`.
 * @file no-loose-conditionals.ts
 */

import type { Rule } from 'eslint'

import type { NoLooseConditionalsOptions } from '../utils/conditions/conditional-options.js'
import { checkReturnCondition } from '../utils/conditions/return-check.js'
import { checkCaseTest, visitTestComparison } from '../utils/conditions/test-visit.js'
import { globToRegExp } from '../utils/glob-to-regexp.js'

export const noLooseConditionals: Rule.RuleModule = {
  create(context) {
    const ignoredFile = (
      (
        ((context.options[0] ?? {}) as NoLooseConditionalsOptions)
          .ignoreFilePatterns ?? []
      ).some((pattern) => globToRegExp(pattern).test(context.filename))
    )
    if (ignoredFile) return {}

    return {
      ConditionalExpression: (node) => visitTestComparison(context, node.test as Rule.Node),
      IfStatement: (node) => visitTestComparison(context, node.test as Rule.Node),
      ReturnStatement: (node) => checkReturnCondition(context, node),
      SwitchCase: (node) => checkCaseTest(context, node),
    }
  },
  meta: {
    docs: { description: 'Condition tests and return values must read named conditions, not inline comparisons.' },
    messages: {
      loose: 'Loose conditional: inline comparison as a test. Extract into a named predicate variable/function (const isFoo = bar === \'foo\' / const isFoo = (bar: string) => bar === \'foo\').',
      returnLoose: 'Loose return: returning an inline comparison. Extract into a named local before the return (const isFoo = bar === \'foo\') or a named predicate function and return its call (const isFoo = (bar: string) => bar === \'foo\').',
    },
    schema: [
      {
        additionalProperties: false,
        properties: { ignoreFilePatterns: { items: { type: 'string' }, type: 'array' } },
        type: 'object',
      },
    ],
    type: 'problem',
  },
}
