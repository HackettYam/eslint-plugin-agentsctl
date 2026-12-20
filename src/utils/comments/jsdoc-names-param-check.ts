/**
 * Parameter-name check of `agentsctl/jsdoc-names`, ported from the `eslint-plugin-jsdoc`
 *  `check-param-names` rule body at the composed house defaults: the tag loop (dotted skip,
 *  duplicate scan, first finding stops) over the indexed param tags, the check environment
 *  build and the deep path validation that follows a passed loop. The dead option branches
 *  (`allowExtraTrailingParamDocs`, `disableMissingParamChecks`, the `!duplicateParams`
 *  pre-scan and the `!checkDestructured` gate) are omitted at their frozen values. The
 *  duplicate/extra reports live in `jsdoc-names-param-duplicates.ts`, the branch ladder in
 *  `jsdoc-names-param-branches.ts`, the destructured-root validation in
 *  `jsdoc-names-param-destructure.ts`, the mismatch tail in
 *  `jsdoc-names-param-mismatch.ts` and the deep path validation in
 *  `jsdoc-names-param-paths.ts`.
 * @file jsdoc-names-param-check.ts
 */

import type { JsdocTagWithInline } from '@es-joy/jsdoccomment'
import type { Rule } from 'eslint'

import { isEquals, isNullish } from '../predicates.js'

import { preferredTagNameFor } from './jsdoc-model-tags.js'
import type { JsdocEntry } from './jsdoc-model-types.js'
import { getJsdocTagsDeep } from './jsdoc-names-deep.js'
import { PARAM_OPTIONS } from './jsdoc-names-options.js'
import { validateParamTag } from './jsdoc-names-param-branches.js'
import type { ParamCheckEnv } from './jsdoc-names-param-check-types.js'
import {
  findDuplicateEntry,
  reportDuplicateParam,
} from './jsdoc-names-param-duplicates.js'
import type { TagValidationInput } from './jsdoc-names-param-input-types.js'
import type { LooseParamNode } from './jsdoc-names-param-node-types.js'
import { validateParamPathsDeep } from './jsdoc-names-param-paths.js'
import { getFunctionParameterNames } from './jsdoc-names-params-extract.js'
import { getRegexFromString } from './jsdoc-names-regex.js'

/**
 * Collects the block param tags with their block index (the vendor
 *  `Object.entries(jsdoc.tags)` filter by the preferred tag name).
 * @param entry Parsed entry whose tags are collected.
 * @param targetTagName Preferred tag name the filter matches.
 * @returns Indexed param tags in block order.
 */
const collectIndexedParamTags = (
  entry: JsdocEntry,
  targetTagName: string,
): Array<[number, JsdocTagWithInline]> => {
  return (
    entry.block.tags
      .map((tag, blockIndex): [number, JsdocTagWithInline] => {
        return [blockIndex, tag]
      })
      .filter(([, tag]) => {
        return isEquals(tag.tag, targetTagName)
      })
  )
}

/**
 * Builds the check environment of one block: the compiled type gate, the indexed param
 *  tags and the state the tag loop mutates (the vendor closure state).
 * @param entry Parsed entry attached to the node.
 * @param node Function-like node of the rule visitor.
 * @param context Rule context that reports the findings.
 * @returns The check environment of the block.
 */
const buildParamCheckEnv = (
  entry: JsdocEntry,
  node: LooseParamNode | null,
  context: Rule.RuleContext,
): ParamCheckEnv => {
  const functionParameterNames = getFunctionParameterNames(node)
  const checkTypesRegex = getRegexFromString(PARAM_OPTIONS.checkTypesPattern)
  const targetTagName = preferredTagNameFor('param')
  const paramTags = collectIndexedParamTags(entry, targetTagName)
  const nonNestedNames = paramTags.filter(([, tag]) => {
    return !tag.name.includes('.')
  }).map(([, tag]) => {
    return tag.name.trim()
  })

  return {
    checkTypesRegex,
    context,
    documentsThis: nonNestedNames.includes('this'),
    dotted: 0,
    entry,
    functionParameterNames,
    paramTags,
    thisOffset: 0,
  }
}

/**
 * Validates one tag of the loop (the vendor tag body head: the duplicate report stops the
 *  loop, a dotted tag advances the offset and continues).
 * @param input Tag validation input bundle (the running offsets mutate).
 * @returns True when a finding stopped the loop.
 */
const validateLoopTag = (input: TagValidationInput): boolean => {
  const {
    env,
    index,
    tag,
  } = input
  const duplicateTag = findDuplicateEntry(
    env,
    tag,
    index,
  )
  const hasDuplicate = !isNullish(duplicateTag)
  if (hasDuplicate) {
    reportDuplicateParam(
      env,
      tag,
      duplicateTag,
    )

    return true
  }

  const isDottedTag = tag.name.includes('.')
  if (isDottedTag) {
    env.dotted += 1

    return false
  }

  return validateParamTag(input)
}

/**
 * Runs the tag loop over the indexed param tags (the vendor
 *  `paramTags.some(...)` semantics: the first finding stops the scan).
 * @param env Check environment of the block (the running offsets mutate).
 */
const runTagLoop = (env: ParamCheckEnv): void => {
  for (const [index, indexedTag] of env.paramTags.entries()) {
    const [, tag] = indexedTag
    const isStopped = validateLoopTag({
      env,
      index,
      tag,
    })
    if (isStopped) {
      break
    }
  }
}

/**
 * Runs the parameter-name validation over one attached function node (the vendor rule
 *  body): the tag loop stops at the first finding, and the deep path validation runs when
 *  the loop passed — the house default `checkDestructured: true` keeps it live, so the
 *  dead option gate is omitted.
 * @param entry Parsed entry attached to the node.
 * @param node Function-like node of the rule visitor.
 * @param context Rule context that reports the findings.
 */
export const runParamCheck = (
  entry: JsdocEntry,
  node: LooseParamNode | null,
  context: Rule.RuleContext,
): void => {
  const deepTags = getJsdocTagsDeep(entry.block, 'param')
  if (isEquals(deepTags.length, 0)) {
    return
  }

  const env = buildParamCheckEnv(
    entry,
    node,
    context,
  )
  runTagLoop(env)

  // The house default `checkDestructured: true` keeps the deep pass live after a passed loop.
  validateParamPathsDeep(env)
}
