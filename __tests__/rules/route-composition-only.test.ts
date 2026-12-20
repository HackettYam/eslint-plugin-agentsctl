/**
 * Exercise `route-composition-only`: files under the declared routes directory follow the
 *  composition contract — the definition file imports only the router runtime and the route
 *  page modules, the `component` slot carries an imported reference or an arrow whose body is
 *  a pure inline composition, and every extra file (Pascal page components included) reports.
 *  The declared `pagesDir` (fixture `src/app/pages`) drives the import allowlist and the
 *  message data; without it the generic default label applies.
 */

import { RuleTester } from 'eslint'

import { routeCompositionOnly } from '../../src/rules/route-composition-only.js'

const ruleTester = new RuleTester({
  languageOptions: {
    parserOptions: { ecmaFeatures: { jsx: true } },
    sourceType: 'module',
  },
})

const fixtureOptions = [{ pagesDir: 'src/app/pages' }]
const definitionFile = '/repo/src/routes/demo.tsx'
const pageFile = '/repo/src/routes/DemoPage.tsx'

ruleTester.run('route-composition-only', routeCompositionOnly, {
  invalid: [
    {
      code: 'export const Route = createFileRoute({ component: useDemo() })\n',
      errors: [{ data: { pages: 'src/pages/<route>' }, messageId: 'componentValue' }],
      filename: definitionFile,
    },
    {
      code: 'export const Route = createFileRoute({ component: <View /> })\n',
      errors: [{ data: { pages: 'src/pages/<route>' }, messageId: 'componentValue' }],
      filename: definitionFile,
    },
    {
      code: "import { helper } from './helper'\nexport const Route = createFileRoute({ component: View })\n",
      errors: [{ data: { pages: 'src/app/pages/<route>' }, messageId: 'routeImport' }],
      filename: definitionFile,
      options: fixtureOptions,
    },
    {
      code: "import { useState } from 'react'\nexport const Route = createFileRoute({ component: View })\n",
      errors: [{ data: { pages: 'src/app/pages/<route>' }, messageId: 'routeImport' }],
      filename: definitionFile,
      options: fixtureOptions,
    },
    {
      code: 'const held = 1\nexport const Route = createFileRoute({ component: View })\n',
      errors: [{ data: { pages: 'src/app/pages/<route>' }, messageId: 'statement' }],
      filename: definitionFile,
      options: fixtureOptions,
    },
    {
      code: 'export const Route = createFileRoute({ component: 1 })\n',
      errors: [{ data: { pages: 'src/app/pages/<route>' }, messageId: 'componentValue' }],
      filename: definitionFile,
      options: fixtureOptions,
    },
    {
      code: 'export const Route = createFileRoute({ component: () => { const x = 1\nreturn <View /> } })\n',
      errors: [{ data: { pages: 'src/app/pages/<route>' }, messageId: 'routeLogic' }],
      filename: definitionFile,
      options: fixtureOptions,
    },
    {
      code: 'export const Route = createFileRoute({ component: () => <View onClick={handle()} /> })\n',
      errors: [{ data: { pages: 'src/app/pages/<route>' }, messageId: 'propLogic' }],
      filename: definitionFile,
      options: fixtureOptions,
    },
    {
      code: 'export const DemoPage = () => <View />\n',
      errors: [{ data: { pages: 'src/app/pages/<route>' }, messageId: 'routeFile' }],
      filename: pageFile,
      options: fixtureOptions,
    },
    {
      code: 'export const DemoPage = () => <View />\n',
      errors: [{ data: { pages: 'src/pages/<route>' }, messageId: 'routeFile' }],
      filename: pageFile,
    },
  ],
  valid: [
    {
      code: "import { View } from '../app/pages/demo/View'\nimport { Route as R } from '@tanstack/react-router'\nexport const Route = createFileRoute({ component: View })\n",
      filename: definitionFile,
      options: fixtureOptions,
    },
    {
      code: 'export const Route = createFileRoute({ component: () => <Providers><View /></Providers> })\n',
      filename: definitionFile,
      options: fixtureOptions,
    },
    {
      code: 'export const Route = createFileRoute({ component: View })\n',
      filename: definitionFile,
    },
    {
      code: 'export const DemoPage = () => <View />\n',
      filename: '/repo/src/pages/DemoPage.tsx',
      options: fixtureOptions,
    },
    {
      code: "import { View } from '../pages/demo/View'\nexport const Route = createFileRoute({ component: View })\n",
      filename: definitionFile,
    },
  ],
})
