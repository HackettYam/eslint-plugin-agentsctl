/**
 * Exercise `url-path-constants`: a literal shaped like a declared url prefix reports unless
 *  it sits in a file the consumer declares for the contract; the router binding
 *  (`createFileRoute('/x')`) and files without declared prefixes stay out. Without
 *  `pathPrefixes` the rule is INERT (the generic default).
 */

import { RuleTester } from 'eslint'

import { urlPathConstants } from '../../src/rules/url-path-constants.js'

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })

const contractOptions = [{
  declarePatterns: ['**/paths/contract.ts'],
  pathPrefixes: ['/api', '/events'],
}]
const contractFile = '/repo/src/paths/contract.ts'
const consumerFile = '/repo/src/features/demo/useDemo.ts'

ruleTester.run('url-path-constants', urlPathConstants, {
  invalid: [
    {
      code: "export const runsPath = '/api/runs'\n",
      errors: [{ data: { value: '/api/runs' }, messageId: 'path' }],
      filename: consumerFile,
      options: contractOptions,
    },
    {
      code: "export const streamPath = '/events/runs'\n",
      errors: [{ data: { value: '/events/runs' }, messageId: 'path' }],
      filename: consumerFile,
      options: contractOptions,
    },
    {
      code: "export const held = { url: '/api/runs' }\n",
      errors: [{ data: { value: '/api/runs' }, messageId: 'path' }],
      filename: consumerFile,
      options: contractOptions,
    },
  ],
  valid: [
    {
      code: "export const runsPath = '/api/runs'\n",
      filename: contractFile,
      options: contractOptions,
    },
    {
      code: "export const route = createFileRoute('/demo')\n",
      filename: consumerFile,
      options: contractOptions,
    },
    {
      code: "export const held = 'api/runs'\n",
      filename: consumerFile,
      options: contractOptions,
    },
    { code: "export const runsPath = '/api/runs'\n", filename: consumerFile },
    {
      code: "export const runsPath = '/other/runs'\n",
      filename: consumerFile,
      options: contractOptions,
    },
  ],
})
