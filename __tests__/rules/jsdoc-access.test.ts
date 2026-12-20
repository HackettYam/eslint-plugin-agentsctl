/**
 * Tests for `jsdoc-access`: the three access-control checks ported from the
 *  `eslint-plugin-jsdoc` `check-access` rule report the vendor finding per case — the level
 *  of every `@access` tag, the mix of the generic tag with the specific access-control tags
 *  and the single access-control tag per block.
 */

import { RuleTester } from 'eslint'

import { jsdocAccess } from '../../src/rules/jsdoc-access.js'

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })

ruleTester.run('jsdoc-access', jsdocAccess, {
  invalid: [
    {
      code: '/**\n * The keeper keeps the value.\n * @access\n */\nfunction keeper() {}\n',
      errors: [{ messageId: 'missingLevel' }],
    },
    {
      code: '/**\n * The keeper keeps the value.\n * @access everywhere\n */\nfunction keeper() {}\n',
      errors: [{ messageId: 'missingLevel' }],
    },
    {
      code: '/**\n * The keeper keeps the value.\n * @access Private\n */\nfunction keeper() {}\n',
      errors: [{ messageId: 'missingLevel' }],
    },
    {
      code: '/**\n * The keeper keeps the value.\n * @access private\n * @private\n */\nfunction keeper() {}\n',
      errors: [{ messageId: 'combinedTags' }],
    },
    {
      code: '/**\n * The keeper keeps the value.\n * @private\n * @public\n */\nfunction keeper() {}\n',
      errors: [{ messageId: 'multipleTags' }],
    },
    {
      code: '/**\n * The keeper keeps the value.\n * @access private\n * @access public\n */\nfunction keeper() {}\n',
      errors: [{ messageId: 'multipleTags' }],
    },
  ],
  valid: [
    '/**\n * The keeper keeps the value.\n * @access private\n */\nfunction keeper() {}\n',
    '/**\n * The keeper keeps the value.\n * @private\n */\nfunction keeper() {}\n',
    '/**\n * The keeper keeps the value.\n * @package\n */\nfunction keeper() {}\n',
    '/**\n * The keeper keeps the value.\n */\nfunction keeper() {}\n',
    '/**\n * The keeper keeps the value.\n * @augments Base\n */\nfunction keeper() {}\n',
  ],
})
