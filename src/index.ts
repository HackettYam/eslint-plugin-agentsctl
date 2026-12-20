/**
 * Public surface of the `@agentsctl/eslint-plugin` package: the `agentsctl` plugin (51 house
 *  rules), the type-aware rule id set, the per-context globals, the `appBlock` factory, the
 *  complete rule-record sections (via the sections barrel) and the composed house preset with
 *  its dogfood extras. Consumers compose blocks from these records; runtime targets stay TS
 *  sources (jiti).
 * @file index.ts
 */

export { agentsctlLocalPlugin } from './plugin.js'

export { i18nCopyBan } from './rules/i18n-copy-ban.js'

export { TYPE_AWARE_RULE_IDS } from './type-aware.js'

export { globalsByContext } from './globals.js'

export type { ContextGlobals } from './globals.js'

export type { AppBlockOptions, AppBlockParser } from './factories/app-block-options.js'

export { appBlock } from './factories/app-block.js'

export { REPO_ROOT, posixOf } from './utils/repo-paths.js'

export {
  a11yRules,
  antiPatternRules,
  codeCompleteRules,
  COMPAT_BROWSERS,
  compatRules,
  complexityRules,
  conditionalRules,
  contractRules,
  cssModulesRules,
  cssSourceRules,
  declarationRules,
  deMorganRules,
  disciplineRules,
  entryRules,
  exportRules,
  formatRules,
  functionalRules,
  importHygieneRules,
  jsdocRules,
  jsxRules,
  layoutRules,
  legibilityRules,
  magicRules,
  agentsMdRules,
  markdownRules,
  markdownlintRules,
  mathRules,
  moduleGraphRules,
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
  unsanitizedRules,
} from './sections/index.js'

export {
  configExtras,
  housePreset,
  rulesDirExtras,
  testOverlayExtras,
} from './presets.js'
