/**
 * Breaking the line between a key or operator and its value is forbidden: - properties (`key:`
 *  then value) and declarators (`const bar =` then value): the value (or the parenthesis
 *  wrapping it) starts on the key, `=` or `:` line, for every kind of value; - a value that
 *  spans lines without a wrapping parenthesis, when it is an operator
 *  (`||`/`&&`/`+`/`?:`/member): either inline or wrapped (`= (` then `a ||` then `b` then `)`),
 *  while breaks ONLY inside call arguments stay exempt, and chains broken at their member part
 *  (`newline-per-chained-call`) stay exempt too because the `foo` / `.bar()` / `.baz()` form is
 *  canonical and needs no wrap; - a multiline wrapped value: `(` and `)` on their own lines; -
 *  `return` then value right after the keyword, and ternary branches that span lines: wrapped
 *  in their `(...)`; - JSX containers (`{ expr }`): a spanning expression goes wrapped in its
 *  `(...)`, while multiline JSX elements stay exempt; - type aliases (`type X = value`): the
 *  value stays next to the `=`; - arrow bodies (`=>` then body): covered by
 *  `@stylistic/implicit-arrow-linebreak`, not by the unwrapped span here. The mechanics live in
 *  `utils/values/**` (guards, fixers, visitors and token-based predicates).
 * @file no-value-linebreak.ts
 */

import type { Rule } from 'eslint'

import { visitorsOf } from '../utils/values/linebreak-checks.js'

export const noValueLinebreak: Rule.RuleModule = {
  create(context) {
    return visitorsOf(context)
  },
  meta: {
    docs: { description: 'Values start on the key/declarator/operator line; multiline values must be wrapped with the parenthesis pair on its own lines.' },
    fixable: 'whitespace',
    messages: {
      noWrap: 'No line break between object property key and value.',
      noWrapDeclarator: 'No line break between variable name and value.',
      noWrapReturn: 'No line break between return and its value.',
      noWrapSpread: 'No line break between spread and its value.',
      noWrapType: 'No line break between type alias name and its definition.',
      wrapLines: 'Multiline-wrapped: `(` closes its own line and `)` opens its own line (`const x = (\n a ||\n b\n );`).',
      wrapValue: 'Unwrapped multiline value: either fully inline (`const x = a || b`) or wrapped in parentheses (`const x = (\n a ||\n b\n )`).',
    },
    schema: [],
    type: 'layout',
  },
}
