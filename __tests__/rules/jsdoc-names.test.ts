/**
 * Tests for `jsdoc-names`: the six ported `eslint-plugin-jsdoc` checks report the vendor
 *  finding per case — the `@param` and `@property` name consistency, the tag names and
 *  preferences at the typed mode, the `@template` usage, the empty-expected tags and the
 *  inline tag escaping.
 */

import { RuleTester } from 'eslint'

import { jsdocNames } from '../../src/rules/jsdoc-names.js'

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })

ruleTester.run('jsdoc-names', jsdocNames, {
  invalid: [
    {
      code: '/**\n * Does things.\n * @param First The first.\n */\nfunction doSomething(first) {}\n',
      errors: [{
        messageId: 'paramNamesExpected',
        suggestions: [{
          desc: 'Rename @param "First" to "first".',
          output: '/**\n * Does things.\n * @param first The first.\n */\nfunction doSomething(first) {}\n',
        }],
      }],
    },
    {
      code: '/**\n * Does things.\n * @param first The first.\n * @param second The second.\n */\nfunction doSomething(first) {}\n',
      errors: [{
        messageId: 'paramExtra',
        suggestions: [{
          desc: 'Remove the extra @param "second".',
          output: '/**\n * Does things.\n * @param first The first.\n */\nfunction doSomething(first) {}\n',
        }],
      }],
    },
    {
      code: '/**\n * Does things.\n * @param a The a.\n */\nfunction doSomething({ a, b }) {}\n',
      errors: [
        { messageId: 'paramMissingProperty' },
        { messageId: 'paramMissingProperty' },
      ],
    },
    {
      code: '/**\n * Does things.\n * @param opts.root The root.\n * @param first The first.\n */\nfunction doSomething(first, opts) {}\n',
      errors: [{ messageId: 'paramPathBeforeReal' }],
    },
    {
      code: '/**\n * Does things.\n * @param first The first.\n * @param opts.root The root.\n * @param other.root The other root.\n */\nfunction doSomething(first, opts) {}\n',
      errors: [{ messageId: 'paramPathRootMismatch' }],
    },
    {
      code: '/**\n * Does things.\n * @property {number} a The a.\n * @property {number} a The a again.\n */\nfunction doSomething() {}\n',
      errors: [
        { messageId: 'tagRedundantTyped' },
        { messageId: 'duplicate' },
        { messageId: 'tagRedundantTyped' },
      ],
      output: '/**\n * Does things.\n * a The a.\n * @property {number} a The a again.\n */\nfunction doSomething() {}\n',
    },
    {
      code: '/**\n * Does things.\n * @property root.sub The sub.\n * @property a The a.\n */\nfunction doSomething() {}\n',
      errors: [
        { messageId: 'propertyPathBeforeReal' },
        { messageId: 'tagRedundantTyped' },
        { messageId: 'tagRedundantTyped' },
      ],
      output: '/**\n * Does things.\n * root.sub The sub.\n * @property a The a.\n */\nfunction doSomething() {}\n',
    },
    {
      code: '/**\n * Does things.\n * @property a The a.\n * @property root.sub The sub.\n * @property other.sub The other sub.\n */\nfunction doSomething() {}\n',
      errors: [
        { messageId: 'tagRedundantTyped' },
        { messageId: 'propertyPathRootMismatch' },
        { messageId: 'tagRedundantTyped' },
        { messageId: 'tagRedundantTyped' },
      ],
      output: '/**\n * Does things.\n * a The a.\n * @property root.sub The sub.\n * @property other.sub The other sub.\n */\nfunction doSomething() {}\n',
    },
    {
      code: '/**\n * Does things.\n * @property {number} a The a.\n */\nfunction doSomething() {}\n',
      errors: [{ messageId: 'tagRedundantTyped' }],
      output: '/**\n * Does things.\n * a The a.\n */\nfunction doSomething() {}\n',
    },
    {
      code: '/**\n * Does things.\n * @property a The a.\n * @property a.sub The sub.\n */\nfunction doSomething() {}\n',
      errors: [
        { messageId: 'tagRedundantTyped' },
        { messageId: 'tagRedundantTyped' },
      ],
      output: '/**\n * Does things.\n * a The a.\n * @property a.sub The sub.\n */\nfunction doSomething() {}\n',
    },
    {
      code: '/**\n * Does things.\n * @property {number} a The a.\n */\nconst obj = { a: 1 }\n',
      errors: [{ messageId: 'tagRedundantTyped' }],
      output: '/**\n * Does things.\n */\nconst obj = { /**\n * The a.\n */\na: 1 }\n',
    },
    {
      code: '/**\n * Does things.\n * @access private\n */\nfunction doSomething() {}\n',
      errors: [{ messageId: 'tagRedundantOutsideDeclare' }],
      output: null,
    },
    {
      code: '/**\n * Does things.\n * @foo Bar.\n */\nfunction doSomething() {}\n',
      errors: [{ messageId: 'tagInvalidName' }],
    },
    {
      code: '/**\n * Does things.\n * @virtual\n */\nfunction doSomething() {}\n',
      errors: [{ messageId: 'tagPreferenceReplace' }],
      output: '/**\n * Does things.\n * @abstract\n */\nfunction doSomething() {}\n',
    },
    {
      code: '/**\n * Does things.\n * @class Some content.\n */\nfunction doSomething() {}\n',
      errors: [{ messageId: 'tagRedundantTyped' }],
      output: '/**\n * Does things.\n * Some content.\n */\nfunction doSomething() {}\n',
    },
    {
      code: 'class Keeper {\n  /**\n   * Does things.\n   * @public\n   */\n  run() {}\n}\n',
      errors: [{ messageId: 'tagRedundantTyped' }],
      output: 'class Keeper {\n  /**\n   * Does things.\n   */\n  run() {}\n}\n',
    },
    {
      code: '/**\n * Does things.\n * @abstract Some content.\n */\nfunction doSomething() {}\n',
      errors: [
        { messageId: 'tagRedundantOutsideDeclare' },
        { messageId: 'tagShouldBeEmpty' },
      ],
      output: null,
    },
    {
      code: '/**\n * Does things.\n * @template\n */\nfunction doSomething() {}\n',
      errors: [
        { messageId: 'tagRedundantWithoutName' },
        { messageId: 'templateNotInUse' },
      ],
      output: '/**\n * Does things.\n */\nfunction doSomething() {}\n',
    },
    {
      code: '/**\n * Does things with {@unknownTag Here}.\n */\nfunction doSomething() {}\n',
      errors: [{ messageId: 'inlineTagInvalidName' }],
    },
    {
      code: '/**\n * Does things.\n * @template T\n */\nfunction doSomething() {}\n',
      errors: [{ messageId: 'templateNotInUse' }],
    },
    {
      code: '/**\n * Does things.\n * @ignore Has content.\n */\nfunction doSomething() {}\n',
      errors: [{ messageId: 'tagShouldBeEmpty' }],
      output: '/**\n * Does things.\n * @ignore\n */\nfunction doSomething() {}\n',
    },
    {
      code: '/**\n * Does things with @link x.\n */\nfunction doSomething() {}\n',
      errors: [{ messageId: 'inlineTagEscape' }],
    },
    {
      code: '/**\n * Does things.\n * @param First The first.\n */\nexport function doSomething(first) {}\n',
      errors: [{
        messageId: 'paramNamesExpected',
        suggestions: [{
          desc: 'Rename @param "First" to "first".',
          output: '/**\n * Does things.\n * @param first The first.\n */\nexport function doSomething(first) {}\n',
        }],
      }],
    },
    {
      code: '/**\n * Does things.\n * @param First The first.\n */\nexport default function doSomething(first) {}\n',
      errors: [{
        messageId: 'paramNamesExpected',
        suggestions: [{
          desc: 'Rename @param "First" to "first".',
          output: '/**\n * Does things.\n * @param first The first.\n */\nexport default function doSomething(first) {}\n',
        }],
      }],
    },
    {
      code: '/**\n * Does things.\n * @param First The first.\n */\nexport const doSomething = (first) => {}\n',
      errors: [{
        messageId: 'paramNamesExpected',
        suggestions: [{
          desc: 'Rename @param "First" to "first".',
          output: '/**\n * Does things.\n * @param first The first.\n */\nexport const doSomething = (first) => {}\n',
        }],
      }],
    },
    {
      code: '/**\n * Does things.\n * @ignore Has content.\n */\nexport function doSomething() {}\n',
      errors: [{ messageId: 'tagShouldBeEmpty' }],
      output: '/**\n * Does things.\n * @ignore\n */\nexport function doSomething() {}\n',
    },
  ],
  valid: [
    '/**\n * Does things.\n * @param first The first.\n */\nfunction doSomething(first) {}\n',
    '/**\n * Does things.\n * @param first The first.\n */\nexport function doSomething(first) {}\n',
    '/**\n * Does things.\n * @param first The first.\n */\nexport default function doSomething(first) {}\n',
    '/**\n * Does things.\n * @param first The first.\n */\nexport const doSomething = (first) => {}\n',
    '/**\n * Does things.\n * @param first The first.\n * @param first.root The root.\n */\nfunction doSomething(first) {}\n',
    '/**\n * Does things.\n * @summary Has content.\n */\nfunction doSomething() {}\n',
    '/**\n * Does things.\n * @ignore\n */\nfunction doSomething() {}\n',
    '/**\n * Does things.\n * @template T\n * @param {T} first The first.\n */\nfunction doSomething(first) {}\n',
    '/**\n * Does things with {@link x}.\n */\nfunction doSomething() {}\n',
    '/**\n * Does things.\n * @public\n */\nfunction doSomething() {}\n',
  ],
})
