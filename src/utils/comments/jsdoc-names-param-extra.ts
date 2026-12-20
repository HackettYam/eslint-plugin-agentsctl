/**
 * Extra-property scan of the destructured-root validation of `agentsctl/jsdoc-names`,
 *  ported from the `eslint-plugin-jsdoc` `check-param-names` rule: the documented dotted
 *  names the root does not declare. The `disableExtraPropertyReporting` disjunct is dead at
 *  its frozen value (`false`).
 * @file jsdoc-names-param-extra.ts
 */

import type { JsdocTagWithInline } from '@es-joy/jsdoccomment'

import { isGreaterThan } from '../predicates.js'

import { reportJsdocFinding } from './jsdoc-model-fix-report.js'
import { MESSAGE_IDS } from './jsdoc-names-constants.js'
import { collectActualNames } from './jsdoc-names-param-actual.js'
import type { ParamCheckEnv } from './jsdoc-names-param-check-types.js'
import type { ExtraPropertyEntry } from './jsdoc-names-param-destructure-types.js'
import { comparePaths } from './jsdoc-names-paths.js'

/**
 * Tells whether a documented dotted name is an extra property of the root: it extends the
 *  root prefix, is not declared by the flattened properties and is not the root itself
 *  (the vendor extras condition).
 * @param name Documented dotted name, trimmed.
 * @param tag Root tag the names extend.
 * @param expectedNames Expected root property paths.
 * @returns True when the documented name is an extra property.
 */
const isExtraDocumentedName = (
  name: string,
  tag: JsdocTagWithInline,
  expectedNames: string[],
): boolean => {
  const isChildOfRoot = name.startsWith(`${tag.name.trim()}.`)
  const isDeclared = expectedNames.some((expectedName) => {
    return comparePaths(name)(expectedName)
  })
  const isRootItself = comparePaths(name)(tag.name)

  return isChildOfRoot && !isDeclared && !isRootItself
}

/**
 * Collects the extra documented properties of a destructured root: documented dotted names
 *  the root does not declare and that are not the root itself (the vendor extras loop).
 * @param env Check environment of the block.
 * @param tag Root tag whose dotted children are validated.
 * @param expectedNames Expected root property paths.
 * @returns The extra documented properties with their anchoring tags.
 */
const collectExtraProperties = (
  env: ParamCheckEnv,
  tag: JsdocTagWithInline,
  expectedNames: string[],
): ExtraPropertyEntry[] => {
  const actualNames = collectActualNames(env)
  const paramTags = env.paramTags.map(([, paramTag]) => {
    return paramTag
  })
  const extraProperties: ExtraPropertyEntry[] = []

  for (const [idx, name] of actualNames.entries()) {
    const isExtra = isExtraDocumentedName(
      name,
      tag,
      expectedNames,
    )
    if (!isExtra) {
      continue
    }

    const paramTag = paramTags.at(idx)
    if (paramTag) {
      extraProperties.push({
        name,
        tag: paramTag,
      })
    }
  }

  return extraProperties
}

/**
 * Validates the extra documented properties of a destructured root: every extra name is
 *  reported at its anchoring tag (the vendor extras report; the scan only runs without
 *  rest properties at the house defaults).
 * @param env Check environment of the block.
 * @param tag Root tag whose dotted children are validated.
 * @param expectedNames Expected root property paths.
 * @returns True when at least one extra property was reported.
 */
export const validateExtraProperties = (
  env: ParamCheckEnv,
  tag: JsdocTagWithInline,
  expectedNames: string[],
): boolean => {
  const extraProperties = collectExtraProperties(
    env,
    tag,
    expectedNames,
  )

  for (const extraProperty of extraProperties) {
    reportJsdocFinding(env.context, env.entry, {
      data: {
        name: extraProperty.name,
        root: tag.name,
        tagName: 'param',
      },
      jsdocLoc: extraProperty.tag,
      messageId: MESSAGE_IDS.paramExtraProperty,
    })
  }

  return isGreaterThan(extraProperties.length, 0)
}
