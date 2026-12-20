/**
 * Tests for the JSDoc quality helpers: the parser keeps summary and tags
 *  apart, the prose checks detect placeholders, the budgets reject thin
 *  descriptions and the option resolver applies the canonical defaults.
 */

import {
  describe,
  expect,
  it,
} from 'vite-plus/test'

import { parseJsdoc } from '../../src/utils/comments/jsdoc-parse.js'
import {
  contentWordCount,
  isFlatDescription,
  normalizeDescription,
} from '../../src/utils/comments/jsdoc-prose.js'
import {
  JSDOC_QUALITY_DEFAULTS,
  jsdocIssues,
  resolveJsdocQualityOptions,
} from '../../src/utils/comments/jsdoc-quality.js'
import { parseTag } from '../../src/utils/comments/jsdoc-tag.js'

describe('parseJsdoc', () => {
  it('separates the summary from tags and folds continuation lines', () => {
    const body = '*\n * Reads the workspace manifest.\n * @param root Workspace root directory.\n *  Continuation of the parameter role.\n * @returns Parsed manifest with its schema.\n'

    expect(parseJsdoc(body)).toEqual({
      summary: 'Reads the workspace manifest.',
      tags: [
        {
          description: 'Workspace root directory. Continuation of the parameter role.',
          line: 2,
          name: 'param',
          subject: 'root',
        },
        {
          description: 'Parsed manifest with its schema.',
          line: 4,
          name: 'returns',
          subject: '',
        },
      ],
    })
  })

  it('parses an inline JSDoc block and ignores blank lines', () => {
    expect(parseJsdoc('* Reads the cached manifest. ')).toEqual({
      summary: 'Reads the cached manifest.',
      tags: [],
    })
  })
})

describe('parseTag', () => {
  it('splits the subject from an unbracketed description', () => {
    expect(parseTag('param root Workspace root directory.', 1)).toEqual({
      description: 'Workspace root directory.',
      line: 1,
      name: 'param',
      subject: 'root',
    })
  })

  it('strips brackets and default values from the subject', () => {
    expect(parseTag('param [mode=fast] Execution mode chosen by the caller.', 2)).toEqual({
      description: 'Execution mode chosen by the caller.',
      line: 2,
      name: 'param',
      subject: 'mode',
    })
  })

  it('strips a type annotation before reading the subject', () => {
    expect(parseTag('param {string} root Workspace root directory.', 3)).toEqual({
      description: 'Workspace root directory.',
      line: 3,
      name: 'param',
      subject: 'root',
    })
  })

  it('keeps an unclosed type annotation inside the subject', () => {
    expect(parseTag('param {string root Workspace root directory.', 4)).toEqual({
      description: 'root Workspace root directory.',
      line: 4,
      name: 'param',
      subject: '{string',
    })
  })

  it('accepts a tag without description or subject', () => {
    expect(parseTag('returns', 5)).toEqual({
      description: '',
      line: 5,
      name: 'returns',
      subject: '',
    })
  })

  it('leaves the whole payload as description for value tags', () => {
    expect(parseTag('throws When the manifest file is missing.', 6)).toEqual({
      description: 'When the manifest file is missing.',
      line: 6,
      name: 'throws',
      subject: '',
    })
  })
})

describe('normalizeDescription', () => {
  it('lowercases, strips accents, backticks and trailing punctuation', () => {
    expect(normalizeDescription('  The `Caché` of the operation. ')).toBe('cache of the operation')
  })
})

describe('contentWordCount', () => {
  it('counts content words while ignoring English function words', () => {
    expect(contentWordCount('The value of the operation')).toBe(2)
  })
})

describe('isFlatDescription', () => {
  it('rejects English placeholder phrases', () => {
    expect(isFlatDescription('Result of the operation.')).toBe(true)
    expect(isFlatDescription('Value of the operation')).toBe(true)
  })

  it('rejects placeholder phrases from the regex families', () => {
    expect(isFlatDescription('State of the operation')).toBe(true)
  })

  it('keeps concrete behavior free of flags', () => {
    expect(isFlatDescription('Reads the workspace manifest.')).toBe(false)
  })

  it('does not flag an empty description', () => {
    expect(isFlatDescription('')).toBe(false)
  })
})

describe('jsdocIssues', () => {
  it('reports the summary and every offending tag in source order', () => {
    const options = resolveJsdocQualityOptions()
    const body = '*\n * Result of the operation.\n * @param root Value of the operation.\n * @returns Nope.\n * @property enabled Props.\n'

    expect(jsdocIssues(body, options)).toEqual([
      {
        line: 0,
        messageId: 'summaryFlat',
        subject: '',
        text: 'Result of the operation.',
      },
      {
        line: 2,
        messageId: 'paramFlat',
        subject: 'root',
        text: 'Value of the operation.',
      },
      {
        line: 3,
        messageId: 'returnsTooShort',
        subject: '',
        text: 'Nope.',
      },
      {
        line: 4,
        messageId: 'propertyFlat',
        subject: 'enabled',
        text: 'Props.',
      },
    ])
  })
})

describe('resolveJsdocQualityOptions', () => {
  it('applies the canonical budgets when no override is present', () => {
    expect(resolveJsdocQualityOptions()).toEqual(JSDOC_QUALITY_DEFAULTS)
    expect(JSDOC_QUALITY_DEFAULTS).toEqual({
      minParamWords: 3,
      minPropertyWords: 2,
      minReturnsWords: 3,
      minSummaryWords: 3,
    })
  })

  it('keeps every explicit budget override', () => {
    expect(resolveJsdocQualityOptions({
      minParamWords: 4,
      minPropertyWords: 3,
      minReturnsWords: 5,
      minSummaryWords: 2,
    })).toEqual({
      minParamWords: 4,
      minPropertyWords: 3,
      minReturnsWords: 5,
      minSummaryWords: 2,
    })
  })
})
