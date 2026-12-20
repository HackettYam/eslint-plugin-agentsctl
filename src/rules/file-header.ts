/**
 * Docblock file header (`file-header`): every code file opens with its `/** ... *\/` block —
 *  prose naming the file's role plus the `@file <basename>` tag — and one blank line separates
 *  it from the code. Structural only: the prose quality stays with the JSDoc gates; tests and
 *  Storybook stay exempt through the option globs, and the fixes generate the scaffold from the
 *  path and the layer role.
 * @file file-header.ts
 */

import type { Rule } from 'eslint'

import { checkFileHeader } from '../utils/comments/file-header.js'

export const fileHeader: Rule.RuleModule = {
  create(context) {
    return {
      Program: () => checkFileHeader(context),
    }
  },
  meta: {
    docs: {
      description: 'Every file opens with its docblock header — prose naming the file plus the `@file <basename>` tag and a blank line separating it from the code — and the header stays unique: no second block claims the tag.',
    },
    fixable: 'code',
    messages: {
      duplicateHeader: 'One docblock header per file: `@file {{ expected }}` belongs to the opening header — merge this stacked block into it.',
      missingFileTag: 'File header without its name tag: add `@file {{ expected }}` inside the docblock.',
      missingHeader: 'File opens without its docblock header: add a `/** ... */` block naming the file role plus the `@file {{ expected }}` tag.',
      missingSeparation: 'One blank line separates the header docblock from the code that follows.',
      notDocblock: 'File header must be a docblock (`/**` opening), not this comment form.',
      wrongFileTag: 'File header tag must name this file: `@file {{ expected }}`, found `@file {{ subject }}`.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          fallbackRole: { type: 'string' },
          ignoreFilePatterns: { items: { type: 'string' }, type: 'array' },
          roleKeywords: {
            items: {
              additionalProperties: false,
              properties: {
                keyword: { type: 'string' },
                role: { type: 'string' },
              },
              required: ['keyword', 'role'],
              type: 'object',
            },
            type: 'array',
          },
        },
        type: 'object',
      },
    ],
    type: 'layout',
  },
}
