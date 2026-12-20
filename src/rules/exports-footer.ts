/**
 * Exports at the footer (`exports-footer`): the exports that DEFINE the module API (`export
 *  const|function|class|type`, `export default`) live at the end of the file, so logic and
 *  declaration statements come BEFORE the first definition export, and EVERY pair of
 *  consecutive exports (footer definitions and the re-export edges `export {x} from` / `export
 *  from` / `export type {...} from` of the header block) is separated by a blank line (the
 *  separation is fixable; reordering stays manual, since moving statements changes execution
 *  order). Module edges are exempt from POSITION: they are the import face of the module (the
 *  `module.ts` contract and `import-x/first`) and stay glued to the import block. The
 *  imports-to-first-export gap is covered by `@stylistic/padding-line-between-statements` and
 *  is not duplicated here. The helper family lives in `utils/comments/` (classifiers, walk and
 *  checks, with the nullable-loc pieces in `utils/comments/blank-export.ts`).
 * @file exports-footer.ts
 */

import type { Rule } from 'eslint'

import { checkProgramExports } from '../utils/comments/exports-footer-checks.js'

export const exportsFooter: Rule.RuleModule = {
  create(context) {
    return {
      Program: (program) => checkProgramExports(context, program.body),
    }
  },
  meta: {
    docs: {
      description: 'API-defining exports live at the file footer; every pair of consecutive exports (definitions and re-exports alike) is separated by a blank line.',
    },
    fixable: 'whitespace',
    messages: {
      blankLine: 'Consecutive exports separated by a blank line: definitions and re-exports breathe between each other (readable barrel).',
      position: 'The file declares statements after the first export: every API export lives at the footer of the module — logic/declaration goes before the exports block.',
    },
    schema: [],
    type: 'layout',
  },
}
