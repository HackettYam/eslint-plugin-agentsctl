/**
 * Destructured-root validation for `agentsctl/jsdoc-names`, ported from the
 *  `eslint-plugin-jsdoc` `check-param-names` rule at the composed house defaults: the
 *  annotation-parameter mismatch, the missing root properties (scanned by
 *  `jsdoc-names-param-destructure-scan.ts`) and the extra documented properties.
 * @file jsdoc-names-param-destructure.ts
 */

import type { JsdocTagWithInline } from '@es-joy/jsdoccomment'

import {
  isEquals,
  isGreaterThan,
  isNullish,
} from '../predicates.js'

import { reportJsdocFinding } from './jsdoc-model-fix-report.js'
import { MESSAGE_IDS } from './jsdoc-names-constants.js'
import type { ParamCheckEnv } from './jsdoc-names-param-check-types.js'
import {
  reportMissingProperties,
  scanMissingEntries,
} from './jsdoc-names-param-destructure-scan.js'
import type {
  ScanMissingInput,
} from './jsdoc-names-param-destructure-types.js'
import { validateExtraProperties } from './jsdoc-names-param-extra.js'
import type { FlattenedParam } from './jsdoc-names-param-types.js'

/**
 * Reports the annotation-parameter mismatch of a destructured root tag (the vendor
 *  annotation branch: the documented name must equal the annotation parameter name, and
 *  the validation continues after the report).
 * @param env Check environment of the block.
 * @param tag Root tag whose documented name is validated.
 * @param annotationParamName Parameter name the signature annotation carries.
 */
const validateAnnotationName = (
  env: ParamCheckEnv,
  tag: JsdocTagWithInline,
  annotationParamName: string | undefined,
): void => {
  const hasAnnotationName = !isNullish(annotationParamName)
  if (!hasAnnotationName) {
    return
  }

  const name = tag.name.trim()
  const nameDiffers = !isEquals(name, annotationParamName)
  if (nameDiffers) {
    reportJsdocFinding(env.context, env.entry, {
      data: {
        expected: annotationParamName,
        name,
        tagName: 'param',
      },
      jsdocLoc: tag,
      messageId: MESSAGE_IDS.paramAnnotationMismatch,
    })
  }
}

/**
 * Builds the expected root-property paths of a destructured root: the tag name (or the
 *  annotation parameter name when the signature carries one) prefixes every flattened
 *  property (the vendor `expectedNames` mapping).
 * @param tag Root tag whose name prefixes the paths.
 * @param parameterName Root parameter name of the signature, when written.
 * @param properties Flattened property names of the destructured root.
 * @returns Expected dotted paths in flattened order.
 */
const buildExpectedRootPaths = (
  tag: JsdocTagWithInline,
  parameterName: string | undefined,
  properties: string[],
): string[] => {
  const tagName = parameterName ?? tag.name.trim()

  return properties.map((name) => {
    return `${tagName}.${name}`
  })
}

/**
 * Tells whether the root tag carries an unchecked type that stops the scan (the vendor
 *  type gate of the destructured branch).
 * @param env Check environment of the block.
 * @param tag Root tag whose documented type is classified.
 * @returns True when the tag type short-circuits the validation.
 */
const isTypeGatedRoot = (env: ParamCheckEnv, tag: JsdocTagWithInline): boolean => {
  const hasType = Boolean(tag.type)
  const isUncheckedType = isEquals(tag.type.search(env.checkTypesRegex), -1)

  return hasType && isUncheckedType
}

/**
 * Validates the destructured-root branch of one `@param` tag: the annotation name, the
 *  missing root properties and the extra documented properties (the vendor tuple branch).
 * @param env Check environment of the block.
 * @param tag Tag currently validated.
 * @param rootPair The destructured-root pair of the matching function parameter.
 * @returns True when a missing-property or extra-property finding was reported.
 */
export const validateDestructuredRoot = (
  env: ParamCheckEnv,
  tag: JsdocTagWithInline,
  rootPair: FlattenedParam,
): boolean => {
  if (isTypeGatedRoot(env, tag)) {
    return false
  }

  const [parameterName, rootInfo] = rootPair
  const {
    annotationParamName,
    hasPropertyRest,
    names: properties,
    rests,
  } = rootInfo

  validateAnnotationName(
    env,
    tag,
    annotationParamName,
  )
  const expectedNames = buildExpectedRootPaths(
    tag,
    parameterName,
    properties,
  )
  const scanInput: ScanMissingInput = {
    env,
    expectedNames,
    rests,
    tag,
  }
  const missingProperties = scanMissingEntries(scanInput)
  reportMissingProperties(env, missingProperties)
  const hasMissing = isGreaterThan(missingProperties.length, 0)
  const hasExtra = (
    !hasPropertyRest
    && validateExtraProperties(
      env,
      tag,
      expectedNames,
    )
  )

  return hasMissing || hasExtra
}
