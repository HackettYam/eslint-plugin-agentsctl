/**
 * Exercise `no-native-ui-controls`: native control tags inside the product layers report,
 *  while non-product files and non-control tags stay out. The `uiLabel` option (fixture)
 *  drives the message; the default names the shared UI layer generically.
 */

import { RuleTester } from 'eslint'

import { noNativeUiControls } from '../../src/rules/no-native-ui-controls.js'

const ruleTester = new RuleTester({
  languageOptions: {
    parserOptions: { ecmaFeatures: { jsx: true } },
    sourceType: 'module',
  },
})

const featureFile = '/repo/src/features/demo/View.tsx'

ruleTester.run('no-native-ui-controls', noNativeUiControls, {
  invalid: [
    {
      code: 'export const view = <button onClick={handle} />\n',
      errors: [{
        data: { name: 'button', ui: 'the shared UI layer' },
        messageId: 'useDesignSystem',
      }],
      filename: featureFile,
    },
    {
      code: 'export const view = <input value={value} onChange={handle} />\n',
      errors: [{
        data: { name: 'input', ui: 'the shared UI layer' },
        messageId: 'useDesignSystem',
      }],
      filename: featureFile,
    },
    {
      code: 'export const view = <button onClick={handle} />\n',
      errors: [{ data: { name: 'button', ui: 'shared/ui' }, messageId: 'useDesignSystem' }],
      filename: featureFile,
      options: [{ uiLabel: 'shared/ui' }],
    },
    {
      code: 'export const view = <select value={value} onChange={handle} />\n',
      errors: [{ data: { name: 'select', ui: 'shared/ui' }, messageId: 'useDesignSystem' }],
      filename: featureFile,
      options: [{ uiLabel: 'shared/ui' }],
    },
  ],
  valid: [
    { code: 'export const view = <Button onClick={handle} />\n', filename: featureFile },
    { code: 'export const view = <div className={styles.row} />\n', filename: featureFile },
    {
      code: 'export const view = <button onClick={handle} />\n',
      filename: '/repo/src/shared/ui/demo/Button.tsx',
    },
    {
      code: 'export const view = <button onClick={handle} />\n',
      filename: '/repo/src/shared/ui/demo/__tests__/Button.test.tsx',
    },
  ],
})
