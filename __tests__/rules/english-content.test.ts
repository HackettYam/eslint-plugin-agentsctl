/**
 * Tests for `english-content`: Spanish prose in string values reports while
 *  English strings, code spans, URLs, regex literals and JSX text (owned by
 *  `i18n-copy-ban`) stay valid. Path exemptions keep the exempt zones silent.
 */

import { RuleTester } from 'eslint'
import { parser as typescriptParser } from 'typescript-eslint'

import { englishContent } from '../../src/rules/english-content.js'

const ruleTester = new RuleTester({
  languageOptions: {
    parser: typescriptParser,
    parserOptions: { ecmaFeatures: { jsx: true } },
    sourceType: 'module',
  },
})

ruleTester.run('english-content', englishContent, {
  invalid: [
    {
      code: "const copy = 'Devuelve el registro del catálogo.'\n",
      errors: [{ messageId: 'spanishContent' }],
    },
    {
      code: "throw new Error('Configuración de la ruta de salida.')\n",
      errors: [{ messageId: 'spanishContent' }],
    },
    {
      code: 'const title = `¿El worktree está limpio?`\n',
      errors: [{ messageId: 'spanishContent' }],
    },
    {
      code: 'const summary = `Operación completada por el adaptador (${issue.id}).`\n',
      errors: [{ messageId: 'spanishContent' }],
    },
  ],
  valid: [
    {
      code: "const copy = 'Reads the record from the catalog before returning it.'\n",
    },
    {
      code: "const label = 'Calls `leerArchivo` before the adapter resolves the path.'\n",
    },
    {
      code: 'const link = "See https://example.com/ruta/configuracion for the contract."\n',
    },
    {
      // Regex literals describe pattern syntax, never prose.

      code: 'const pattern = /(ruptura|catálogo)/gu\n',
    },
    {
      // JSX attribute values stay under the i18n copy ban ownership.

      code: "const view = <span title='Operación completada'>{copy}</span>\n",
    },
    {
      // Numbers keep their real types.

      code: 'const count = 42\n',
    },
    {
      code: "const copy = 'Devuelve el registro del catálogo.'\n",
      filename: 'docs/reference.md.ts',
    },

    {
      code: "const copy = 'Devuelve el registro del catálogo.'\n",
      filename: 'src/i18n/resources/es/harness.ts',
    },
  ],
})
