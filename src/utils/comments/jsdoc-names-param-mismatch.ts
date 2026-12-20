/**
 * Name-mismatch validation of `agentsctl/jsdoc-names`, ported from the
 *  `eslint-plugin-jsdoc` `check-param-names` rule: the mismatch tail reports the vendor
 *  `Expected ... Got ...` message — without a fixer on the order state (the order auto-fix
 *  is gated by the off `enableFixer` house default) and with the rename suggestion on every
 *  other mismatch. The `badParamNames`-gated main fixer and the
 *  `disableMissingParamChecks` relaxation are dead at their frozen values.
 * @file jsdoc-names-param-mismatch.ts
 */

import type { JsdocTagWithInline } from '@es-joy/jsdoccomment'

import { isEquals, isString } from '../predicates.js'

import { reportJsdocFinding } from './jsdoc-model-fix-report.js'
import { MESSAGE_IDS } from './jsdoc-names-constants.js'
import type { ParamCheckEnv } from './jsdoc-names-param-check-types.js'
import type { PlainNameValidationInput } from './jsdoc-names-param-input-types.js'
import type {
  MismatchData,
  MismatchInput,
  RenameMismatchInput,
} from './jsdoc-names-param-mismatch-types.js'
import { buildMismatchData, detectBadParamOrder } from './jsdoc-names-param-order.js'
import { renderNameValue } from './jsdoc-names-param-render.js'
import type { ParamCommon, ParamNameInfo } from './jsdoc-names-param-types.js'
import { isNamedParamInfo } from './jsdoc-names-params-guards.js'

/**
 * Reports the bad-order state: the documented names are the expected ones in another order
 *  (the vendor order report, whose fixer is dead under the off `enableFixer` default).
 * @param env Check environment of the block.
 * @param tag Tag currently validated.
 * @param data Mismatch message placeholder data (the name lists joined on commas).
 */
const reportBadOrderMismatch = (
  env: ParamCheckEnv,
  tag: JsdocTagWithInline,
  data: MismatchData,
): void => {
  reportJsdocFinding(env.context, env.entry, {
    data: {
      ...data,
      tagName: 'param',
    },
    jsdocLoc: tag,
    messageId: MESSAGE_IDS.paramNamesExpected,
    specRewire: true,
  })
}

/**
 * Reports every other mismatch with the rename suggestion (the vendor rename tail: the
 *  `badParamNames`-gated main fixer is dead and the suggestion is offered regardless).
 * @param input Rename mismatch input bundle.
 */
const reportRenameMismatch = (input: RenameMismatchInput): void => {
  const {
    data,
    env,
    funcParamName,
    tag,
  } = input
  const tagIndex = env.entry.block.tags.indexOf(tag)

  reportJsdocFinding(env.context, env.entry, {
    data: {
      ...data,
      tagName: 'param',
    },
    jsdocLoc: tag,
    messageId: MESSAGE_IDS.paramNamesExpected,
    specRewire: true,
    suggestions: [
      {
        desc: `Rename @param "${tag.name.trim()}" to "${funcParamName}".`,
        mutate: (block) => {
          const renameTarget = block.tags.at(tagIndex)
          const firstLine = renameTarget?.source.at(0)
          if (firstLine) {
            firstLine.tokens.name = funcParamName
          }
        },
      },
    ],
  })
}

/**
 * Validates the documented name against the matched function parameter name (the vendor
 *  mismatch tail: the bad-order state reports without a suggestion, every other mismatch
 *  carries the rename suggestion).
 * @param input Mismatch validation input.
 * @returns Always true: the mismatch reported here stops the tag validation.
 */
export const validateNameMismatch = (input: MismatchInput): boolean => {
  const {
    env,
    funcParamName,
    tag,
  } = input
  const paramTagsNonNested = env.paramTags.filter(([, paramTag]) => {
    return !paramTag.name.includes('.')
  })
  const actualNames = paramTagsNonNested.map(([, paramTag]) => {
    return paramTag.name.trim()
  })
  const data = buildMismatchData(env, actualNames)
  const isBadOrder = detectBadParamOrder(env, actualNames)
  if (isBadOrder) {
    reportBadOrderMismatch(
      env,
      tag,
      data,
    )

    return true
  }

  reportRenameMismatch({
    data,
    env,
    funcParamName,
    tag,
  })

  return true
}

/**
 * Resolves the raw name value of a plain entry: the named objects carry their `name`
 *  field and the string entries name themselves (the vendor `funcParamName` resolution).
 * @param functionParameterName Parameter-name entry of the signature.
 * @returns The raw name value the comparison and the messages render.
 */
export const resolvePlainRawName = (
  functionParameterName: ParamNameInfo,
): ParamCommon['name'] | undefined => {
  if (isNamedParamInfo(functionParameterName)) {
    return functionParameterName.name
  }

  return isString(functionParameterName) ? functionParameterName : undefined
}

/**
 * Validates the plain-name entry: the documented tag name must equal the raw parameter
 *  name, and the mismatch runs the vendor tail (the mismatch branch).
 * @param input Plain-name validation input bundle.
 * @returns True when the mismatch stopped the tag validation.
 */
export const validatePlainParameterName = (
  input: PlainNameValidationInput,
): boolean => {
  const {
    env,
    functionParameterName,
    tag,
  } = input
  const rawName = resolvePlainRawName(functionParameterName)
  const isDocumentedName = isEquals(rawName, tag.name.trim())
  if (isDocumentedName) {
    return false
  }

  const mismatchInput: MismatchInput = {
    env,
    funcParamName: renderNameValue(rawName),
    tag,
  }

  return validateNameMismatch(mismatchInput)
}
