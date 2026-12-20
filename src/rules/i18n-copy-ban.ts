/**
 * Bridge rule for Oxlint (jsPlugins): mirror of the `no-restricted-syntax` selector pair the
 *  consumer composition hosts for the i18n user-facing copy ban. Oxlint ships no native
 *  `no-restricted-syntax` and does not interpret esquery, so this rule walks the same nodes
 *  with the SAME semantics (message included) for the dual-engine bridge. The canonical gate
 *  still executes the original selector. The JSX shapes and copy guards live
 *  in `utils/jsx/copy-ban.ts`.
 * @file i18n-copy-ban.ts
 */

import type { Rule } from 'eslint'

import {
  asListener,
  isCopiableName,
  isLiteralValue,
  type I18nCopyBanListener,
  type JSXAttributeNode,
  type JSXTextNode,
} from '../utils/jsx/copy-ban.js'
import { isString } from '../utils/predicates.js'

export const i18nCopyBan: Rule.RuleModule = {
  create(context) {
    const listeners: I18nCopyBanListener = {
      JSXAttribute(node: JSXAttributeNode) {
        const isInlineLiteral = isLiteralValue(node.value)
        const isCopiableAttribute = isCopiableName(node.name) && isInlineLiteral
        if (isCopiableAttribute) {
          context.report({ messageId: 'copyBan', node })
        }
      },
      JSXText(node: JSXTextNode) {
        const { value } = node
        const hasCopyText = (
          isString(value)
          && (/\S/).test(value)
        )
        if (hasCopyText) {
          context.report({ messageId: 'copyBan', node })
        }
      },
    }

    /*
     * ESLint typings gap (`RuleListener` does not model JSX keys); the
     *  boundary bridge names the conversion (`utils/jsx/copy-ban.ts`).
     */
    return asListener(listeners)
  },
  meta: {
    docs: { description: 'Oxlint bridge for the i18n literal-copy ban (no-restricted-syntax mirror).' },
    messages: {
      copyBan: 'I18N-BAN: user-facing copy must come from the project i18n resources via the translation helper (t).',
    },

    /*
     * The translated core config is reduced to a severity: the contract
     *  selectors live embedded inside this rule.
     */
    schema: [],
    type: 'problem',
  },
}
