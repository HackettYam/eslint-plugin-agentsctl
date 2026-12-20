/**
 * Deep path walk of the `agentsctl/jsdoc-names` check, ported from the
 *  `eslint-plugin-jsdoc` `validateParameterNamesDeep` and `validatePropertyNamesDeep`
 *  (identical shapes): each dotted name must follow a real entry whose root name matches
 *  the path root; the message ids and tag name come from the calling family.
 * @file jsdoc-names-deep-walk.ts
 */

import { isEquals } from '../predicates.js'

import { reportJsdocFinding } from './jsdoc-model-fix-report.js'
import type { DeepPathWalkInput, DeepTagEntry } from './jsdoc-names-deep-types.js'

/**
 * Splits the root name of a dotted path, stripping the array-item suffix (the vendor
 *  `pathRootNodeName` computation).
 * @param path Dotted path of a deep tag entry.
 * @returns The root name without the trailing `[]` marker.
 */
const getPathRootName = (path: string): string => {
  const firstSegment = path.slice(0, path.indexOf('.'))

  return firstSegment.replaceAll(/\[\]$/gu, '')
}

/**
 * Reports the dotted path that appears before any real entry (the vendor path-before-real
 *  message).
 * @param input Walk input bundle.
 * @param deepTag Deep tag entry carrying the dotted path.
 * @returns Always `true`: the report stops the deep walk.
 */
const reportPathBeforeReal = (input: DeepPathWalkInput, deepTag: DeepTagEntry): boolean => {
  reportJsdocFinding(input.context, input.entry, {
    data: {
      name: deepTag.name,
      tagName: input.tagName,
    },
    jsdocLoc: input.entry.block.tags.at(deepTag.idx),
    messageId: input.messageIdBeforeReal,
  })

  return true
}

/**
 * Reports the dotted path whose root name does not match the previous real entry (the
 *  vendor root-mismatch message).
 * @param input Walk input bundle.
 * @param deepTag Deep tag entry carrying the dotted path.
 * @param lastRealName Real entry name the path must extend.
 * @returns Always `true`: the report stops the deep walk.
 */
const reportPathRootMismatch = (
  input: DeepPathWalkInput,
  deepTag: DeepTagEntry,
  lastRealName: string,
): boolean => {
  const pathRootName = getPathRootName(deepTag.name)

  reportJsdocFinding(input.context, input.entry, {
    data: {
      name: deepTag.name,
      previous: lastRealName,
      root: pathRootName,
      tagName: input.tagName,
    },
    jsdocLoc: input.entry.block.tags.at(deepTag.idx),
    messageId: input.messageIdRootMismatch,
  })

  return true
}

/**
 * Validates one deep entry against the last real entry (the vendor per-name deep body:
 *  non-dotted names become the real entry and dotted names are reported).
 * @param input Walk input bundle.
 * @param deepTag Deep tag entry of the deep walk.
 * @param lastRealName Real entry name seen before this entry.
 * @returns True when a finding stopped the deep walk.
 */
const validateDeepPathTag = (
  input: DeepPathWalkInput,
  deepTag: DeepTagEntry,
  lastRealName: string,
): boolean => {
  const isPropertyPath = deepTag.name.includes('.')
  if (!isPropertyPath) {
    return false
  }

  /*
   * The vendor checks the last real entry by truthiness, so an empty name also counts as
   *   no previous real entry.
   */
  const hasLastRealName = !isEquals(lastRealName, '')
  if (!hasLastRealName) {
    return reportPathBeforeReal(input, deepTag)
  }

  const pathRootName = getPathRootName(deepTag.name)
  const rootMatches = isEquals(pathRootName, lastRealName)
  if (!rootMatches) {
    return reportPathRootMismatch(
      input,
      deepTag,
      lastRealName,
    )
  }

  return false
}

/**
 * Reports the deep findings over the names that are nested paths: each dotted path must
 *  follow a real entry with the matching root (the vendor deep walk, which the tag loop
 *  calls when its own checks passed).
 * @param input Walk input bundle.
 */
export const walkDeepPaths = (input: DeepPathWalkInput): void => {
  let lastRealName = ''

  for (const deepTag of input.deepTags) {
    const { name } = deepTag
    const isPropertyPath = name.includes('.')
    if (!isPropertyPath) {
      lastRealName = name

      continue
    }

    const isReported = validateDeepPathTag(
      input,
      deepTag,
      lastRealName,
    )
    if (isReported) {
      return
    }
  }
}
