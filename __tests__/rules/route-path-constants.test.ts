/**
 * Exercise `route-path-constants`: a `Property` or JSX `to` attribute carrying a literal
 *  absolute path reports as contract drift, while identifiers, the router binding shape and
 *  non-navigation keys stay out. The `contractLabel` option (fixture) drives the message.
 */

import { RuleTester } from 'eslint'

import { routePathConstants } from '../../src/rules/route-path-constants.js'

const ruleTester = new RuleTester({
  languageOptions: {
    parserOptions: { ecmaFeatures: { jsx: true } },
    sourceType: 'module',
  },
})

ruleTester.run('route-path-constants', routePathConstants, {
  invalid: [
    {
      code: "const nav = { to: '/runs' }\n",
      errors: [{
        data: { contract: 'the route paths contract' },
        messageId: 'literal',
      }],
    },
    {
      code: "const nav = { from: '/terminals' }\n",
      errors: [{
        data: { contract: 'the route paths contract' },
        messageId: 'literal',
      }],
    },
    {
      code: 'const view = <Link to="/runs" />\n',
      errors: [{
        data: { contract: 'the route paths contract' },
        messageId: 'literal',
      }],
    },
    {
      code: "const nav = { to: '/runs' }\n",
      errors: [{
        data: { contract: 'APP_ROUTES contract (app/constants)' },
        messageId: 'literal',
      }],
      options: [{ contractLabel: 'APP_ROUTES contract (app/constants)' }],
    },
  ],
  valid: [
    { code: 'const nav = { to: APP_ROUTES.runs }\n' },
    { code: 'const nav = { from: state.from }\n' },
    { code: 'const view = <Link to={APP_ROUTES.runs} />\n' },
    { code: "const nav = { label: '/runs' }\n" },
    { code: 'const view = <Link from={APP_ROUTES.runs} />\n' },
    { code: "const shape = { to: 'runs' }\n" },
  ],
})
