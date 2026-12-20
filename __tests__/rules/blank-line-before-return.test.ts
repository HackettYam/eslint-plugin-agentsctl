/**
 * Exercise the `blank-line-before-return` rule over every return that closes a function body, `if`,
 *  loop, `try`/`catch` or `case` block: the rule demands a blank line before it,
 *  while a sole return, a return that is not the last statement and a block with no preceding code
 *  stay exempt.
 */

import { RuleTester } from 'eslint'
import { parser } from 'typescript-eslint'

import { blankLineBeforeReturn } from '../../src/rules/blank-line-before-return.js'

const ruleTester = new RuleTester({
  languageOptions: {
    parser,
    parserOptions: { ecmaFeatures: { jsx: true } },
    sourceType: 'module',
  },
})

ruleTester.run('blank-line-before-return', blankLineBeforeReturn, {
  invalid: [
    {
      code: 'function finish() {\n  const value = compute()\n  return value\n}\n',
      errors: [{ messageId: 'blankLine' }],
      output: 'function finish() {\n  const value = compute()\n\n  return value\n}\n',
    },
    {
      code: 'function run(flag) {\n  if (flag) {\n    go()\n    return 1\n  }\n  return 2\n}\n',
      errors: [{ messageId: 'blankLine' }, { messageId: 'blankLine' }],
      output: 'function run(flag) {\n  if (flag) {\n    go()\n\n    return 1\n  }\n\n  return 2\n}\n',
    },
    {
      code: 'function run() {\n  go()\n  // done\n  return 1\n}\n',
      errors: [{ messageId: 'blankLine' }],
      output: 'function run() {\n  go()\n\n  // done\n  return 1\n}\n',
    },
    {
      code: 'const run = () => {\n  go()\n  return 1\n}\n',
      errors: [{ messageId: 'blankLine' }],
      output: 'const run = () => {\n  go()\n\n  return 1\n}\n',
    },
    {
      code: 'switch (value) {\n  case 1:\n    go()\n    return 1\n}\n',
      errors: [{ messageId: 'blankLine' }],
      output: 'switch (value) {\n  case 1:\n    go()\n\n    return 1\n}\n',
    },
    {
      code: 'function run() { go(); return 1 }\n',
      errors: [{ messageId: 'blankLine' }],
      output: 'function run() { go();\n\nreturn 1 }\n',
    },
  ],
  valid: [
    { code: 'function run() {\n  go()\n\n  return 1\n}\n' },
    { code: 'function run() {\n  return 1\n}\n' },
    { code: 'function run() {\n  go()\n  return 1\n  cleanup()\n}\n' },
    { code: 'function run(flag) {\n  if (!flag) return 1\n\n  return 2\n}\n' },
    { code: 'function run() {\n  if (flag) {\n    return 1\n  }\n\n  return 2\n}\n' },
    { code: 'function run() {\n  go()\n\n  // done\n  return 1\n}\n' },
    { code: 'switch (value) {\n  case 1:\n    return 1\n}\n' },
    { code: 'function ping() {}\n' },
  ],
})
