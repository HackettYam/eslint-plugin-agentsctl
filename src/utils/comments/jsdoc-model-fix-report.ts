/**
 * Finding reporter and mutation fixer of the ported `eslint-plugin-jsdoc` rules: the port
 *  of the vendor `reportJSDoc` (message ids, vendor anchor semantics, suggestions as block
 *  mutations) plus the `makeFix` round trip — the block is cloned first, so the shared
 *  model cache is never corrupted by a fixer, and the comment range is replaced with the
 *  `stringify` output of the mutated clone.
 * @file jsdoc-model-fix-report.ts
 */

import type { JsdocBlockWithInline } from '@es-joy/jsdoccomment'
import { stringify } from 'comment-parser'
import type { Rule } from 'eslint'

import { asReportNode } from '../components/node.js'

import { resolveFindingLoc } from './jsdoc-model-fix-loc.js'
import { removeCommentFix } from './jsdoc-model-fix-remove.js'
import { rewireSpecs } from './jsdoc-model-fix-tokens.js'
import type { JsdocFinding, MutationFixInput } from './jsdoc-model-fix-types.js'
import type { JsdocEntry } from './jsdoc-model-types.js'

/**
 * Rebuilds the comment text from a mutated block clone (the `stringify` round trip is
 *  identity, so the text matches the original until the mutation changes it). An empty
 *  replacement removes the comment, including the preceding indentation, exactly as the
 *  vendor `makeFix` does.
 * @param input Mutation fix input bundle.
 * @returns The fix(es) producing the rebuilt comment text.
 */
const mutationFix = (input: MutationFixInput): Rule.Fix | Rule.Fix[] => {
  const {
    entry,
    fixer,
    mutate,
    specRewire,
  } = input
  const clone = structuredClone<JsdocBlockWithInline>(entry.block)
  mutate(clone)

  if (specRewire) {
    rewireSpecs(clone)
  }

  const replacement = stringify(clone)
  if (replacement) {
    return fixer.replaceTextRange(entry.comment.range, replacement)
  }

  return removeCommentFix(entry, fixer)
}

/**
 * Builds the ESLint fixer of a mutation finding over the given entry.
 * @param entry Parsed entry the fixer operates over.
 * @param mutate Token mutation applied to the block clone (mutates in place).
 * @param specRewire Whether the tag line copies rewire the block source before stringify.
 * @returns The ESLint fixer producing the rebuilt comment text.
 */
const blockMutationFixer = (
  entry: JsdocEntry,
  mutate: (block: JsdocBlockWithInline) => void,
  specRewire = false,
): Rule.ReportFixer => {
  return (fixer) => {
    return mutationFix({
      entry,
      fixer,
      mutate,
      specRewire,
    })
  }
}

/**
 * Reports a ported finding with the vendor anchor semantics and the comment node attached
 *  (the vendor `reportJSDoc` port over rule message ids).
 * @param context Rule context that reports the finding.
 * @param entry Parsed entry the finding anchors at.
 * @param finding Finding descriptor (message id, anchor, fixers and suggestions).
 */
export const reportJsdocFinding = (
  context: Rule.RuleContext,
  entry: JsdocEntry,
  finding: JsdocFinding,
): void => {
  const specRewire = finding.specRewire ?? false

  context.report({
    data: finding.data,
    fix: (
      finding.mutate
        ? blockMutationFixer(
          entry,
          finding.mutate,
          specRewire,
        )
        : finding.fixer ?? null
    ),
    loc: resolveFindingLoc(entry, finding.jsdocLoc),
    messageId: finding.messageId,
    node: asReportNode(entry.comment),
    suggest: finding.suggestions?.map((suggestion) => {
      return {
        desc: suggestion.desc,
        fix: blockMutationFixer(
          entry,
          suggestion.mutate,
          specRewire,
        ),
      }
    }),
  })
}
