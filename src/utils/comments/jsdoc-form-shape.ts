/**
 * Shape checks of `agentsctl/jsdoc-form`, ported from the `eslint-plugin-jsdoc` rules they
 *  replace at the composed house defaults: `check-alignment` (default `innerIndent: 1`) and
 *  `require-asterisk-prefix` (mode `always`, no tag map). Every check reports at most once
 *  per comment, and the fixers rebuild the comment text — alignment from the raw lines, the
 *  prefix fix through the token round trip.
 * @file jsdoc-form-shape.ts
 */

import { isDefined, isEquals } from '../predicates.js'

import { stringifyJsdocForm } from './jsdoc-form-parse.js'
import type { FormCheckParams } from './jsdoc-form-types.js'

/**
 * Alignment check (`jsdoc/check-alignment` port): every star-shaped line keeps its asterisk
 *  at the base indent column plus the inner blank; prose lines without a prefix belong to
 *  the prefix check and stay out here. The first misaligned line reports and the fixer
 *  realigns the whole comment.
 * @param params Check bundle of the comment under inspection.
 * @param params.comment Comment node that anchors the finding in source.
 * @param params.context Rule context that reports findings and reads source text.
 * @param params.indent Whitespace prefix of the comment opener line.
 * @param params.raw Raw comment text from opener through closing marker.
 */
export const checkAlignment = (params: FormCheckParams): void => {
  const {
    comment,
    context,
    indent,
    raw,
  } = params
  const indentLevel = indent.length + 1
  const misaligned = (
    raw
      .split('\n')
      .slice(1)
      .map((line, number) => {
        const beforeAsterisk = line.split('*')[0] ?? ''

        return {
          number,
          part: beforeAsterisk,
        }
      })
      .filter(({ part }) => {
        return !part.trimStart().length
      })
      .find(({ part }) => {
        return !isEquals(part.length, indentLevel)
      })
  )
  if (!isDefined(misaligned)) return
  context.report({
    fix: (fixer) => {
      return fixer.replaceTextRange(comment.range, raw.split('\n')
        .map((line, index) => {
          const beforeAsterisk = line.split('*')[0] ?? ''
          const isIgnored = !index || beforeAsterisk.trimStart().length

          return isIgnored ? line : `${indent} ${line.trimStart()}`
        })
        .join('\n'))
    },
    messageId: 'alignment',
    node: comment,
  })
}

/**
 * Prefix check (`jsdoc/require-asterisk-prefix` port, mode `always`): every line of the
 *  block starts with the asterisk delimiter — the closer without a tag is exempt. The fix
 *  inserts the delimiter through the token round trip, naming the base indent when the line
 *  holds none.
 * @param params Check bundle of the comment under inspection.
 * @param params.block Parsed comment block whose lines the check inspects.
 * @param params.comment Comment node that anchors the finding in source.
 * @param params.context Rule context that reports findings and reads source text.
 * @param params.indent Whitespace prefix of the comment opener line.
 */
export const checkAsteriskPrefix = (params: FormCheckParams): void => {
  const {
    block,
    comment,
    context,
    indent,
  } = params
  const failing = block.source.find(({ tokens }) => {
    const {
      delimiter,
      end,
      tag,
    } = tokens
    const isCloserWithoutTag = Boolean(end) && !tag
    if (isCloserWithoutTag) return false

    return !delimiter
  })
  if (!isDefined(failing)) return
  context.report({
    fix: (fixer) => {
      const { tokens } = failing
      const needsIndent = !tokens.start
      if (needsIndent) tokens.start = `${indent} `
      tokens.delimiter = '*'
      const carriesContent = Boolean(tokens.tag || tokens.description)
      tokens.postDelimiter = carriesContent ? ' ' : ''

      return fixer.replaceTextRange(comment.range, stringifyJsdocForm(block))
    },
    messageId: 'asteriskPrefix',
    node: comment,
  })
}
