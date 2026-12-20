/**
 * Typed-redundancy checks of the tag-name check of `agentsctl/jsdoc-names`, ported from
 *  the `eslint-plugin-jsdoc` `check-tag-names` rule at the composed house defaults
 *  (`typed: true` with the fixer live, so the fixer gate reduces away): the
 *  always-redundant list with the access-tag class-member exemption, the ambient-context
 *  walk (`declare`/`.d.ts`), the name requirement and the tag-removal fixer.
 * @file jsdoc-names-tag-typed.ts
 */

import { isEquals, isUndefined } from '../predicates.js'

import { reportJsdocFinding } from './jsdoc-model-fix-report.js'
import { changeTagFirstLine } from './jsdoc-model-fix-tag-change.js'
import { removeTagAt } from './jsdoc-model-fix-tag.js'
import { MESSAGE_IDS, TAG_SETS } from './jsdoc-names-constants.js'
import type { TypedRedundancyInput } from './jsdoc-names-tag-typed-types.js'
import {
  type TagCheckEnv,
  type TagEntry,
  type LooseVisitorNode,
} from './jsdoc-names-tag-types.js'

/**
 * Tells whether the visitor node is a class member (the vendor `isClassMember`: the parent
 *  is the class body, where TypeScript owns the access modifiers).
 * @param node Visitor node of the check, `null` for the unclaimed tail.
 * @returns True when the node sits inside a class body.
 */
const isClassMember = (node: LooseVisitorNode | null): boolean => {
  return isEquals(node?.parent?.type, 'ClassBody')
}

/**
 * Walks the parent chain of a node to tell whether it sits in an ambient context (the
 *  vendor `isInAmbientContext`: the `declare` flag over the chain, or the ambient filename
 *  at the `Program` root).
 * @param env Check environment of the block.
 * @param subNode Node the walk starts at.
 * @returns True when the chain carries a `declare` flag or the file is ambient.
 */
const isInAmbientContext = (env: TagCheckEnv, subNode: LooseVisitorNode): boolean => {
  if (isEquals(subNode.type, 'Program')) {
    return env.context.filename.endsWith('.d.ts')
  }

  const isDeclared = Boolean(
    (subNode as { declare?: boolean | undefined }).declare,
  )

  return isDeclared || Boolean(subNode.parent && isInAmbientContext(env, subNode.parent))
}

/**
 * Tells whether a tag is redundant outside ambient contexts in the typed mode (the vendor
 *  `tagIsRedundantWhenTyped`): the outside-declare list membership with the `default`
 *  exemption and the ambient-context gates.
 * @param env Check environment of the block.
 * @param tagName Tag name as written in the comment.
 * @returns True when the tag is redundant outside the ambient contexts.
 */
const isRedundantOutsideDeclare = (env: TagCheckEnv, tagName: string): boolean => {
  const isListed = (
    (
      TAG_SETS.typedTagsUnnecessaryOutsideDeclare as readonly string[]
    ).includes(tagName)
  )
  if (!isListed) {
    return false
  }

  if (isEquals(tagName, 'default')) {
    return false
  }

  if (!env.node) {
    return false
  }

  const parentType = env.node.parent?.type
  const isProgramLevel = (
    env.context.filename.endsWith('.d.ts') && (
      isUndefined(parentType) || isEquals(parentType, 'Program')
    )
  )
  if (isProgramLevel) {
    return false
  }

  return !isInAmbientContext(env, env.node)
}

/**
 * Reports a typed-redundancy finding with the tag-removal fixer (the vendor
 *  `reportWithTagRemovalFixer`: a described tag keeps its description with the tag and type
 *  tokens cleared, an undescribed tag is removed with the empty-block removal; the report
 *  carries the spec rewire).
 * @param input Redundancy report input bundle.
 */
const reportTypedRedundancy = (input: TypedRedundancyInput): void => {
  const {
    additionalTokens = {},
    env,
    findingMessage,
    tag,
    tagIndex,
  } = input
  reportJsdocFinding(env.context, env.entry, {
    data: {
      tag: tag.tag,
    },
    jsdocLoc: tag,
    messageId: findingMessage,
    mutate: (block) => {
      if (tag.description.trim()) {
        const blockTag = block.tags.at(tagIndex)
        if (blockTag) {
          changeTagFirstLine(blockTag, {
            postType: '',
            type: '',
            ...additionalTokens,
          })
        }

        return
      }

      removeTagAt(
        block,
        tagIndex,
        true,
      )
    },
    specRewire: true,
  })
}

/**
 * Runs the typed-redundancy validation of one tag (the vendor `checkTagForTypedValidity`:
 *  the always-redundant list with the access-tag class-member exemption, the
 *  outside-declare list and the name requirement).
 * @param env Check environment of the block.
 * @param tag Tag currently validated.
 * @param tagIndex Block index of the tag.
 * @returns True when a redundancy finding stopped the loop for the tag.
 */
export const checkTagForTypedValidity = (
  env: TagCheckEnv,
  tag: TagEntry,
  tagIndex: number,
): boolean => {
  const isAccessExempt = (
    (TAG_SETS.accessTags as readonly string[]).includes(tag.tag)
  )
  const isAlwaysRedundantHit = (
    (TAG_SETS.typedTagsAlwaysUnnecessary as readonly string[]).includes(tag.tag)
    && (!isAccessExempt || isClassMember(env.node))
  )
  if (isAlwaysRedundantHit) {
    reportTypedRedundancy({
      additionalTokens: {
        postTag: '',
        tag: '',
      },
      env,
      findingMessage: MESSAGE_IDS.tagRedundantTyped,
      tag,
      tagIndex,
    })

    return true
  }

  if (isRedundantOutsideDeclare(env, tag.tag)) {
    reportTypedRedundancy({
      env,
      findingMessage: MESSAGE_IDS.tagRedundantOutsideDeclare,
      tag,
      tagIndex,
    })

    return true
  }

  if ((TAG_SETS.typedTagsNeedingName as readonly string[]).includes(tag.tag) && !tag.name) {
    reportTypedRedundancy({
      env,
      findingMessage: MESSAGE_IDS.tagRedundantWithoutName,
      tag,
      tagIndex,
    })

    return true
  }

  return false
}
