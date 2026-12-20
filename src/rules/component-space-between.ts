/**
 * Sibling components (`component-space-between`): two adjacent React components that share a
 *  line are split onto their own lines — the second one starts at the block indentation (with a
 *  blank line in between when either is multiline). Blank spacing between JSX siblings is
 *  governed by `@stylistic/jsx-newline` (packed when single-line, blank when multiline); text,
 *  expressions and DOM pairs stay out. Fixable. The mechanics live in
 *  `utils/jsx/component-spacing-*.ts`.
 * @file component-space-between.ts
 */

import type { Rule } from 'eslint'

import {
  checkJsxChildren,
  type JsxChildrenListener,
} from '../utils/jsx/component-spacing-check.js'

export const componentSpaceBetween: Rule.RuleModule = {
  create(context) {
    const listeners: JsxChildrenListener = {
      JSXElement(node: unknown) {
        checkJsxChildren(context, node)
      },
      JSXFragment(node: unknown) {
        checkJsxChildren(context, node)
      },
    }

    return listeners
  },
  meta: {
    docs: {
      description: 'Sibling React components packed on the same line are split into their own lines.',
    },
    fixable: 'whitespace',
    messages: {
      lineBreak: 'Sibling components sharing a line sit on separate lines (the blank between multiline lines is governed by jsx-newline).',
    },
    schema: [],
    type: 'layout',
  },
}
