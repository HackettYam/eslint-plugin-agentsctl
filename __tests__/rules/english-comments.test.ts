/**
 * Tests for `english-comments`: Spanish prose reports while English prose,
 *  code spans, URLs and tooling directives stay valid. The cases pin the
 *  evidence families the detector combines (function words, technical
 *  vocabulary, accents, morphology and Spanish punctuation).
 */

import { RuleTester } from 'eslint'

import { englishComments } from '../../src/rules/english-comments.js'

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })

ruleTester.run('english-comments', englishComments, {
  invalid: [
    {
      code: '// Devuelve el registro del catálogo.\nconst value = 1\n',
      errors: [{ messageId: 'spanishComment' }],
    },
    {
      code: '// Configuración de la ruta de salida.\nconst value = 1\n',
      errors: [{ messageId: 'spanishComment' }],
    },
    {
      code: '// ¿El worktree está limpio?\nconst value = 1\n',
      errors: [{ messageId: 'spanishComment' }],
    },
    {
      code: '/* Operación completada por el adaptador. */\nconst value = 1\n',
      errors: [{ messageId: 'spanishComment' }],
    },
    {
      code: '/**\n * Recolecta los archivos del directorio.\n */\nconst value = 1\n',
      errors: [{ messageId: 'spanishComment' }],
    },
  ],
  valid: [
    {
      code: '// Reads the record from the catalog before returning it.\nconst value = 1\n',
    },
    {
      code: '// Calls `leerArchivo` before the adapter resolves the path.\nconst value = 1\n',
    },
    {
      code: '// See https://example.com/ruta/configuracion for the full contract.\nconst value = 1\n',
    },
    {
      code: '/* eslint-disable no-console */\nconst value = 1\n',
    },
    {
      code: '/* v8 ignore next 2 */\nconst value = 1\n',
    },
    {
      code: '// @vitest-environment jsdom\nconst value = 1\n',
    },
    {
      code: "// The fixture keeps the Spanish copy 'hola mundo' untouched.\nconst value = 1\n",
    },
  ],
})
