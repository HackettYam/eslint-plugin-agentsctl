/**
 * Tag-loop input types of the `agentsctl/jsdoc-names` parameter family: the per-tag
 *  validation bundles the branch ladder passes (the vendor loop arguments for max params).
 * @file jsdoc-names-param-input-types.ts
 */

import type { JsdocTagWithInline } from '@es-joy/jsdoccomment'

import type { ParamCheckEnv } from './jsdoc-names-param-check-types.js'
import type { ParamNameInfo } from './jsdoc-names-param-types.js'

/** Per-tag validation input bundle (the tag-loop arguments for max params). */
export type TagValidationInput = {
  /** Check environment of the block (the running offsets mutate). */
  env: ParamCheckEnv,

  /** Zero-based position of the tag among the param tags. */
  index: number,

  /** Tag currently validated against the signature. */
  tag: JsdocTagWithInline,
}

/** Array-name validation input: the bundle plus the element names to compare. */
export type ArrayNameEntryInput = TagValidationInput & {
  /** Element names of the array-pattern entry. */
  expectedNames: Array<string | undefined>,
}

/** Resolved-entry validation input: the bundle plus the resolved parameter entry. */
export type ResolvedParameterInput = TagValidationInput & {
  /** Resolved parameter-name entry of the signature. */
  functionParameterName: ParamNameInfo,
}

/** Plain-name validation input: the bundle plus the plain parameter entry. */
export type PlainNameValidationInput = TagValidationInput & {
  /** Plain parameter-name entry of the signature. */
  functionParameterName: ParamNameInfo,
}
