/**
 * CSS source-block contract: the ESLint gate lints the stylesheet files themselves through the
 *  official `@eslint/css` plugin (`language: 'css/css'`). Adoption is NARROW (single ownership,
 *  the promise/regexp precedent): the only pin is the local `agentsctl/max-file-lines`
 *  whole-file budget at 300 physical lines — the surplus must be EXTRACTED into additional
 *  partials joined with `@import` (order preserved), never deleted. Relation with the other
 *  authorities on CSS: `css-modules/no-undef-class` (`css-modules-sections`) watches the class
 *  references from the TS/TSX importers, and the design tokens own their values — neither
 *  checks the file length. ESLINT-ONLY (unmirrored, the markdown dialect precedent): the Oxlint
 *  bridge cannot host the css language, so `vp lint` never scans css — bounces back here. No
 *  `vite.config.ts` mirror is needed.
 * @file css-sections.ts
 */

import type { Linter } from 'eslint'

export const cssSourceRules: Linter.RulesRecord = {
  'agentsctl/max-file-lines': ['error', { max: 300 }],
}
