/**
 * Exercise `no-skipped-tests`: the skip, only, todo and conditional variants plus the bare aliases
 *  are reported,
 *  while receivers outside the framework and files outside the test scope stay exempt.
 */

import { RuleTester } from 'eslint'

import { noSkippedTests } from '../../src/rules/no-skipped-tests.js'

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })

const testFile = '/repo/src/utils/__tests__/a.test.ts'

ruleTester.run('no-skipped-tests', noSkippedTests, {
  invalid: [
    {
      code: "it.skip('x', () => {})\n",
      errors: [{ messageId: 'skippedTest' }],
      filename: testFile,
    },
    {
      code: "test.only('x', () => {})\n",
      errors: [{ messageId: 'skippedTest' }],
      filename: testFile,
    },
    {
      code: "describe.todo('x')\n",
      errors: [{ messageId: 'skippedTest' }],
      filename: testFile,
    },
    {
      code: 't.skip()\n',
      errors: [{ messageId: 'skippedTest' }],
      filename: testFile,
    },
    {
      code: "xit('x', () => {})\n",
      errors: [{ messageId: 'skippedTest' }],
      filename: testFile,
    },
    {
      code: 'it.skipIf(flag)(\'x\', () => {})\n',
      errors: [{ messageId: 'skippedTest' }],
      filename: testFile,
    },
  ],
  valid: [
    { code: "it('x', () => {})\n", filename: testFile },
    { code: 'pty.emitExit({ code: 3 })\n', filename: testFile },
    { code: "it.skip('x', () => {})\n", filename: '/repo/src/utils/plain.ts' },
    { code: 'stream.skip()\n', filename: testFile },

    /*
     * Receiver that is not an identifier, including computed props: the chain
     *  has no framework form (null base), so nothing is reported.
     */
    { code: "foo.bar()['skip']()\n", filename: testFile },
  ],
})
