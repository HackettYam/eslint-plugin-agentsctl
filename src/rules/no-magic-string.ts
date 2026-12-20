/**
 * Named strings (`no-magic-string`): literals at or above `minLength` are extracted into
 *  shared constants, so redundant values are not duplicated. Built-in exemptions: - the source
 *  of imports, exports and requires, plus import attributes; - object keys (Property,
 *  PropertyDefinition, MethodDefinition); - computed access properties (`obj['key']` reads a
 *  property, not a value); - the callee of tagged calls and the args listed in `ignoreCalls`
 *  (bare calls by identifier name and method calls by property name — `t()` and
 *  `createFileRoute`/`createLazyFileRoute` by default, `context.report` via `report`); -
 *  JSXAttribute (copy belongs exclusively to i18n, and copy-ban already
 *  covers it); - literals shorter than `minLength` and those matching `allow` (a regex); -
 *  files whose filename matches `ignoreFilePatterns` (generic i18n). The classification lives
 *  in `utils/strings/magic.ts` and the value checks in `utils/strings/magic-checks.ts`.
 * @file no-magic-string.ts
 */

import type { Rule } from 'eslint'

import { globToRegExp } from '../utils/glob-to-regexp.js'
import {
  checkMagicLiteral,
  checkMagicTemplate,
} from '../utils/strings/magic-checks.js'
import type { NoMagicStringOptions } from '../utils/strings/magic-options.js'
import { type NoMagicStringConfig, DEFAULT_MIN_LENGTH } from '../utils/strings/magic.js'

export const noMagicString: Rule.RuleModule = {
  create(context) {
    const options = (context.options[0] ?? {}) as NoMagicStringOptions
    const config: NoMagicStringConfig = {
      allowRegExps: (options.allow ?? []).map((source) => new RegExp(source)),
      ignoreCalls: new Set(options.ignoreCalls ?? []),
      minLength: options.minLength ?? DEFAULT_MIN_LENGTH,
    }
    const ignoredFile = (options.ignoreFilePatterns ?? []).some(
      (pattern) => globToRegExp(pattern).test(context.filename),
    )
    if (ignoredFile) return {}

    return {
      Literal: (node) => checkMagicLiteral(
        context,
        node,
        config,
      ),
      TemplateLiteral: (node) => checkMagicTemplate(
        context,
        node,
        config,
      ),
    }
  },
  meta: {
    docs: { description: 'Special strings must be declared as shared named constants.' },
    messages: { magic: 'Magic string "{{ value }}". Extract into a shared named constant.' },
    schema: [
      {
        additionalProperties: false,
        properties: {
          allow: { items: { type: 'string' }, type: 'array' },
          ignoreCalls: { items: { type: 'string' }, type: 'array' },
          ignoreFilePatterns: { items: { type: 'string' }, type: 'array' },
          minLength: { minimum: 1, type: 'integer' },
        },
        type: 'object',
      },
    ],
    type: 'problem',
  },
}
