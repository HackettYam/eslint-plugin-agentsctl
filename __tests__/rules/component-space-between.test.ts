/**
 * Verify that `component-space-between` moves sibling PascalCase React components and member
 *  components sharing one source line onto their own lines;
 *  JSX spacing between siblings (packed when single-line, blank when multiline), text, expressions
 *  and DOM pairs is governed by `@stylistic/jsx-newline`, outside this rule.
 */

import { RuleTester } from 'eslint'

import { componentSpaceBetween } from '../../src/rules/component-space-between.js'

const ruleTester = new RuleTester({
  languageOptions: {
    parserOptions: { ecmaFeatures: { jsx: true } },
    sourceType: 'module',
  },
})

const componentFile = '/repo/src/features/demo/View.tsx'

ruleTester.run('component-space-between', componentSpaceBetween, {
  invalid: [
    {
      code: 'const view = (\n  <div>\n    <Card /><List />\n  </div>\n)\n',
      errors: [{ messageId: 'lineBreak' }],
      filename: componentFile,
      output: 'const view = (\n  <div>\n    <Card />\n    <List />\n  </div>\n)\n',
    },
    {
      code: 'const view = (\n  <div>\n    <UI.Card /> <UI.List />\n  </div>\n)\n',
      errors: [{ messageId: 'lineBreak' }],
      filename: componentFile,
      output: 'const view = (\n  <div>\n    <UI.Card />\n    <UI.List />\n  </div>\n)\n',
    },
    {
      code: 'const view = <Card><Header /><Body /></Card>\n',
      errors: [{ messageId: 'lineBreak' }],
      filename: componentFile,
      output: 'const view = <Card><Header />\n  <Body /></Card>\n',
    },
    {
      code: 'const view = (\n  <div>\n    <Card\n      title="A"\n    /> <List />\n  </div>\n)\n',
      errors: [{ messageId: 'lineBreak' }],
      filename: componentFile,
      output: 'const view = (\n  <div>\n    <Card\n      title="A"\n    />\n\n    <List />\n  </div>\n)\n',
    },
    {
      code: 'const view = (\n  <div>\n    <Card /> <List\n      title="B"\n    />\n  </div>\n)\n',
      errors: [{ messageId: 'lineBreak' }],
      filename: componentFile,
      output: 'const view = (\n  <div>\n    <Card />\n\n    <List\n      title="B"\n    />\n  </div>\n)\n',
    },
    {
      code: 'const view = (\n  <div>\n    <Card /><List /><Footer />\n  </div>\n)\n',
      errors: [{ messageId: 'lineBreak' }, { messageId: 'lineBreak' }],
      filename: componentFile,
      output: 'const view = (\n  <div>\n    <Card />\n    <List />\n    <Footer />\n  </div>\n)\n',
    },
    {
      code: 'const view = (\n  <>\n    <Card /><List />\n  </>\n)\n',
      errors: [{ messageId: 'lineBreak' }],
      filename: componentFile,
      output: 'const view = (\n  <>\n    <Card />\n    <List />\n  </>\n)\n',
    },
  ],
  valid: [
    {
      code: 'const view = (\n  <div>\n    <Card />\n    <List />\n  </div>\n)\n',
      filename: componentFile,
    },
    {
      code: 'const view = (\n  <div>\n    <Card />\n\n    <List />\n  </div>\n)\n',
      filename: componentFile,
    },
    {
      code: 'const view = (\n  <div>\n    <Card />\n    <List\n      title="B"\n    />\n  </div>\n)\n',
      filename: componentFile,
    },
    {
      code: 'const view = (\n  <div>\n    <code>{root}</code>\n    <Card />\n  </div>\n)\n',
      filename: componentFile,
    },
    {
      code: 'const view = (\n  <div>\n    <Card />\n    <div />\n  </div>\n)\n',
      filename: componentFile,
    },
    {
      code: 'const view = (\n  <div>\n    <div>\n      <span />\n    </div>\n    <Card />\n  </div>\n)\n',
      filename: componentFile,
    },
    {
      code: 'const view = (\n  <div>\n    <Card />\n    {label}\n    <List />\n  </div>\n)\n',
      filename: componentFile,
    },
    {
      code: 'const view = (\n  <div>\n    <Card />label<List />\n  </div>\n)\n',
      filename: componentFile,
    },
    {
      code: 'const view = (\n  <div>\n    <Card />\n    {/* note */}\n    <List />\n  </div>\n)\n',
      filename: componentFile,
    },
    {
      code: 'const view = (\n  <div>\n    <span>\n      <code>a</code>\n      <code>b</code>\n    </span>\n  </div>\n)\n',
      filename: componentFile,
    },
    {
      code: 'const view = (\n  <div>\n    <span />\n    <span />\n  </div>\n)\n',
      filename: componentFile,
    },
    {
      code: 'const view = (\n  <div>\n    <span /> <Card />\n  </div>\n)\n',
      filename: componentFile,
    },
    {
      code: 'const view = (\n  <div>\n    <Card /><span />\n  </div>\n)\n',
      filename: componentFile,
    },
    {
      code: 'const view = <Card />\n',
      filename: componentFile,
    },
    {
      code: 'const view = (\n  <div>\n    <Card /> <></>\n  </div>\n)\n',
      filename: componentFile,
    },
  ],
})
