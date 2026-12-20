/**
 * Exercise `test-colocation`: sibling `__tests__/` placement, option-authorized standalone
 *  directories and the mandatory `.test.` suffix (a `*.spec.*` file is an invisible test) are
 *  enforced,
 *  and the non-test gate emits no report.
 */

import { RuleTester } from 'eslint'

import { testColocation } from '../../src/rules/test-colocation.js'

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })

ruleTester.run('test-colocation', testColocation, {
  invalid: [
    {
      code: "import { it } from 'vitest'\nit('x', () => {})\n",
      errors: [{ messageId: 'colocate' }],
      filename: '/repo/src/utils/foo.test.ts',
    },
    {
      code: 'const x = 1\n',
      errors: [{ messageId: 'suffix' }],
      filename: '/repo/src/utils/bar.spec.ts',
    },
    {
      code: 'const x = 1\n',
      errors: [{ messageId: 'suffix' }],
      filename: '/repo/src/utils/__tests__/bar.spec.ts',
    },
  ],
  valid: [
    { code: 'const x = 1\n', filename: '/repo/src/utils/foo.ts' },
    { code: 'const x = 1\n', filename: '/repo/src/utils/__tests__/foo.test.ts' },
    { code: 'const x = 1\n', filename: '/repo/src/utils/bar.ts' },
    {
      code: 'const x = 1\n',
      filename: '/repo/service/tests/integration/flow.test.ts',
      options: [{ standalone: ['**/service/tests/**'] }],
    },
    {
      code: 'const x = 1\n',
      filename: '/repo/src/utils/__tests__/a.test.ts',
      options: [{ standalone: [] }],
    },

    /*
     * Standalone dir with a glob class segment (`[b]`): covers the bracket branch
     *  of the shared `globToRegExp`; the second entry covers the pure-escape branch.
     */
    {
      code: 'const x = 1\n',
      filename: '/repo/zones/b/x.test.ts',
      options: [{ standalone: ['**/zones/[b]/**'] }],
    },
    {
      code: 'const x = 1\n',
      filename: '/repo/zones/deep/x.test.ts',
      options: [{ standalone: ['**/zones/**'] }],
    },
  ],
})
