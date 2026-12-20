/**
 * Tests for `jsdoc-form`: the seven structural checks ported from the `eslint-plugin-jsdoc`
 *  form family report the vendor finding per case (alignment, prefix, blank blocks and
 *  descriptions, multi asterisks, bad openers, blank tag lines) and the fixers rebuild the
 *  comment text through the token round trip.
 */

import { RuleTester } from 'eslint'

import { jsdocForm } from '../../src/rules/jsdoc-form.js'

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })

ruleTester.run('jsdoc-form', jsdocForm, {
  invalid: [
    {
      code: '/**\n* Misaligned prose line.\n*/\nconst value = 1\n',
      errors: [{ messageId: 'alignment' }],
      output: '/**\n * Misaligned prose line.\n */\nconst value = 1\n',
    },
    {
      code: '/**\n * Prefixed prose.\n missing prefix line.\n */\nconst value = 1\n',
      errors: [{ messageId: 'asteriskPrefix' }],
      output: '/**\n * Prefixed prose.\n * missing prefix line.\n */\nconst value = 1\n',
    },
    {
      code: '/** */\nconst value = 1\n',
      errors: [{ messageId: 'blankBlock' }],
    },
    {
      code: '/**\n *\n */\nconst value = 1\n',
      errors: [{ messageId: 'blankBlock' }],
    },
    {
      code: '/**\n *\n * @param plan The plan record.\n */\nfunction handler(plan) {}\n',
      errors: [{ messageId: 'blankBlockDescription' }],
      output: '/**\n * @param plan The plan record.\n */\nfunction handler(plan) {}\n',
    },
    {
      code: '/**\n *\n *\n * The description is all blank.\n */\nconst value = 1\n',
      errors: [{ messageId: 'blankBlockDescription' }],
      output: '/**\n * The description is all blank.\n */\nconst value = 1\n',
    },
    {
      code: '/**\n *\n **\n */\nconst value = 1\n',
      errors: [{ messageId: 'blankBlockDescription' }, { messageId: 'multiAsteriskMiddle' }],
      output: '/**\n **\n */\nconst value = 1\n',
    },
    {
      code: '/**\n * Closing run.\n ***/\nconst value = 1\n',
      errors: [{ messageId: 'multiAsteriskEnd' }],
      output: '/**\n * Closing run.\n */\nconst value = 1\n',
    },
    {
      code: '/** Single line with double asterisks. **/\nconst value = 1\n',
      errors: [{ messageId: 'multiAsteriskEnd' }],
      output: '/** Single line with double asterisks. */\nconst value = 1\n',
    },
    {
      code: '/*\n * @param plan The plan record.\n */\nfunction handler(plan) {}\n',
      errors: [{ messageId: 'badBlock' }],
      output: '/**\n * @param plan The plan record.\n */\nfunction handler(plan) {}\n',
    },
    {
      code: '/***\n * @param plan The plan record.\n */\nfunction handler(plan) {}\n',
      errors: [{ messageId: 'badBlock' }],
      output: '/**\n * @param plan The plan record.\n */\nfunction handler(plan) {}\n',
    },
    {
      code: '/**\n * Prose line.\n * @param plan The plan record.\n *\n * @returns Nothing.\n */\nfunction handler(plan) {}\n',
      errors: [{ messageId: 'tagLinesBetween' }],
      output: '/**\n * Prose line.\n * @param plan The plan record.\n * @returns Nothing.\n */\nfunction handler(plan) {}\n',
    },
    {
      code: '/**\n * Prose line.\n *\n * @param plan The plan record.\n */\nfunction handler(plan) {}\n',
      errors: [{ messageId: 'tagLinesStart' }],
      output: '/**\n * Prose line.\n * @param plan The plan record.\n */\nfunction handler(plan) {}\n',
    },
  ],
  valid: [
    {
      code: '/**\n * Prose line.\n * @param plan The plan record.\n */\nfunction handler(plan) {}\n',
    },
    { code: '/** Single line prose. */\nconst value = 1\n' },
    { code: '/**\n * Emphasis inside the line stays valid: the *bold* marker is mid-text.\n */\nconst value = 1\n' },
    { code: '/* eslint-disable no-console */\nconst value = 1\n' },
    { code: '/* v8 ignore next 2 */\nconst value = 1\n' },
    { code: '/*\n * License header without tags stays out of the jsdoc contract.\n */\nconst value = 1\n' },
    { code: '/**\n * Prose line.\n *\n * Second paragraph after the blank line.\n */\nconst value = 1\n' },
    { code: 'const value = 1 // Trailing line comment stays out.\n' },
  ],
})
