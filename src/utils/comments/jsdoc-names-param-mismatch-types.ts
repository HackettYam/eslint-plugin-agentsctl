/**
 * Mismatch types of the `agentsctl/jsdoc-names` parameter family: the mismatch tail
 *  bundles and the placeholder data the vendor `check-param-names` messages render.
 * @file jsdoc-names-param-mismatch-types.ts
 */

import type { JsdocTagWithInline } from '@es-joy/jsdoccomment'

import type { ParamCheckEnv } from './jsdoc-names-param-check-types.js'

/** Mismatch message placeholder data (the vendor `Expected ... Got ...` pair). */
export type MismatchData = {
  /** Documented non-nested param names, trimmed and joined on commas. */
  actual: string,

  /** Expected parameter names rendered from the signature and joined on commas. */
  expected: string,
}

/** Rename report input bundle (the rename mismatch arguments for max params). */
export type RenameMismatchInput = {
  /** Mismatch message placeholder data. */
  data: MismatchData,

  /** Check environment of the block. */
  env: ParamCheckEnv,

  /** Function parameter name the tag documents. */
  funcParamName: string,

  /** Tag currently validated. */
  tag: JsdocTagWithInline,
}

/** Mismatch validation input: the vendor per-tag tail arguments bundled for max params. */
export type MismatchInput = {
  /** Check environment of the block (entry, context, function parameter names). */
  env: ParamCheckEnv,

  /** Function parameter name the tag documents. */
  funcParamName: string,

  /** Tag currently validated. */
  tag: JsdocTagWithInline,
}
