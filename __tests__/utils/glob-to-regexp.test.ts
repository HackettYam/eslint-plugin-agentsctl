/*
 * Property suites over the glob translation: the grammar never lies about the path it matches.
 *  The `\u0000`/`\u0001` placeholder code points are excluded from the generated paths because
 *  they are the DOCUMENTED wildcards of the pattern side, not path content.
 */
import * as fc from 'fast-check'
import {
  describe,
  expect,
  it,
} from 'vitest'

import { globToRegExp } from '../../src/utils/glob-to-regexp.js'

/** Alphabet of literal path content: every regex-special char stays literal, no glob metachars. */
const LITERAL_ALPHABET = [
  'a',
  'b',
  '.',
  '+',
  '?',
  '^',
  '$',
  '{',
  '}',
  '(',
  ')',
  '|',
  '!',
  '-',
  '_',
  '0',
  '9',
  '/',
  ' ',
] as const

/** Segment alphabet for star middles: any non-slash, non-wildcard content. */
const SEGMENT_ALPHABET = [
  'a',
  'b',
  'c',
  '.',
  '-',
  '_',
  '0',
  '9',
  ' ',
] as const

const literalPatternArb = (
  fc
    .array(fc.constantFrom(...LITERAL_ALPHABET), { minLength: 1, maxLength: 24 })
    .map((chars) => chars.join(''))
)
const segmentTextArb = (
  fc
    .array(fc.constantFrom(...SEGMENT_ALPHABET), { maxLength: 16 })
    .map((chars) => chars.join(''))
)
const segmentArb = segmentTextArb.filter((segment) => segment !== '')

const nestedPathArb = fc.array(segmentArb, { minLength: 1, maxLength: 5 })

describe('globToRegExp properties', () => {
  it('a literal glob matches exactly itself, never a longer or shorter path', () => {
    fc.assert(
      fc.property(literalPatternArb, (pattern) => {
        const matcher = globToRegExp(pattern)

        expect(matcher.test(pattern)).toBe(true)
        expect(matcher.test(`${pattern}tail`)).toBe(false)
        expect(matcher.test(pattern.slice(0, -1))).toBe(false)
      }),
      { numRuns: 50 },
    )
  })

  it('a star matches any middle inside one segment but never crosses a slash', () => {
    fc.assert(
      fc.property(
        segmentTextArb,
        segmentTextArb,
        segmentTextArb,
        (head, middle, tail) => {
          const matcher = globToRegExp(`${head}*${tail}`)

          expect(matcher.test(`${head}${middle}${tail}`)).toBe(true)
          expect(matcher.test(`${head}${middle}/${tail}`)).toBe(false)
        },
      ),
      { numRuns: 50 },
    )
  })

  it('a double star matches every path shape, nested or not, zero segments included', () => {
    fc.assert(
      fc.property(nestedPathArb, (segments) => {
        const nested = segments.join('/')
        const leaf = segments[segments.length - 1] ?? ''

        expect(globToRegExp('**').test(nested)).toBe(true)
        expect(globToRegExp('**').test('')).toBe(true)
        expect(globToRegExp(`**/${leaf}`).test(leaf)).toBe(true)
        expect(globToRegExp(`**/${leaf}`).test(`head/${leaf}`)).toBe(true)
        expect(globToRegExp(`**/${leaf}`).test(`a/b/${leaf}`)).toBe(true)
      }),
      { numRuns: 40 },
    )
  })

  it('the star and the double star disagree exactly when a slash appears in the match', () => {
    fc.assert(
      fc.property(segmentTextArb, segmentTextArb, (middle, tail) => {
        const flatMatch = globToRegExp('src*').test(`src${middle}${tail}`)
        const slashMatch = globToRegExp('src*').test(`src${middle}/${tail}`)
        const nestedMatch = globToRegExp('src**').test(`src${middle}/${tail}`)

        expect(flatMatch).toBe(true)
        expect(slashMatch).toBe(false)
        expect(nestedMatch).toBe(true)
      }),
      { numRuns: 40 },
    )
  })
})
