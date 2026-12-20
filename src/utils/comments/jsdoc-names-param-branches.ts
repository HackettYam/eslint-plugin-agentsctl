/**
 * Branch resolvers and validators of the `agentsctl/jsdoc-names` tag loop, ported from the
 *  `eslint-plugin-jsdoc` `check-param-names` rule: the loop-position resolution (dotted
 *  tags and the `this` offset), the array-name and destructured-root branches and the tag
 *  dispatch over the resolved parameter entry.
 * @file jsdoc-names-param-branches.ts
 */

import {
  isEquals,
  isNullish,
  isString,
} from '../predicates.js'

import { reportJsdocFinding } from './jsdoc-model-fix-report.js'
import { MESSAGE_IDS } from './jsdoc-names-constants.js'
import { validateDestructuredRoot } from './jsdoc-names-param-destructure.js'
import { reportExtraParam } from './jsdoc-names-param-duplicates.js'
import type {
  ArrayNameEntryInput,
  ResolvedParameterInput,
  TagValidationInput,
} from './jsdoc-names-param-input-types.js'
import { validatePlainParameterName } from './jsdoc-names-param-mismatch.js'
import type { ParamNameInfo } from './jsdoc-names-param-types.js'
import { isFlattenedParam, isNamedParamInfo } from './jsdoc-names-params-guards.js'

/**
 * Resolves the function parameter name the tag at the loop position documents: the
 *  position advances past the dotted tags and past an undocumented `this` entry (the
 *  vendor index arithmetic and `this` offset).
 * @param input Tag validation input bundle (the running offsets mutate).
 * @returns The parameter-name entry of the signature, or `undefined` when exhausted.
 */
const resolveFunctionParameterName = (
  input: TagValidationInput,
): ParamNameInfo => {
  const {
    env,
    index,
    tag,
  } = input
  let functionParameterName = env.functionParameterNames.at(
    index - env.dotted + env.thisOffset,
  )
  const isUndocumentedThis = (
    !env.documentsThis
    && isString(functionParameterName)
    && isEquals(functionParameterName, 'this')
    && !isEquals(tag.name.trim(), 'this')
  )
  if (isUndocumentedThis) {
    env.thisOffset += 1
    functionParameterName = env.functionParameterNames.at(
      index - env.dotted + env.thisOffset,
    )
  }

  return functionParameterName
}

/**
 * Validates the array-element name entry: the documented name must equal the quoted index
 *  the signature array pattern carries, and a match decrements the running offset (the
 *  vendor array-name branch).
 * @param input Array-name validation input bundle.
 * @returns True when the mismatch stopped the tag validation.
 */
const validateArrayNameEntry = (input: ArrayNameEntryInput): boolean => {
  const {
    env,
    expectedNames,
    index,
    tag,
  } = input
  const actualName = tag.name.trim()
  const expectedName = expectedNames.at(index)
  const namesMatch = isEquals(actualName, expectedName)
  if (namesMatch) {
    env.thisOffset -= 1

    return false
  }

  reportJsdocFinding(env.context, env.entry, {
    data: {
      actual: actualName,
      expected: String(expectedName),
      tagName: 'param',
    },
    jsdocLoc: tag,
    messageId: MESSAGE_IDS.paramNameExpected,
  })

  return true
}

/**
 * Validates the parameter-name entry resolved for one tag (the vendor branch ladder: the
 *  array-name entry, the destructured root and the plain name).
 * @param input Resolved-entry validation input bundle.
 * @returns True when a finding stopped the tag validation.
 */
const validateResolvedParameterName = (input: ResolvedParameterInput): boolean => {
  const { functionParameterName } = input
  if (isNamedParamInfo(functionParameterName)
    && Array.isArray(functionParameterName.name)) {
    return validateArrayNameEntry({
      ...input,
      expectedNames: functionParameterName.name,
    })
  }

  if (isFlattenedParam(functionParameterName)) {
    return validateDestructuredRoot(
      input.env,
      input.tag,
      functionParameterName,
    )
  }

  return validatePlainParameterName({
    ...input,
    functionParameterName,
  })
}

/**
 * Validates one `@param` tag against the function parameter it documents (the vendor tag
 *  loop body after the duplicate and dotted scans): the `this` offset resolution, the
 *  extra-param report and the branch ladder of the resolved entry.
 * @param input Tag validation input bundle (the running offsets mutate).
 * @returns True when a finding stopped the validation.
 */
export const validateParamTag = (input: TagValidationInput): boolean => {
  const functionParameterName = resolveFunctionParameterName(input)
  if (isNullish(functionParameterName)) {
    reportExtraParam(input.env, input.tag)

    return true
  }

  return validateResolvedParameterName({
    ...input,
    functionParameterName,
  })
}
