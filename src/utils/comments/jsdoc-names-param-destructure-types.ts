/**
 * Entry types of the destructured-root validation of `agentsctl/jsdoc-names`: the missing
 *  property report entries and the extra documented property entries the vendor
 *  `check-param-names` destructured branch collects.
 * @file jsdoc-names-param-destructure-types.ts
 */

import type { JsdocTagWithInline } from '@es-joy/jsdoccomment'

import type { ParamCheckEnv } from './jsdoc-names-param-check-types.js'

/** One missing destructured property with its report line placement. */
export type MissingPropertyEntry = {
  /** Relative line the vendor report anchors at. */
  line: number,

  /** Expected property path the tags do not document. */
  name: string,
}

/** Missing-properties scan input bundle (the scan arguments for max params). */
export type ScanMissingInput = {
  /** Check environment of the block. */
  env: ParamCheckEnv,

  /** Expected dotted paths in flattened order. */
  expectedNames: string[],

  /** Rest-property markers, in flattened order. */
  rests: boolean[],

  /** Root tag whose source anchors the placements. */
  tag: JsdocTagWithInline,
}

/** Mutable state of the missing-properties walk (names, types, findings, prefixes). */
export type ScanState = {
  /** Documented param names, trimmed, in block order. */
  actualNames: string[],

  /** Documented param type expressions, in block order. */
  actualTypes: string[],

  /** Check environment of the block. */
  env: ParamCheckEnv,

  /** Missing entries collected in expected order. */
  missingProperties: MissingPropertyEntry[],

  /** Unchecked type prefixes whose nested names stop the scan. */
  notCheckingNames: string[],

  /** Root tag whose source anchors the placements. */
  tag: JsdocTagWithInline,
}

/** One extra documented property with the tag that anchors its report. */
export type ExtraPropertyEntry = {
  /** Documented dotted name the root does not declare. */
  name: string,

  /** Param tag carrying the extra documented name. */
  tag: JsdocTagWithInline,
}
