/**
 * Unit tests for `escapeRegExp`: every regular-expression metacharacter is escaped so the
 *  value embeds verbatim into a `RegExp` source, while plain text passes through untouched.
 */

import {
  describe,
  expect,
  it,
} from 'vite-plus/test'

import { escapeRegExp } from '../../src/utils/escape-regexp.js'

describe('escapeRegExp', () => {
  it('escapes every metacharacter of the value', () => {
    expect(escapeRegExp('.*+?^${}()|[]\\')).toBe('\\.\\*\\+\\?\\^\\$\\{\\}\\(\\)\\|\\[\\]\\\\')
  })

  it('keeps plain tag names and path fragments verbatim', () => {
    expect(escapeRegExp('file')).toBe('file')
    expect(escapeRegExp('src/routes/home')).toBe('src/routes/home')
  })

  it('builds a pattern that matches the raw value exactly', () => {
    const raw = 'property.v2 (beta)'

    expect(new RegExp(escapeRegExp(raw), 'v').test(`prefix ${raw} suffix`)).toBe(true)
    expect(new RegExp(escapeRegExp(raw), 'v').test('prefix other suffix')).toBe(false)
  })

  it('mirrors the tag fixer pattern shape', () => {
    expect(new RegExp(`@${escapeRegExp('prop')}\\b`, 'v').test('replaces @prop alias')).toBe(true)
    expect(new RegExp(`@${escapeRegExp('prop')}\\b`, 'v').test('keeps @props')).toBe(false)
  })
})
