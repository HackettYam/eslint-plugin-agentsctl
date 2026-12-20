/**
 * Exercise `no-inline-conditional-jsx`: inline render logic of the parent — ternaries and logical
 *  expressions inside the JSX tree, in attributes, in list callbacks and in component variables —
 *  is reported,
 *  while a guard and the conditional component's own ternary return pass.
 */

import { RuleTester } from 'eslint'

import { noInlineConditionalJsx } from '../../src/rules/no-inline-conditional-jsx.js'

const ruleTester = new RuleTester({
  languageOptions: {
    parserOptions: { ecmaFeatures: { jsx: true } },
    sourceType: 'module',
  },
})

const componentFile = '/repo/src/features/demo/View.tsx'

const sharedFile = '/repo/src/shared/ui/demo/View.tsx'

const tsFile = '/repo/src/features/demo/types.ts'

ruleTester.run('no-inline-conditional-jsx', noInlineConditionalJsx, {
  invalid: [
    {
      code: 'export function View({ open }) { return <div>{open ? <Menu /> : null}</div> }\n',
      errors: [{ messageId: 'ternary' }],
      filename: componentFile,
    },
    {
      code: 'export function View({ open }) { return <div>{open && <Menu />}</div> }\n',
      errors: [{ messageId: 'logical' }],
      filename: componentFile,
    },
    {
      code: 'export function View({ open }) { return <Menu icon={open ? <A /> : <B />} /> }\n',
      errors: [{ messageId: 'ternary' }],
      filename: componentFile,
    },
    {
      code: 'export function View({ open }) { const content = open ? <Menu /> : null; return <div>{content}</div> }\n',
      errors: [{ messageId: 'ternary' }],
      filename: componentFile,
    },
    {
      code: 'export function View({ items }) { return <ul>{items.map((item) => item.visible ? <Row /> : null)}</ul> }\n',
      errors: [{ messageId: 'ternary' }],
      filename: componentFile,
    },
    {
      code: 'export function View({ items }) { const rows = items.map((item) => item.visible ? <Row /> : null); return <ul>{rows}</ul> }\n',
      errors: [{ messageId: 'ternary' }],
      filename: componentFile,
    },
    {
      code: 'export function View({ open }) { return <div>{open ? <><Menu /></> : null}</div> }\n',
      errors: [{ messageId: 'ternary' }],
      filename: componentFile,
    },
    {
      code: 'export function View({ open }) { return open && <Menu /> }\n',
      errors: [{ messageId: 'logical' }],
      filename: componentFile,
    },
    {
      code: 'export function View({ open }) { return <List render={() => open ? <Menu /> : null} /> }\n',
      errors: [{ messageId: 'ternary' }],
      filename: componentFile,
    },
    {
      /**
       * Report the inline ternary in any `.tsx` file, proving the contract is not limited to the
       *  product layer.
       */
      code: 'export function View({ open }) { return <div>{open ? <Menu /> : null}</div> }\n',
      errors: [{ messageId: 'ternary' }],
      filename: sharedFile,
    },
  ],
  valid: [
    {
      code: 'export function View({ open }) { if (!open) return null; return <Menu /> }\n',
      filename: componentFile,
    },
    {
      code: 'export function View({ open }) { return open ? <Menu /> : null }\n',
      filename: componentFile,
    },
    {
      code: "export function View({ open }) { return <div>{open ? 'sí' : 'no'}</div> }\n",
      filename: componentFile,
    },
    {
      code: 'export function View({ open }) { return <Menu open={open} /> }\n',
      filename: componentFile,
    },
    {
      code: 'export function View({ items }) { return <ul>{items.map((item) => item.id)}</ul> }\n',
      filename: componentFile,
    },
    {
      code: 'export function View({ open }) { if (!open) return null; return <Menu /> }\n',
      filename: sharedFile,
    },
    {
      code: 'export function View({ open }) { return open ? <Menu /> : null }\n',
      filename: tsFile,
    },
  ],
})
