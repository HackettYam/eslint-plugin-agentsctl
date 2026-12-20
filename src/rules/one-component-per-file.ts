/**
 * One React component per `.tsx` file (family contract): the frontend composition unit is the
 *  family package `X/{X.tsx, X.model.ts, X.module.css, index.ts}` — one component per package,
 *  imports through barrels. Declaring a second component (or a named inline JSX sub-render) in
 *  the same `.tsx` breaks that scope: extract it to its own family package (or into `.model.ts`
 *  when it renders no JSX). Hooks (`use*`) and helpers that render no JSX do not count as
 *  components. AST-shape detection (no type info) in `utils/components/**`: a component is a
 *  module function or class that renders JSX (top-scope return, arrow expression body, class
 *  method) or calls hooks; `memo`/`forwardRef` wrappers count their inner function only once.
 *  `allowFilePatterns` escapes legacy files pending migration (config in platform-preset.ts),
 *  so do NOT register new patterns. The census report lives in
 *  `utils/components/one-per-file-check.ts`.
 * @file one-component-per-file.ts
 */

import type { Rule } from 'eslint'

import { reportExtraComponents } from '../utils/components/one-per-file-check.js'
import type { OneComponentPerFileOptions } from '../utils/components/one-per-file-options.js'
import { globToRegExp } from '../utils/glob-to-regexp.js'

/**
 * One component per file: the ADDITIONAL ones (declaration order) are
 *  reported, while the first stays as the component of the family
 *  package.
 */
export const oneComponentPerFile: Rule.RuleModule = {
  create(context) {
    const filename = context.filename.replaceAll('\\', '/')
    if (!filename.endsWith('.tsx')) return {}
    const options = (context.options[0] ?? {}) as OneComponentPerFileOptions
    const allow = (options.allowFilePatterns ?? []).map((pattern) => globToRegExp(pattern))
    if (allow.some((rx) => rx.test(filename))) return {}

    return {
      Program: (program) => reportExtraComponents(context, program),
    }
  },
  meta: {
    docs: {
      description: 'One React component per .tsx file: extra components live in their own family package.',
    },
    messages: {
      extraComponent: 'Second component in a .tsx: split it into its own family package (X/{X.tsx, X.model.ts, X.module.css, index.ts}) — one component per file, imports through the barrel.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          allowFilePatterns: { items: { type: 'string' }, type: 'array' },
        },
        type: 'object',
      },
    ],
    type: 'problem',
  },
}
