/**
 * Anti-XSS contract: the `recommended` surface of `eslint-plugin-no-unsanitized`, applied ONLY
 *  to the frontend (the only scope with DOM). Banning `innerHTML`, `outerHTML`,
 *  `insertAdjacentHTML` and the `document`/`Element` sinks that accept strings forces tree APIs
 *  (`replaceChildren`, `textContent`) or the React render. No overlap with the local plugin:
 *  `no-native-ui-controls` watches native controls and `no-component-logic` watches hook
 *  composition, while neither inspects HTML sinks. `jsx-a11y` covers ARIA attributes, not DOM
 *  assignments.
 * @file unsanitized-sections.ts
 */

import type { Linter } from 'eslint'

export const unsanitizedRules: Linter.RulesRecord = {
  'no-unsanitized/method': 'error',
  'no-unsanitized/property': 'error',
}
