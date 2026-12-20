/**
 * Exercise `no-map-render`: a `.map` call whose callback returns JSX inside a `.tsx` file is
 *  reported,
 *  while data-only `.map` calls and `.ts` files stay out of scope.
 */

import { RuleTester } from 'eslint'

import { noMapRender } from '../../src/rules/no-map-render.js'

const ruleTester = new RuleTester({
  languageOptions: {
    parserOptions: { ecmaFeatures: { jsx: true } },
    sourceType: 'module',
  },
})

const componentFile = '/repo/src/features/demo/View.tsx'

ruleTester.run('no-map-render', noMapRender, {
  invalid: [
    {
      code: 'const rows = items.map((item) => <Row item={item} />)\n',
      errors: [{ messageId: 'mapRender' }],
      filename: componentFile,
    },
    {
      code: 'const rows = items.map((item) => { return <Row item={item} /> })\n',
      errors: [{ messageId: 'mapRender' }],
      filename: componentFile,
    },
    {
      code: 'const rows = items.map((item) => item.on ? <Row /> : null)\n',
      errors: [{ messageId: 'mapRender' }],
      filename: componentFile,
    },
    {
      code: 'const rows = Object.keys(GATES).map((gate) => <Gate key={gate} />)\n',
      errors: [{ messageId: 'mapRender' }],
      filename: componentFile,
    },
    {
      code: 'const view = <div>{items.map((item) => <Row item={item} />)}</div>\n',
      errors: [{ messageId: 'mapRender' }],
      filename: componentFile,
    },
    {
      code: 'const rows = items?.map((item) => <Row item={item} />)\n',
      errors: [{ messageId: 'mapRender' }],
      filename: componentFile,
    },
    {
      code: 'const rows = items.map((item) => <Row item={item} />)\n',
      errors: [{ data: { component: 'FlatList' }, messageId: 'declaredComponent' }],
      filename: componentFile,
      options: [{ listComponent: 'FlatList' }],
    },
  ],
  valid: [
    {
      code: 'const options = items.map((item) => ({ label: item.name }))\n',
      filename: componentFile,
    },
    {
      code: 'const ids = items.map((item) => item.id)\n',
      filename: componentFile,
    },
    {
      code: 'const view = <FlatList items={items} itemComponent={Row} />\n',
      filename: componentFile,
    },
    {
      code: 'const rows = items.map(Row)\n',
      filename: componentFile,
    },
    {
      code: 'const rows = items.map((item) => <Row item={item} />)\n',
      filename: '/repo/src/features/demo/model.ts',
    },
  ],
})
