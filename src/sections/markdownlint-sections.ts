/**
 * Adopts the markdownlint style contract: the `recommended` surface of
 *  `eslint-plugin-markdownlint` 1.0.0 (53 rules over `markdownlint` 0.41.1), applied to the
 *  same markdown scope as the `@eslint/markdown` content block (the platform tree plus the
 *  root-level markdown files). TWO PASSES, ONE GATE: the markdownlint rules are silent under
 *  the `markdown/gfm` language block — every rule visits `Program()` and runs its own
 *  `markdownlint/sync` parse over `sourceCode.getText()`, so the rules need the plugin's own
 *  shell parser. They are enforced by a SEPARATE ESLint entry (`eslint-mdlint.config.ts`,
 *  markdownlint parser, this rule record) chained into the `lint`/`format` scripts. One gate:
 *  both passes report through the same `--max-warnings=0` contract. CONFLICT MATRIX (single
 *  ownership, the regexp/promise precedent): 12 of the 53 rules duplicate verification the
 *  `@eslint/markdown` content contract already owns, and stay `'off'`: md001 =
 *  heading-increment, md011 = no-reversed-media-syntax, md018 = no-missing-atx-heading-space,
 *  md025 = headings family (the blanks-around-headings shape stays owned by md022 of this
 *  record), md037 = no-space-in-emphasis, md040 = fenced-code-language, md042 = no-empty-links,
 *  md045 = require-alt-text, md051 = no-missing-link-fragments, md052 = no-missing-label-refs,
 *  md053 = no-unused-definitions + no-empty-definitions, md056 = table-column-count. md024
 *  (duplicate sibling headings) stays ON — `@eslint/markdown` has no twin for it — and was the
 *  md004/md032 finish line for the reflow. MD013 (line length) carries the house contract:
 *  `line_length: 100` with `code_blocks: false` (`tables: false` — fences, commands and table
 *  rows are NOT hard-broken; prose wraps). The rollout wrapped 202 prose lines across the ten
 *  documentation files; the exact-100 boundary of a 2-space-indented wrap fired the rule, so
 *  wrapped pieces carry margin.
 * @file markdownlint-sections.ts
 */

import type { Linter } from 'eslint'

export const markdownlintRules: Linter.RulesRecord = {
  'markdownlint/md001': 'off',
  'markdownlint/md003': 'error',
  'markdownlint/md004': 'error',
  'markdownlint/md005': 'error',
  'markdownlint/md007': 'error',
  'markdownlint/md009': 'error',
  'markdownlint/md010': 'error',
  'markdownlint/md011': 'off',
  'markdownlint/md012': 'error',
  'markdownlint/md013': ['error', {
    code_blocks: false,
    line_length: 100,
    tables: false,
  }],
  'markdownlint/md014': 'error',
  'markdownlint/md018': 'off',
  'markdownlint/md019': 'error',
  'markdownlint/md020': 'error',
  'markdownlint/md021': 'error',
  'markdownlint/md022': 'error',
  'markdownlint/md023': 'error',
  'markdownlint/md024': 'error',
  'markdownlint/md025': 'off',
  'markdownlint/md026': 'error',
  'markdownlint/md027': 'error',
  'markdownlint/md028': 'error',
  'markdownlint/md029': 'error',
  'markdownlint/md030': 'error',
  'markdownlint/md031': 'error',
  'markdownlint/md032': 'error',
  'markdownlint/md033': 'error',
  'markdownlint/md034': 'error',
  'markdownlint/md035': 'error',
  'markdownlint/md036': 'error',
  'markdownlint/md037': 'off',
  'markdownlint/md038': 'error',
  'markdownlint/md039': 'error',
  'markdownlint/md040': 'off',
  'markdownlint/md041': 'error',
  'markdownlint/md042': 'off',
  'markdownlint/md043': 'error',
  'markdownlint/md044': 'error',
  'markdownlint/md045': 'off',
  'markdownlint/md046': 'error',
  'markdownlint/md047': 'error',
  'markdownlint/md048': 'error',
  'markdownlint/md049': 'error',
  'markdownlint/md050': 'error',
  'markdownlint/md051': 'off',
  'markdownlint/md052': 'off',
  'markdownlint/md053': 'off',
  'markdownlint/md054': 'error',
  'markdownlint/md055': 'error',
  'markdownlint/md056': 'off',
  'markdownlint/md058': 'error',
  'markdownlint/md059': 'error',
  'markdownlint/md060': 'error',
}
