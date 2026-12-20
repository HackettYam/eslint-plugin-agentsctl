/**
 * Tag validity and preference resolution of the tag-name check of `agentsctl/jsdoc-names`,
 *  ported from the `eslint-plugin-jsdoc` `check-tag-names` rule and utils: the valid-tags
 *  assembly (the mode tag table plus the option and preference lists) and the
 *  preference-replacement resolution at the house defaults (empty `settings.jsdoc`).
 * @file jsdoc-names-tag-valid.ts
 */

import { TYPE_SCRIPT_TAG_ALIASES } from './jsdoc-model-tag-table-constants.js'
import { preferredTagNameFor } from './jsdoc-model-tags.js'
import { TAG_OPTIONS } from './jsdoc-names-options.js'

/**
 * Assembles the accepted tag names of one lint pass (the vendor `validTags` array: the
 *  `definedTags` option list plus the `@template` requirement of the typed mode at the
 *  empty preference defaults).
 * @returns Accepted tag names of the check.
 */
const buildValidTags = (): string[] => {
  return [
    ...TAG_OPTIONS.definedTags,
    // The `typed` option literal is frozen `true`, so the template tag always joins.
    'template',
  ]
}

/**
 * Tells whether a tag name is valid for the check (the vendor `isValidTag` at the
 *  TypeScript parser mode: the mode tag table keys and aliases plus the accepted option
 *  lists).
 * @param tagName Tag name as written in the comment.
 * @returns True when the tag name is accepted.
 */
export const isValidTagName = (tagName: string): boolean => {
  const validTagNames = [
    ...Object.keys(TYPE_SCRIPT_TAG_ALIASES),
    ...Object.values(TYPE_SCRIPT_TAG_ALIASES).flat(),
  ]

  return [...validTagNames, ...buildValidTags()].includes(tagName)
}

/**
 * Resolves the preferred (canonical) tag name of a tag (the vendor `getPreferredTagName`
 *  at the empty preference defaults: the alias table maps the name back to its key, and
 *  unknown names stay as written).
 * @param tagName Tag name as written in the comment.
 * @returns The canonical name the preference replacement reports.
 */
export const preferredTagFor = (tagName: string): string => {
  return preferredTagNameFor(tagName)
}
