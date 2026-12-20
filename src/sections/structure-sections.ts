/**
 * Module structure sections — one section equals one named theme of this package, composed
 *  into the house preset (`src/presets.ts`).
 * @file structure-sections.ts
 */

import type { Linter } from 'eslint'

/**
 * Module export layout (local `agentsctl` rule): EVERY definition export
 *  lives at the file footer — logic and declaration statements come before
 *  the first export, and EVERY pair of consecutive exports (definitions
 *  and header re-export edges) is separated by a blank line (fixable).
 *  The imports-to-export gap and out-of-order imports are covered by
 *  `@stylistic/padding-line-between-statements` and `import-x/first`
 *  (rule-sections), with no overlap.
 */
export const exportRules: Linter.RulesRecord = {
  'agentsctl/exports-footer': 'error',
}

/**
 * Dead wiring (local `agentsctl` rule): an `import {} from '...'` or an
 *  `export {} from '...'` binds nothing — the empty shell a mechanical rewrite
 *  leaves when every member of a grouped statement moves out. The bare
 *  side-effect form is `import '...'` (never dead: it evaluates the module) and
 *  the empty local `export {}` module marker keeps its meaning.
 */
export const deadWiringRules: Linter.RulesRecord = {
  'agentsctl/no-empty-named-imports': 'error',
}

/**
 * URL path contracts (local `agentsctl` rule): literals shaped like a url
 *  (`/api/...`) live in their contract file and the call sites consume
 *  them through imports. GENERIC DEFAULT: the rule ships INERT — the
 *  consumer composition declares `pathPrefixes` (which literal shapes
 *  are contract material) and `declarePatterns` (which files may declare
 *  them); with no `pathPrefixes` the rule reports nothing. The TanStack
 *  router binding (`createFileRoute('/x')`) stays exempt (router route
 *  id).
 */
export const pathContractRules: Linter.RulesRecord = {
  'agentsctl/url-path-constants': 'error',
}
