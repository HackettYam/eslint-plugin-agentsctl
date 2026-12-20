/**
 * Whole-file line budget (local `agentsctl` rule): the file's raw physical line count (blank
 *  lines and comments included — a file is a deliverable, not only its code) is capped per
 *  scope. It complements the core `max-lines` AST cap (which skips blanks/comments and only
 *  sees JS/TS): this rule sees EVERY text the block parses. Exceeding the cap is reported ONCE
 *  at the file root with an extraction prescription: the surplus content must be MOVED to
 *  additional sibling files of the same family (markdown section files, CSS `@import` partials,
 *  module splits by responsibility) — never deleted or trimmed to fit the cap. Root-agnostic:
 *  the visitor unions the root node type of every dialect hosted on the composer — `Program`
 *  (JS/TS scopes), `document` (markdown dialect blocks) and `StyleSheet` (`@eslint/css`
 *  blocks). Per-file-type rates live in the block that hosts the rule (one `{ max }` option per
 *  dialect), so the same rule enforces the md, css and future text-cap contracts.
 * @file max-file-lines.ts
 */

import type { Rule } from 'eslint'

import {
  countSourceLines,
  isFileAllowed,
  readMaxFileLinesOptions,
} from '../utils/files/line-census.js'

export const maxFileLines: Rule.RuleModule = {
  create(context) {
    /* The root node type of every dialect hosted on the composer. */
    const rootTypes = [
      'Program',
      'document',
      'StyleSheet',
    ]

    return Object.fromEntries(
      rootTypes.map((type) => [
        type,
        () => {
          const options = readMaxFileLinesOptions(context)
          const filename = context.filename.replaceAll('\\', '/')

          if (isFileAllowed(filename, options)) return

          const count = countSourceLines(context)

          if (count <= options.max) return

          context.report({
            data: { count, max: options.max },
            messageId: 'excess',
            node: context.sourceCode.ast,
          })
        },
      ]),
    )
  },
  meta: {
    docs: {
      description: 'Cap the physical line count of the whole file (all dialects); exceed = extract to sibling files, never delete.',
    },
    messages: {
      excess: 'File with {{count}} lines ({{max}} limit) — extract content into additional sibling files of the same family (markdown section files, CSS @import partials, module splits); do NOT delete or trim content to fit the cap.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          allow: { items: { type: 'string' }, type: 'array' },
          max: { minimum: 1, type: 'integer' },
        },
        type: 'object',
      },
    ],
    type: 'problem',
  },
}
