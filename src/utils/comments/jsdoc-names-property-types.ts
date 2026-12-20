/**
 * Types of the property-name check of `agentsctl/jsdoc-names` (the
 *  `eslint-plugin-jsdoc` `check-property-names` port): the property tag group shape and
 *  the duplicate-report input bundle.
 * @file jsdoc-names-property-types.ts
 */

import type { Spec } from 'comment-parser'
import type { Rule } from 'eslint'

import type { JsdocEntry } from './jsdoc-model-types.js'

/** Tag-entry pairs of one property group (the vendor `Object.entries` shape). */
export type PropertyTagGroup = Array<[number, Spec]>

/** Duplicate-report input bundle (the vendor duplicate branch arguments). */
export type DuplicateReportInput = {
  /** Rule context that reports the findings. */
  context: Rule.RuleContext,

  /** Parsed entry the findings anchor at. */
  entry: JsdocEntry,

  /** Tag-entry group whose property tags are scanned. */
  group: PropertyTagGroup,

  /** Canonical property tag name of the messages. */
  tagName: string,
}

/** Duplicate scan input bundle (the duplicate scan without its group). */
export type DuplicateScanInput = Omit<DuplicateReportInput, 'group'>
