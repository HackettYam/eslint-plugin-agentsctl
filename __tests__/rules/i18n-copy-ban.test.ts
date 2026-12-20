/**
 * Exercise `i18n-copy-ban`: literal user-facing copy inside the JSX surface reports — JSX
 *  text and the copiable attributes (`title`, `label`, `aria-label`, ...) — while dynamic
 *  values, non-copiable attributes and blank text stay out.
 */

import { RuleTester } from 'eslint'

import { i18nCopyBan } from '../../src/rules/i18n-copy-ban.js'

const ruleTester = new RuleTester({
  languageOptions: {
    parserOptions: { ecmaFeatures: { jsx: true } },
    sourceType: 'module',
  },
})

const componentFile = '/repo/src/features/demo/View.tsx'

ruleTester.run('i18n-copy-ban', i18nCopyBan, {
  invalid: [
    {
      code: 'export const view = <p>Hello</p>\n',
      errors: [{ messageId: 'copyBan' }],
      filename: componentFile,
    },
    {
      code: 'export const view = <Dialog title="Ready" />\n',
      errors: [{ messageId: 'copyBan' }],
      filename: componentFile,
    },
    {
      code: 'export const view = <Input placeholder="Type here" />\n',
      errors: [{ messageId: 'copyBan' }],
      filename: componentFile,
    },
  ],
  valid: [
    { code: 'export const view = <p>{heading}</p>\n', filename: componentFile },
    { code: 'export const view = <Dialog title={t("ready")} />\n', filename: componentFile },
    { code: 'export const view = <Dialog dialogId="demo-dialog" />\n', filename: componentFile },
    { code: "export const view = <p>{' '}</p>\n", filename: componentFile },
  ],
})
