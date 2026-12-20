/**
 * Access-control checks for `agentsctl/jsdoc-access`, ported from the `eslint-plugin-jsdoc`
 *  `check-access` rule at the composed house defaults: every `@access` tag carries exactly
 *  one valid level, the generic `@access` tag does not combine with the specific
 *  access-control tags and at most one access-control tag lives in a block.
 * @file jsdoc-access.ts
 */

import type { Rule } from 'eslint'

import { isGreaterThan } from '../predicates.js'

import {
  ACCESS_COMBINED_TAGS,
  ACCESS_LEVELS,
  ACCESS_MISSING_LEVEL,
  ACCESS_MULTIPLE_TAGS,
  ACCESS_TAG_NAME,
} from './jsdoc-access-constants.js'
import { readJsdocBlocks } from './jsdoc-model-cache.js'
import { reportAtComment, reportAtTagLine } from './jsdoc-model-report.js'
import { forEachTagNamed, tagsNamed } from './jsdoc-model-tags.js'
import type { JsdocEntry } from './jsdoc-model-types.js'

/**
 * Reports the access-control findings of one parsed block: the level of every `@access` tag,
 *  the combination of the generic tag with the specific access-control tags and the count of
 *  access-control tags in the block.
 * @param entry Parsed entry the check inspects (block plus comment node).
 * @param context Rule context that reports the findings.
 */
export const runAccessChecks = (entry: JsdocEntry, context: Rule.RuleContext): void => {
  const { block, comment } = entry

  forEachTagNamed(block, ACCESS_TAG_NAME, (tag) => {
    const level = `${tag.name} ${tag.description}`.trim()
    const hasValidLevel = ACCESS_LEVELS.includes(level)
    if (!hasValidLevel) {
      reportAtTagLine(context, {
        comment,
        messageId: ACCESS_MISSING_LEVEL,
        tag,
      })
    }
  })

  const { length: accessCount } = tagsNamed(block, ACCESS_TAG_NAME)
  const { length: specificCount } = block.tags.filter((tag) => {
    return ACCESS_LEVELS.includes(tag.tag)
  })
  const hasBothShapes = (
    isGreaterThan(accessCount, 0) && isGreaterThan(specificCount, 0)
  )
  if (hasBothShapes) {
    reportAtComment(
      context,
      comment,
      ACCESS_COMBINED_TAGS,
    )
  }

  const exceedsSingleAccess = (
    isGreaterThan(accessCount, 1) || isGreaterThan(specificCount, 1)
  )
  if (exceedsSingleAccess) {
    reportAtComment(
      context,
      comment,
      ACCESS_MULTIPLE_TAGS,
    )
  }
}

/**
 * Runs the access checks over every parsed JSDoc block of the file (the shared cache feed):
 *  the reports keep the source order of the cached blocks.
 * @param context Rule context that reports the findings.
 */
export const runFileAccessChecks = (context: Rule.RuleContext): void => {
  for (const entry of readJsdocBlocks(context.sourceCode)) {
    runAccessChecks(entry, context)
  }
}
