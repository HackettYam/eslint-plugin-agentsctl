/**
 * Barrel of the rule-record sections of the package: one file per theme, this module
 *  re-exports the COMPLETE surface under one import path (re-exports are module edges and
 *  add no definitions). The house preset (`src/presets.ts`), the public index and the
 *  consumer compositions consume from here.
 * @file index.ts
 */

export { a11yRules } from './a11y-sections.js'

export { codeCompleteRules } from './code-complete-sections.js'

export {
  COMPAT_BROWSERS,
  compatRules,
} from './compat-sections.js'

export { contractRules } from './contract-sections.js'

export { cssModulesRules } from './css-modules-sections.js'

export { cssSourceRules } from './css-sections.js'

export { deMorganRules } from './de-morgan-sections.js'

export {
  antiPatternRules,
  conditionalRules,
  declarationRules,
  disciplineRules,
  entryRules,
} from './discipline-sections.js'

export {
  formatRules,
  importHygieneRules,
  jsxRules,
  layoutRules,
  moduleGraphRules,
} from './format-sections.js'

export { functionalRules } from './functional-sections.js'

export { jsdocRules } from './jsdoc-sections.js'

export { legibilityRules, sortRules } from './legibility-sections.js'

export { agentsMdRules, markdownRules } from './markdown-sections.js'

export { markdownlintRules } from './markdownlint-sections.js'

export { mathRules } from './math-sections.js'

export {
  MAGIC_STRING_ALLOW,
  MAGIC_STRING_IGNORE_CALLS,
  complexityRules,
  magicRules,
} from './complexity-sections.js'

export { promiseRules } from './promise-sections.js'

export { regexpRules } from './regexp-sections.js'

export {
  stylisticCommentRules,
  stylisticLineBreakRules,
  stylisticPunctuationRules,
  stylisticSpacingRules,
  stylisticTypeRules,
} from './stylistic-sections.js'

export { stylisticJsxRules } from './stylistic-jsx-sections.js'

export {
  deadWiringRules,
  exportRules,
  pathContractRules,
} from './structure-sections.js'

export { testContractRules } from './test-sections.js'

export { typeDisciplineRules } from './type-discipline-sections.js'

export { typeSafetyRules } from './type-safety-sections.js'

export { unsanitizedRules } from './unsanitized-sections.js'
