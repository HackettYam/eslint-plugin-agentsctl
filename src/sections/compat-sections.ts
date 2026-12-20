/**
 * Web-compatibility section (`compat/compat` from `eslint-plugin-compat`): APIs the target
 *  browsers do not implement stay banned. Generic section of the plugin package — the record
 *  ships WITHOUT settings. The consumer injects the floor of supported browsers through
 *  `settings.browsers` at composition time (the plugin reads the Browserslist query there;
 *  without a consumer-provided target the plugin falls back to the default browserslist query,
 *  which includes legacy engines and reports standard APIs as incompatible).
 * @file compat-sections.ts
 */

import type { Linter } from 'eslint'

/**
 * Pin the Baseline 2023 browser floor as the documented default target of this contract: the
 *  four evergreen engines and their minimum supported versions. Consumers without their own
 *  browserslist configuration can pass this array verbatim as `settings.browsers`.
 */
export const COMPAT_BROWSERS = [
  'chrome >= 111',
  'edge >= 111',
  'firefox >= 111',
  'safari >= 16.4',
]

/**
 * The compat contract as a record: a single rule, frontend-scoped by composition (the browser
 *  bundle is the only artifact running in a browser).
 */
export const compatRules: Linter.RulesRecord = {
  'compat/compat': 'error',
}
