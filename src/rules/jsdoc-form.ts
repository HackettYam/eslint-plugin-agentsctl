/**
 * JSDoc form contract: one rule owns the seven structural checks the `eslint-plugin-jsdoc`
 *  form family provided — `check-alignment`, `require-asterisk-prefix`, `no-blank-blocks`,
 *  `no-blank-block-descriptions`, `no-multi-asterisks`, `no-bad-blocks` and `tag-lines` — so
 *  a single comment parse feeds all of them at the composed house defaults. The dispatch and
 *  the checks live in the `utils/comments/jsdoc-form-*` family; this module only wires the
 *  rule record.
 * @file jsdoc-form.ts
 */

import type { Rule } from 'eslint'

import { runFormComments } from '../utils/comments/jsdoc-form-run.js'

export const jsdocForm: Rule.RuleModule = {
  create(context) {
    return {
      Program: () => runFormComments(context),
    }
  },
  meta: {
    docs: {
      description: 'JSDoc blocks keep their structural form: alignment, asterisk prefix, no blank blocks or description blanks, single asterisks, jsdoc-shaped openers and no blank tag lines.',
    },
    fixable: 'code',
    messages: {
      alignment: 'Align the asterisk of every comment line with the opening one.',
      asteriskPrefix: 'Start every comment line with the asterisk prefix.',
      badBlock: 'JSDoc-like comment must open with exactly two asterisks (the jsdoc shape).',
      blankBlock: 'Empty JSDoc block: give it a description or remove it.',
      blankBlockDescription: 'Blank description lines: the block description starts with content.',
      multiAsteriskEnd: 'Multiple asterisks on the closing line: close the block with one asterisk.',
      multiAsteriskMiddle: 'Multiple asterisks on a middle line: one asterisk per line.',
      tagLinesBetween: 'Blank line between tags: tags run without blank lines between them.',
      tagLinesStart: 'Blank lines after the description: the tags follow the description directly.',
    },
    schema: [],
    type: 'layout',
  },
}
