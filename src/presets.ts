/**
 * Composes the house preset — the union of every rule-record section of this package, in the
 *  documented conflict order (a later spread wins) — plus the composition extras the package
 *  dogfoods on itself: the config/tooling exceptions, the rules-directory purity and the test
 *  and fixture overlay. The host composition re-exports the preset under its platform name and
 *  keeps only the app-scoped deviations.
 * @file presets.ts
 */

import type { Linter } from 'eslint'

import {
  antiPatternRules,
  codeCompleteRules,
  complexityRules,
  conditionalRules,
  contractRules,
  declarationRules,
  deMorganRules,
  disciplineRules,
  entryRules,
  exportRules,
  deadWiringRules,
  formatRules,
  functionalRules,
  importHygieneRules,
  jsdocRules,
  jsxRules,
  layoutRules,
  legibilityRules,
  magicRules,
  mathRules,
  pathContractRules,
  promiseRules,
  regexpRules,
  sortRules,
  stylisticCommentRules,
  stylisticJsxRules,
  stylisticLineBreakRules,
  stylisticPunctuationRules,
  stylisticSpacingRules,
  stylisticTypeRules,
  testContractRules,
  typeDisciplineRules,
  typeSafetyRules,
} from './sections/index.js'

/**
 * The house preset: every shared section applied to every scope. The spread order IS the
 *  contract for cross-section conflicts (a later section wins); keep it stable and copy it
 *  when a new section joins.
 */
export const housePreset: Linter.RulesRecord = {
  ...typeSafetyRules,
  ...contractRules,
  ...antiPatternRules,
  ...disciplineRules,
  ...conditionalRules,
  ...importHygieneRules,
  ...formatRules,
  ...stylisticSpacingRules,
  ...stylisticLineBreakRules,
  ...stylisticPunctuationRules,
  ...stylisticCommentRules,
  ...stylisticTypeRules,
  ...stylisticJsxRules,
  ...jsxRules,
  ...sortRules,
  ...legibilityRules,
  ...magicRules,
  ...layoutRules,
  ...typeDisciplineRules,
  ...declarationRules,
  ...entryRules,
  ...exportRules,
  ...deadWiringRules,
  ...pathContractRules,
  ...complexityRules,
  ...testContractRules,
  ...mathRules,
  ...promiseRules,
  ...regexpRules,
  ...deMorganRules,
  ...codeCompleteRules,
  ...functionalRules,
  ...jsdocRules,
}

/**
 * The config/tooling exceptions, dogfooded on the composition files themselves (an
 *  `eslint.config.ts`, the second-pass entries and the vitest config): the block is
 *  declarative — rule names, globs, selectors, messages and thresholds ARE the contract
 *  (naming them would duplicate the declaration in the only canonical site), and silencing
 *  casts (`as unknown as`) are third-party typing gaps that the tooling encapsulates.
 *  `no-inline-rules` = the composition guard. `no-loose-declarations` off: config modules ARE
 *  declarative builders — their module consts (patterns, rule sections) are the declarative
 *  content, not loose domain constants. `no-raw-predicates` off: the tooling performs AST
 *  surgery — comparing `node.type === 'BinaryExpression'` IS the domain (the universal
 *  helpers describe domain VALUES, not tooling nodes).
 */
export const configExtras: Linter.RulesRecord = {
  '@typescript-eslint/no-magic-numbers': 'off',
  '@typescript-eslint/no-unsafe-argument': 'off',
  'agentsctl/no-inline-rules': 'error',
  'agentsctl/no-loose-declarations': 'off',
  'agentsctl/no-magic-string': 'off',
  'agentsctl/no-raw-predicates': 'off',
  'agentsctl/no-unsafe-assertion': 'off',
  'agentsctl/vitest-coverage-100': [
    'error',
    { allowExclude: ['**/__tests__/**', '**/test-utils.ts'], requireBlock: true },
  ],
}

/**
 * The rules-directory purity: each rule file defines ONLY the module of its rule (meta plus
 *  create), while helpers and family types live in the utils families. The rule-module file
 *  performs tree surgery inside the module it declares, so the config/tooling exceptions do
 *  NOT ride along — the strict product scope keeps its full preset and this block adds only
 *  the purity guard.
 */
export const rulesDirExtras: Linter.RulesRecord = {
  'agentsctl/rules-dir-purity': 'error',
}

/**
 * The test and fixture scope: relaxed limits for intentionally large cases, semantic key
 *  order in fixtures, magic literals matched to test values, silencing test doubles
 *  (`as unknown as`) and fixture-owned inline shapes, while the rest of the preset keeps
 *  applying. The file globs belong to the consumer composition (this record is glob-free).
 */
export const testOverlayExtras: Linter.RulesRecord = {
  '@typescript-eslint/no-empty-function': 'off',
  '@typescript-eslint/no-magic-numbers': 'off',

  /**
   * Keep `require-await` off for the suite's structural idioms: mocks that resolve fixed values
   *  (`vi.fn().mockResolvedValue`) and async `act` callbacks with no inner `await`,
   *  since the async act drains the pending promises when it exits.
   */
  '@typescript-eslint/require-await': 'off',
  'agentsctl/component-props-typed': 'off',
  'agentsctl/effect-cleanup': 'off',
  'agentsctl/hook-stability': 'off',

  /**
   * Allow fixtures and e2e files to share the suite relaxations they serve: multiple builders
   *  and cases per file, by design.
   */
  'agentsctl/max-definitions-per-file': 'off',
  'agentsctl/no-component-logic': 'off',
  'agentsctl/no-inline-conditional-jsx': 'off',
  'agentsctl/no-inline-types': 'off',
  'agentsctl/no-loose-declarations': 'off',
  'agentsctl/no-magic-string': 'off',
  'agentsctl/no-map-render': 'off',
  'agentsctl/no-raw-predicates': 'off',
  'agentsctl/no-unsafe-assertion': 'off',

  /**
   * Allow fixtures and Storybook previews to compose several miniature components per file, as
   *  the case demands.
   */
  'agentsctl/one-component-per-file': 'off',
  'agentsctl/route-path-constants': 'off',

  /**
   * Allow URL paths written as literals: these cases pair the endpoint path with the expected
   *  test value, under the same exemption as no-magic-string.
   */
  'agentsctl/url-path-constants': 'off',

  /**
   * Skip the JSDoc requirement for fixtures: a case is documented by its name plus assertions,
   *  so demanding a block and tags per helper or test year adds noise without an API contract.
   *  Validation of existing tags keeps applying.
   */
  'jsdoc/require-jsdoc': 'off',
  'jsdoc/require-param': 'off',
  'jsdoc/require-param-description': 'off',
  'jsdoc/require-param-name': 'off',
  'jsdoc/require-property': 'off',
  'jsdoc/require-property-description': 'off',
  'jsdoc/require-property-name': 'off',
  'jsdoc/require-returns': 'off',
  'jsdoc/require-returns-description': 'off',
  'jsdoc/require-yields': 'off',
  'max-depth': ['error', 4],
  'max-lines': ['error', {
    max: 500,
    skipBlankLines: true,
    skipComments: true,
  }],
  'max-lines-per-function': [
    'error',
    {
      max: 120,
      skipBlankLines: true,
      skipComments: true,
    },
  ],
  'max-params': ['error', 4],
  'max-statements': ['error', 20],
  'perfectionist/sort-objects': 'off',
}
