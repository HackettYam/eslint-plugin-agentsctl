/**
 * Declares the JSX node shapes and typed listener the `i18n-copy-ban` rule needs beyond the
 *  ESLint core contract.
 * @file copy-ban-types.ts
 */

import type { Rule } from 'eslint'

/**
 * Models a JSX attribute with its name node and nullable value node, outside the ESLint core node
 *  contract.
 */
export type JSXAttributeNode = Rule.Node & {
  name: {
    name?: string | undefined,
    type: string,
  },
  value: null | undefined | Rule.Node,
}

/** Plain JSXText node (flat value). */
export type JSXTextNode = Rule.Node & {
  value?: string | null | undefined,
}

/** Types the `JSXAttribute` and `JSXText` listeners that the copy ban registers. */
export type I18nCopyBanListener = {
  JSXAttribute: (node: JSXAttributeNode) => void,
  JSXText: (node: JSXTextNode) => void,
}
