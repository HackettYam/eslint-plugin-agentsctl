/**
 * Cover `exports-footer` behaviour: API-defining exports are pushed to the footer position, and
 *  every consecutive export pair — `export const` definitions as well as
 *  `export {x} from` and `export * from` re-exports — is separated by one blank line.
 */

import { RuleTester } from 'eslint'

import { exportsFooter } from '../../src/rules/exports-footer.js'

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })

ruleTester.run('exports-footer', exportsFooter, {
  invalid: [
    {
      /**
       * Describe the barrel case holding two adjacent re-exports, the pairing that the native
       *  imports-to-export check does not cover.
       */
      code: "export { a } from './a'\nexport { b } from './b'\n",
      errors: [{ messageId: 'blankLine' }],
      output: "export { a } from './a'\n\nexport { b } from './b'\n",
    },
    {
      code: "export * from './a'\nexport { b } from './b'\n",
      errors: [{ messageId: 'blankLine' }],
      output: "export * from './a'\n\nexport { b } from './b'\n",
    },
    {
      /**
       * Confirm the blank-line gap still applies between definition exports once they settle into
       *  the footer.
       */
      code: 'export const a = 1\nexport const b = 2\n',
      errors: [{ messageId: 'blankLine' }],
      output: 'export const a = 1\n\nexport const b = 2\n',
    },
    {
      /**
       * Cover the leading comment of an export: it belongs to that export, so the blank line goes
       *  before the comment rather than after it.
       */
      code: "export { a } from './a'\n// b\nexport { b } from './b'\n",
      errors: [{ messageId: 'blankLine' }],
      output: "export { a } from './a'\n\n// b\nexport { b } from './b'\n",
    },
    {
      /**
       * Report non-export logic or declarations that follow the first definition export, so the
       *  exports settle at the footer.
       */
      code: 'export const a = 1\nconst b = 2\n',
      errors: [{ messageId: 'position' }],
    },
  ],
  valid: [
    { code: "export { a } from './a'\n\nexport { b } from './b'\n" },
    { code: "export * from './a'\n\nexport { b } from './b'\n" },
    { code: 'export const a = 1\n\nexport const b = 2\n' },
    { code: "export { a } from './a'\n\nexport const b = 1\n" },
    { code: 'export const a = 1\n' },
    { code: "import { a } from './a'\n\nexport { a }\n" },
    { code: "export { a } from './a'\n\nconst b = a\n" },
  ],
})
