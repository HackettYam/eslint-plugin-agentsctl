/**
 * Check types of the `agentsctl/jsdoc-names` parameter family: the named-entry guard shape
 *  and the execution environment of the parameter validation.
 * @file jsdoc-names-param-check-types.ts
 */

import type { JsdocTagWithInline } from '@es-joy/jsdoccomment'
import type { Rule } from 'eslint'

import type { JsdocEntry } from './jsdoc-model-types.js'
import type { ParamNameInfo } from './jsdoc-names-param-types.js'

/**
 * Named parameter-name entry shape (the vendor rest/property objects carrying a `name`
 *  field): the target of the `isNamedParamInfo` guard.
 */
export type NamedParamInfo = Extract<ParamNameInfo, { name?: unknown }>

/** Execution environment of the parameter-name validation over one block. */
export type ParamCheckEnv = {
  /** Compiled destructured-content type gate (the vendor `checkTypesRegex`). */
  checkTypesRegex: RegExp,

  /** Rule context that reports the findings. */
  context: Rule.RuleContext,

  /** Whether the documented tags include a `this` parameter (vendor `documentsThis`). */
  documentsThis: boolean,

  /** Running dotted-tag count across the tag loop (the vendor `dotted` closure state). */
  dotted: number,

  /** Parsed entry the checks run over. */
  entry: JsdocEntry,

  /** Parameter-name entries of the function signature, in signature order. */
  functionParameterNames: ParamNameInfo[],

  /** Param tags with their block index (the vendor `Object.entries` paramTags shape). */
  paramTags: Array<[number, JsdocTagWithInline]>,

  /** Running `this` parameter offset across the tag loop (the vendor closure state). */
  thisOffset: number,
}
