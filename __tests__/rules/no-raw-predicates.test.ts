/**
 * Exercise `no-raw-predicates`: a raw comparison in a watched position reports with the
 *  helper replacement; the autofix merges or inserts the barrel import when the consumer
 *  declares `predicateBarrel`, and reports WITHOUT a fix when none is declared. Generic
 *  `===`/`!==` equality stays exempt (TS narrowing), exempt `typeof` idioms, non-predicate
 *  owners, shadowed helpers and ignored files stay out.
 */

import { RuleTester } from 'eslint'
import path from 'node:path'

import { noRawPredicates } from '../../src/rules/no-raw-predicates.js'
import { posixOf, REPO_ROOT } from '../../src/utils/repo-paths.js'

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })

const fixtureFile = '/repo/src/demo/logic.ts'

/*
 * The barrel entry the fixture consumer declares; the specifier the fixer derives is the
 *  relative reach from the fixture file to `<REPO_ROOT>/src/utils/index.js` (the contract
 *  of `predicateBarrel.entry`), computed here from the same declared values.
 */
const barrelEntry = 'src/utils/index.js'
const spec = posixOf(path.relative(
  path.dirname(fixtureFile),
  path.join(REPO_ROOT, barrelEntry),
))
const barrelOptions = [{ predicateBarrel: { entry: barrelEntry } }]

ruleTester.run('no-raw-predicates', noRawPredicates, {
  invalid: [
    {
      code: 'const isOver = value > LIMIT\n',
      errors: [{ data: { util: 'isGreaterThan' }, messageId: 'raw' }],
      filename: fixtureFile,
      options: barrelOptions,
      output: `import { isGreaterThan } from '${spec}'\n\nconst isOver = isGreaterThan(value, LIMIT)\n`,
    },
    {
      code: `import { isString } from '${spec}'\nconst isOver = value > LIMIT\n`,
      errors: [{ data: { util: 'isGreaterThan' }, messageId: 'raw' }],
      filename: fixtureFile,
      options: barrelOptions,
      output: `import { isGreaterThan, isString } from '${spec}'\nconst isOver = isGreaterThan(value, LIMIT)\n`,
    },
    {
      code: 'const isOver = value > LIMIT\n',
      errors: [{ data: { util: 'isGreaterThan' }, messageId: 'raw' }],
      filename: fixtureFile,
    },
    {
      code: 'const isEmpty = value === null\n',
      errors: [{ data: { util: 'isNull' }, messageId: 'raw' }],
      filename: fixtureFile,
      options: barrelOptions,
      output: `import { isNull } from '${spec}'\n\nconst isEmpty = isNull(value)\n`,
    },
    {
      code: 'const hasValue = value !== undefined\n',
      errors: [{ data: { util: 'isUndefined' }, messageId: 'raw' }],
      filename: fixtureFile,
      options: barrelOptions,
      output: `import { isUndefined } from '${spec}'\n\nconst hasValue = !isUndefined(value)\n`,
    },
    {
      code: 'let isOver\nisOver = value > LIMIT\n',
      errors: [{ data: { util: 'isGreaterThan' }, messageId: 'raw' }],
      filename: fixtureFile,
      options: barrelOptions,
      output: `import { isGreaterThan } from '${spec}'\n\nlet isOver\nisOver = isGreaterThan(value, LIMIT)\n`,
    },
    {
      code: 'const normalize = (value) => typeof value === \'string\'\n',
      errors: [{ data: { util: 'isString' }, messageId: 'raw' }],
      filename: fixtureFile,
      options: barrelOptions,
      output: `import { isString } from '${spec}'\n\nconst normalize = (value) => isString(value)\n`,
    },
  ],
  valid: [
    {
      code: 'const isOver = value > LIMIT\n',
      filename: fixtureFile,
      options: [{ ignoreFilePatterns: ['**/demo/**'] }],
    },
    { code: 'const isOver = isGreaterThan(value, LIMIT)\n', filename: fixtureFile },
    { code: "function run(value) { if (value === 'ready') return true }\n", filename: fixtureFile },
    { code: "const held = value === 'ready' ? 1 : 2\n", filename: fixtureFile },
    { code: 'const isUndefined = typeof value === \'undefined\'\n', filename: fixtureFile },
    { code: 'const isShape = typeof value !== \'object\'\n', filename: fixtureFile },
    { code: 'const isHeld = Array.isArray(value)\n', filename: fixtureFile },
    {
      code: 'const isGreaterThan = (one, two) => one > two\nconst isOver = value > LIMIT\n',
      filename: fixtureFile,
      options: barrelOptions,
    },
  ],
})
