/**
 * Tests for `jsdoc-quality`: summaries and tags pass only when they name a
 *  concrete behavior, and every placeholder or undersized description
 *  reports its own message id. The cases also pin the tag parsing rules
 *  (type annotations, bracketed names) and the configurable budgets.
 */

import { RuleTester } from 'eslint'

import { jsdocQuality } from '../../src/rules/jsdoc-quality.js'

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })

ruleTester.run('jsdoc-quality', jsdocQuality, {
  invalid: [
    {
      code: '/**\n * Result of the operation.\n */\nconst value = 1\n',
      errors: [{ messageId: 'summaryFlat' }],
    },
    {
      code: '/**\n * Reads it.\n */\nconst value = 1\n',
      errors: [{ messageId: 'summaryTooShort' }],
    },
    {
      code: '/**\n * @param value Carries the decoded workspace id.\n */\nconst value = 1\n',
      errors: [{ messageId: 'summaryMissing' }],
    },
    {
      code: '/**\n * Reads the workspace manifest.\n * @param props Props of the component.\n */\nconst value = 1\n',
      errors: [{ messageId: 'paramFlat' }],
    },
    {
      code: '/**\n * Reads the workspace manifest.\n * @param state Holds it.\n */\nconst value = 1\n',
      errors: [{ messageId: 'paramTooShort' }],
    },
    {
      code: '/**\n * Reads the workspace manifest.\n * @returns Result of the operation.\n */\nconst value = 1\n',
      errors: [{ messageId: 'returnsFlat' }],
    },
    {
      code: '/**\n * Reads the workspace manifest.\n * @returns Returns it.\n */\nconst value = 1\n',
      errors: [{ messageId: 'returnsTooShort' }],
    },
    {
      code: '/**\n * Reads the workspace manifest.\n * @property enabled Data.\n */\nconst value = 1\n',
      errors: [{ messageId: 'propertyFlat' }],
    },
    {
      code: '/**\n * Reads the workspace manifest.\n * @property enabled Identifier.\n */\nconst value = 1\n',
      errors: [{ messageId: 'propertyTooShort' }],
    },
    {
      code: '/**\n * Reads the workspace manifest.\n * @returns\n */\nconst value = 1\n',
      errors: [{ messageId: 'returnsTooShort' }],
    },
  ],
  valid: [
    {
      code: '/**\n * Reads the workspace manifest from disk.\n * @param {string} root Workspace root directory that owns the manifest.\n * @param [mode=fast] Execution mode selected by the caller.\n * @returns Parsed manifest with its declared schema version.\n */\nconst value = 1\n',
    },
    {
      code: '/**\n * Reads the workspace manifest.\n * @property enabled Whether the manifest accepts new runs.\n * @throws When the manifest file is missing.\n */\nconst value = 1\n',
    },
    {
      code: '/* Result of the operation. */\nconst value = 1\n',
    },
    {
      code: '/**\n * Reads it.\n */\nconst value = 1\n',
      options: [{ minSummaryWords: 1 }],
    },
  ],
})
