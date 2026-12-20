/**
 * CSS Modules section (`css-modules/no-undef-class`): a typo or a missing class in an imported
 *  `.module.css` is reported. Deviation from the plugin's `recommended` surface: `no-unused-class`
 *  stays OUT — the plugin evaluates each importing file separately, and `.module.css` files are
 *  shared between sibling components and through dynamic access (`styles[variant]`), so the rule
 *  would report used classes as unused. `no-undef-class` is exact (typo or missing class) and
 *  does not depend on who imports. The plugin is legacy-shaped (it calls APIs retired by newer
 *  ESLint releases): loading shims of the HOST contract provide the migration — the record
 *  itself stays engine-agnostic.
 * @file css-modules-sections.ts
 */

import type { Linter } from 'eslint'

/**
 * The CSS Modules contract as a record, frontend-scoped by composition (the only scope with
 *  `.module.css` files). The consumer anchors absolute imports through
 *  `settings['css-modules'].basePath` at composition time.
 */
export const cssModulesRules: Linter.RulesRecord = {
  'css-modules/no-undef-class': 'error',
}
