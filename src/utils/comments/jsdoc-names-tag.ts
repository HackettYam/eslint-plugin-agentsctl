/**
 * Tag-name check loop of `agentsctl/jsdoc-names`, ported from the
 *  `eslint-plugin-jsdoc` `check-tag-names` rule at the composed house defaults
 *  (`typed: true`, fixer live, `jsxTags: false` so the JSX exemption gate is dead and
 *  omitted): the per-tag dispatch (relocation, typed redundancy, validity and preference)
 *  and the inline scan.
 * @file jsdoc-names-tag.ts
 */

import type { Rule } from 'eslint'

import { escapeRegExp } from '../escape-regexp.js'
import { isEquals } from '../predicates.js'

import { reportJsdocFinding } from './jsdoc-model-fix-report.js'
import type { JsdocEntry } from './jsdoc-model-types.js'
import { MESSAGE_IDS } from './jsdoc-names-constants.js'
import { TAG_OPTIONS } from './jsdoc-names-options.js'
import { reportInvalidInlineTags } from './jsdoc-names-tag-inline.js'
import { buildRelocationFixer } from './jsdoc-names-tag-relocate-fix.js'
import { isRelocatablePropertyTag } from './jsdoc-names-tag-relocation.js'
import { checkTagForTypedValidity } from './jsdoc-names-tag-typed.js'
import type {
  LooseVisitorNode,
  TagCheckEnv,
  TagEntry,
  TagValidationInput,
} from './jsdoc-names-tag-types.js'
import {
  isValidTagName,
  preferredTagFor,
} from './jsdoc-names-tag-valid.js'

/**
 * Reports a relocatable property tag with the block-level relocation fixer (the vendor
 *  relocation branch: the `@property` tag names the typed redundancy, the `@prop` alias
 *  names the preference replacement).
 * @param env Check environment of the block.
 * @param relocationFixer Block-level relocation fixer of the block.
 * @param tag Tag currently validated.
 */
const reportRelocatableTag = (
  env: TagCheckEnv,
  relocationFixer: Rule.ReportFixer,
  tag: TagEntry,
): void => {
  const isPropertyTag = isEquals(tag.tag, 'property')
  reportJsdocFinding(env.context, env.entry, {
    data: (
      isPropertyTag
        ? {
          tag: tag.tag,
        }
        : {
          preferred: 'property',
          tagName: tag.tag,
        }
    ),
    fixer: relocationFixer,
    jsdocLoc: tag,
    messageId: (
      isPropertyTag
        ? MESSAGE_IDS.tagRedundantTyped
        : MESSAGE_IDS.tagPreferenceReplace
    ),
  })
}

/**
 * Reports the preference replacement of a tag whose canonical name differs (the vendor
 *  preference branch: the comment text is rewritten with the first alias occurrence
 *  replaced).
 * @param env Check environment of the block.
 * @param tag Tag currently validated.
 */
const reportPreferenceReplacement = (env: TagCheckEnv, tag: TagEntry): void => {
  const preferred = preferredTagFor(tag.tag)
  const isCanonical = isEquals(preferred, tag.tag)
  if (isCanonical) {
    return
  }

  reportJsdocFinding(env.context, env.entry, {
    data: {
      preferred,
      tagName: tag.tag,
    },
    fixer: (fixer) => {
      const commentText = env.entry.text.slice(
        env.entry.comment.range[0],
        env.entry.comment.range[1],
      )
      const replacement = commentText.replace(
        new RegExp(`@${escapeRegExp(tag.tag)}\\b`, 'v'),
        `@${preferred}`,
      )

      return fixer.replaceText(env.entry.comment, replacement)
    },
    jsdocLoc: tag,
    messageId: MESSAGE_IDS.tagPreferenceReplace,
  })
}

/**
 * Validates one tag of the loop (the vendor per-tag body: the relocation branch, the typed
 *  redundancy and the validity gate — the `typed` and `enableFixer` literals are frozen
 *  `true`, so their gates reduce away).
 * @param input Validation input bundle of the tag.
 * @returns True when the tag was handled by a specialized branch.
 */
const validateOneTag = (input: TagValidationInput): boolean => {
  const {
    env,
    relocationFixer,
    tag,
    tagIndex,
  } = input

  const isRelocatable = Boolean(relocationFixer) && isRelocatablePropertyTag(tag.tag)
  if (isRelocatable) {
    reportRelocatableTag(
      env,
      relocationFixer as Rule.ReportFixer,
      tag,
    )

    return true
  }

  if (checkTagForTypedValidity(
    env,
    tag,
    tagIndex,
  )) {
    return true
  }

  if (!isValidTagName(tag.tag)) {
    reportJsdocFinding(env.context, env.entry, {
      data: {
        tagName: tag.tag,
      },
      jsdocLoc: tag,
      messageId: MESSAGE_IDS.tagInvalidName,
    })

    return true
  }

  reportPreferenceReplacement(env, tag)

  return false
}

/**
 * Runs the tag-name checks over one parsed entry (the vendor `check-tag-names` body: the
 *  per-tag loop over the block tags plus the inline tag scan at the end).
 * @param entry Parsed entry the checks run over.
 * @param node Visitor node the comment attached to, `null` for the unclaimed tail.
 * @param context Rule context that reports the findings.
 */
export const runTagCheck = (
  entry: JsdocEntry,
  node: unknown,
  context: Rule.RuleContext,
): void => {
  const env: TagCheckEnv = {
    context,
    entry,
    node: node ? (node as LooseVisitorNode) : null,
  }
  const hasVisitorNode = env.node !== null
  const relocationFixer = (
    hasVisitorNode
      ? buildRelocationFixer(
        entry,
        context.sourceCode,
        node,
      )
      : null
  )
  for (const [tagIndex, tag] of entry.block.tags.entries()) {
    validateOneTag({
      env,
      relocationFixer,
      tag,
      tagIndex,
    })
  }

  reportInvalidInlineTags(
    entry,
    context,
    TAG_OPTIONS.inlineTags,
  )
}
