/**
 * Relocation fixer assembly of the property relocation of the tag-name check of
 *  `agentsctl/jsdoc-names`, ported from the `eslint-plugin-jsdoc` `check-tag-names` rule:
 *  the object probe, the tag selection and the two fixer branches (relocation or strip).
 * @file jsdoc-names-tag-relocate-fix.ts
 */

import type { JsdocTagWithInline } from '@es-joy/jsdoccomment'
import type { Rule, SourceCode } from 'eslint'

import { isEquals, isGreaterThan } from '../predicates.js'

import { removeCommentFix } from './jsdoc-model-fix-remove.js'
import type { JsdocEntry } from './jsdoc-model-types.js'
import { relocationFixes } from './jsdoc-names-tag-relocate-fixes.js'
import {
  buildRelocationMoves,
  stripPropertyTags,
} from './jsdoc-names-tag-relocate-moves.js'
import { getAttachedObjectProperties } from './jsdoc-names-tag-relocation.js'

/**
 * Builds the stripped-comment fixer of the strip branch (the vendor strip fallback: the
 *  tags strip in one step, or the whole comment is removed when nothing remains).
 * @param entry Parsed entry the strip operates over.
 * @param tags Property tags of the block.
 * @returns The ESLint fixer of the strip.
 */
const buildStripFixer = (
  entry: JsdocEntry,
  tags: JsdocTagWithInline[],
): Rule.ReportFixer => {
  return (fixer) => {
    const stripped = stripPropertyTags(entry, tags)
    if (stripped) {
      return fixer.replaceText(entry.comment, stripped)
    }

    return removeCommentFix(entry, fixer)
  }
}

/**
 * Builds the relocation fixer of the tag loop (the vendor `getPropertyRelocationFixer`):
 *  every relocatable description moves onto its object property in one pass, or the tags
 *  strip in one step when the object is not fully recognized.
 * @param entry Parsed entry the fixer operates over.
 * @param sourceCode Source code of the lint pass.
 * @param node Visitor node of the check.
 * @returns The ESLint fixer of the relocation, `null` when it does not apply.
 */
export const buildRelocationFixer = (
  entry: JsdocEntry,
  sourceCode: SourceCode,
  node: unknown,
): Rule.ReportFixer | null => {
  const properties = getAttachedObjectProperties(node)
  if (!properties) {
    return null
  }

  const propertyTags = entry.block.tags.filter((tag) => {
    return isEquals(tag.tag, 'property') || isEquals(tag.tag, 'prop')
  })
  const hasPropertyTags = isGreaterThan(propertyTags.length, 0)
  if (!hasPropertyTags) {
    return null
  }

  const outcome = buildRelocationMoves({
    entry,
    properties,
    sourceCode,
    tags: propertyTags,
  })
  if (!outcome.canRelocate) {
    return buildStripFixer(entry, propertyTags)
  }

  return (fixer) => {
    return relocationFixes({
      entry,
      fixer,
      moves: outcome.moves,
      sourceCode,
    })
  }
}
