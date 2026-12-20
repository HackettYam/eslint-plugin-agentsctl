/**
 * Duplicate and extra-parameter reports of `agentsctl/jsdoc-names`, ported from the
 *  `eslint-plugin-jsdoc` `check-param-names` rule: the duplicate-name scan (the first other
 *  tag carries the anchor), the duplicate report without a fixer and the extra-parameter
 *  report with its remove suggestion (the main fixer is dead under the off `extraParams`
 *  house default).
 * @file jsdoc-names-param-duplicates.ts
 */

import type { JsdocTagWithInline } from '@es-joy/jsdoccomment'

import { isEquals } from '../predicates.js'

import { reportJsdocFinding } from './jsdoc-model-fix-report.js'
import { removeTagAt } from './jsdoc-model-fix-tag.js'
import { MESSAGE_IDS } from './jsdoc-names-constants.js'
import type { ParamCheckEnv } from './jsdoc-names-param-check-types.js'

/**
 * Finds the FIRST other param tag carrying the same documented name (the vendor
 *  `dupeTagInfo` anchor of the duplicate report).
 * @param env Check environment of the block.
 * @param tag Tag whose duplicate is searched.
 * @param index Zero-based position of the tag among the param tags.
 * @returns The first other tag with the same name, when found.
 */
export const findDuplicateEntry = (
  env: ParamCheckEnv,
  tag: JsdocTagWithInline,
  index: number,
): JsdocTagWithInline | undefined => {
  const duplicateEntry = env.paramTags.find(([, earlierTag], earlierIndex) => {
    const carriesSameName = (
      isEquals(earlierTag.name, tag.name)
      && earlierIndex !== index
    )

    return carriesSameName
  })

  return duplicateEntry?.[1]
}

/**
 * Reports the duplicate `@param` finding for one tag: the anchor is the first other tag
 *  carrying the same name, and the main fixer is dead under the off `enableFixer` house
 *  default.
 * @param env Check environment of the block.
 * @param tag Tag whose duplicate name was found.
 * @param duplicateTag The first other tag that carries the same name.
 */
export const reportDuplicateParam = (
  env: ParamCheckEnv,
  tag: JsdocTagWithInline,
  duplicateTag: JsdocTagWithInline,
): void => {
  reportJsdocFinding(env.context, env.entry, {
    data: {
      name: tag.name,
      tagName: 'param',
    },
    jsdocLoc: duplicateTag,
    messageId: MESSAGE_IDS.duplicate,
  })
}

/**
 * Reports the extra `@param` finding: the tag documents no existing function parameter.
 *  The main fixer is dead under the off `extraParams` house default, but the remove
 *  suggestion is offered regardless (the vendor passes the handler as a suggestion
 *  unconditionally).
 * @param env Check environment of the block.
 * @param tag Extra tag without a matching function parameter.
 */
export const reportExtraParam = (
  env: ParamCheckEnv,
  tag: JsdocTagWithInline,
): void => {
  const tagIndex = env.entry.block.tags.indexOf(tag)

  reportJsdocFinding(env.context, env.entry, {
    data: {
      name: tag.name,
      tagName: 'param',
    },
    jsdocLoc: tag,
    messageId: MESSAGE_IDS.paramExtra,
    suggestions: [
      {
        desc: `Remove the extra @param "${tag.name}".`,
        mutate: (block) => {
          removeTagAt(
            block,
            tagIndex,
            false,
          )
        },
      },
    ],
  })
}
