/**
 * Tests for the comment language helpers: the tokenizer drops code and
 *  URLs, the signal counts each evidence family, the detector keeps English
 *  prose valid and the directive guard protects tooling comments.
 */

import {
  describe,
  expect,
  it,
} from 'vite-plus/test'

import { isDirectiveComment } from '../../src/utils/comments/directives.js'
import {
  isSpanishComment,
  languageSignal,
  proseTokens,
} from '../../src/utils/comments/language.js'

describe('proseTokens', () => {
  it('drops inline code and URLs before tokenizing', () => {
    const tokens = proseTokens('Calls `leerArchivo` at https://x.dev/ruta now')

    expect(tokens).toEqual([
      'calls',
      'at',
      'now',
    ])
  })
})

describe('languageSignal', () => {
  it('counts function words, content words and accented tokens', () => {
    const signal = languageSignal('directorio archivo inglés')

    expect(signal).toEqual({
      accentedTokens: 1,
      englishStopwords: 0,
      morphologyTokens: 0,
      spanishStopwords: 0,
      spanishWords: 2,
    })
  })
})

describe('isSpanishComment', () => {
  it('detects Spanish function words that dominate the English hypothesis', () => {
    expect(isSpanishComment('Devuelve el nombre del recurso.')).toBe(true)
  })

  it('detects accented prose even in a very short comment', () => {
    expect(isSpanishComment('código')).toBe(true)
  })

  it('detects Spanish morphology beside Spanish vocabulary', () => {
    expect(isSpanishComment('procesando datos del store')).toBe(true)
  })

  it('detects Spanish content words without function words', () => {
    expect(isSpanishComment('directorio archivo')).toBe(true)
  })

  it('detects a single Spanish word in an English-free comment', () => {
    expect(isSpanishComment('archivo')).toBe(true)
  })

  it('detects Spanish question punctuation', () => {
    expect(isSpanishComment('¿listo?')).toBe(true)
  })

  it('keeps English prose with isolated technical nouns valid', () => {
    expect(isSpanishComment('The worker stores the control plan in the local config.')).toBe(false)
  })

  it('keeps English template prose with shared Latin roots valid', () => {
    expect(isSpanishComment('Describe the workflow and produce evidence.')).toBe(false)
  })

  it('ignores JSDoc tag names and subjects when scoring prose', () => {
    const comment = '* Maps the route.\n * @param ruta Path segment.\n * @param valor Stored value.'

    expect(isSpanishComment(comment)).toBe(false)
  })
})

describe('isDirectiveComment', () => {
  it('recognizes every exact tooling directive form', () => {
    const forms = [
      '@jest-environment node',
      '@ts-ignore unused variable',
      '@vitest-environment jsdom',
      'c8 ignore next',
      'eslint-disable no-console',
      'eslint-enable no-console',
      'eslint-env browser',
      'istanbul ignore next',
      'prettier-ignore',
      'v8 ignore next 3',
    ]

    for (const form of forms) {
      expect(isDirectiveComment(form)).toBe(true)
    }
  })

  it('strips the comment marker before matching', () => {
    expect(isDirectiveComment('* eslint-disable no-console')).toBe(true)
  })

  it('keeps prose comments outside the directive surface', () => {
    expect(isDirectiveComment('Returns the cached value')).toBe(false)
    expect(isDirectiveComment('TODO tighten the guard')).toBe(false)
  })

  it('keeps config-file headers outside the directive surface', () => {
    expect(isDirectiveComment('eslint.config.ts — agentsctl monorepo')).toBe(false)
    expect(isDirectiveComment('eslint-mdlint.config.ts — markdownlint second pass')).toBe(false)
  })
})
