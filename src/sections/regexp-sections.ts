/**
 * Regular-expression contract: the `recommended` surface of `eslint-plugin-regexp`, shared by
 *  ALL scopes. Detects superlinear backtracking, dead groups, escapes and quantifiers,
 *  contradictions between quantifier and assertion, duplicated classes, and simplifications
 *  (`\w`, `\d`, `i`) that leave the language unchanged. Core overrides of the recommended set
 *  (same surface as the plugin): - `prefer-regex-literals` ON: the constructor is accepted only
 *  when it interpolates a constant (composed pattern). - `no-invalid-regexp`,
 *  `no-useless-backreference` and `no-empty-character-class` OFF: the plugin covers the same
 *  case with its own rules and the core would duplicate the report. Normalization: every `warn`
 *  of the recommended set becomes `error` (the platform has no warning tier). No conflict with
 *  the local plugin: rules such as `agentsctl/no-regex-string` do not exist; the only
 *  historical overlap (`prefer-regex-literals`) is resolved by the recommended set itself and
 *  no local rule is equivalent.
 * @file regexp-sections.ts
 */

import type { Linter } from 'eslint'

export const regexpRules: Linter.RulesRecord = {
  'no-control-regex': 'error',
  'no-empty-character-class': 'off',
  'no-invalid-regexp': 'off',
  'no-misleading-character-class': 'error',
  'no-regex-spaces': 'error',
  'no-useless-backreference': 'off',
  'prefer-regex-literals': 'error',
  'regexp/confusing-quantifier': 'error',
  'regexp/control-character-escape': 'error',
  'regexp/match-any': 'error',
  'regexp/negation': 'error',
  'regexp/no-contradiction-with-assertion': 'error',
  'regexp/no-dupe-characters-character-class': 'error',
  'regexp/no-dupe-disjunctions': 'error',
  'regexp/no-empty-alternative': 'error',
  'regexp/no-empty-capturing-group': 'error',
  'regexp/no-empty-character-class': 'error',
  'regexp/no-empty-group': 'error',
  'regexp/no-empty-lookarounds-assertion': 'error',
  'regexp/no-empty-string-literal': 'error',
  'regexp/no-escape-backspace': 'error',
  'regexp/no-extra-lookaround-assertions': 'error',
  'regexp/no-invalid-regexp': 'error',
  'regexp/no-invisible-character': 'error',
  'regexp/no-lazy-ends': 'error',
  'regexp/no-legacy-features': 'error',
  'regexp/no-misleading-capturing-group': 'error',
  'regexp/no-misleading-unicode-character': 'error',
  'regexp/no-missing-g-flag': 'error',
  'regexp/no-non-standard-flag': 'error',
  'regexp/no-obscure-range': 'error',
  'regexp/no-optional-assertion': 'error',
  'regexp/no-potentially-useless-backreference': 'error',
  'regexp/no-super-linear-backtracking': 'error',
  'regexp/no-trivially-nested-assertion': 'error',
  'regexp/no-trivially-nested-quantifier': 'error',
  'regexp/no-unused-capturing-group': 'error',
  'regexp/no-useless-assertions': 'error',
  'regexp/no-useless-backreference': 'error',
  'regexp/no-useless-character-class': 'error',
  'regexp/no-useless-dollar-replacements': 'error',
  'regexp/no-useless-escape': 'error',
  'regexp/no-useless-flag': 'error',
  'regexp/no-useless-lazy': 'error',
  'regexp/no-useless-non-capturing-group': 'error',
  'regexp/no-useless-quantifier': 'error',
  'regexp/no-useless-range': 'error',
  'regexp/no-useless-set-operand': 'error',
  'regexp/no-useless-string-literal': 'error',
  'regexp/no-useless-two-nums-quantifier': 'error',
  'regexp/no-zero-quantifier': 'error',
  'regexp/optimal-lookaround-quantifier': 'error',
  'regexp/optimal-quantifier-concatenation': 'error',
  'regexp/prefer-character-class': 'error',
  'regexp/prefer-d': 'error',
  'regexp/prefer-plus-quantifier': 'error',
  'regexp/prefer-predefined-assertion': 'error',
  'regexp/prefer-question-quantifier': 'error',
  'regexp/prefer-range': 'error',
  'regexp/prefer-set-operation': 'error',
  'regexp/prefer-star-quantifier': 'error',
  'regexp/prefer-unicode-codepoint-escapes': 'error',
  'regexp/prefer-w': 'error',
  'regexp/simplify-set-operations': 'error',
  'regexp/sort-flags': 'error',
  'regexp/strict': 'error',
  'regexp/use-ignore-case': 'error',
}
