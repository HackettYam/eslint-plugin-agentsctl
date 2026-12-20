/**
 * Exercise `max-file-lines`: the whole-file budget counts every physical
 *  line (blanks included), fires once at the file root with the extraction
 *  prescription, exempts the `allow` suffixes and works on every hosted
 *  dialect root (JS `Program` and the css `StyleSheet`).
 */

import css from '@eslint/css'
import { RuleTester } from 'eslint'

import { maxFileLines } from '../../src/rules/max-file-lines.js'

const MAX_LINES = 300
const OVER_LINES = 301

/**
 * Builds `count` physical source lines for the snippet under test.
 * @param count How many physical lines the snippet must contain.
 * @returns The joined source text with that many lines.
 */
const manyLines = (count: number): string => Array.from({ length: count }, (_unused, index) => `const item${index} = ${index}`).join('\n')

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })

ruleTester.run('max-file-lines', maxFileLines, {
  invalid: [
    {
      code: manyLines(OVER_LINES),
      errors: [
        {
          data: { count: OVER_LINES, max: MAX_LINES },
          messageId: 'excess',
        },
      ],
      filename: '/repo/docs/theme.md',
      options: [{ max: MAX_LINES }],
    },
    {
      code: manyLines(OVER_LINES),
      errors: [{ messageId: 'excess' }],
      filename: '/repo/docs/theme.md',
    },
  ],
  valid: [
    {
      code: manyLines(MAX_LINES),
      filename: '/repo/docs/theme.md',
      options: [{ max: MAX_LINES }],
    },
    {
      code: manyLines(OVER_LINES),
      filename: '/repo/AGENTS.md',
      options: [{ allow: ['AGENTS.md'], max: MAX_LINES }],
    },
    {
      code: '// File with a trailing newline keeps its physical count.\nconst value = 1\n',
      filename: '/repo/docs/theme.md',
      options: [{ max: MAX_LINES }],
    },
  ],
})

/*
 * The css dialect rides the same RuleTester with the language plugin
 *  registered at the tester level: the StyleSheet-root case proves the
 *  union visitor reaches the css language too.
 */
const cssRuleTester = new RuleTester({
  language: 'css/css',
  languageOptions: { tolerant: true },
  plugins: { css },
})

cssRuleTester.run('max-file-lines', maxFileLines, {
  invalid: [
    {
      code: Array.from({ length: OVER_LINES }, (_unused, index) => `.item-${index} { display: grid; }`).join('\n'),
      errors: [{ messageId: 'excess' }],
      filename: 'ui/preview/01-canvas-story.css',
      options: [{ max: MAX_LINES }],
    },
  ],
  valid: [
    {
      code: '.item-canvas { display: grid; }\n',
      filename: 'ui/preview/01-canvas-story.css',
      options: [{ max: MAX_LINES }],
    },
  ],
})
