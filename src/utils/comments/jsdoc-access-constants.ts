/**
 * Constants of the `agentsctl/jsdoc-access` check: the four access-control levels and the tag
 *  names the check resolves, ported from the `eslint-plugin-jsdoc` `check-access` rule.
 * @file jsdoc-access-constants.ts
 */

/** Canonical name of the access tag the check inspects. */
export const ACCESS_TAG_NAME = 'access'

/** Access-control levels the `@access` tag accepts as its sole content. */
export const ACCESS_LEVELS: readonly string[] = [
  'package',
  'private',
  'protected',
  'public',
]

/** Message id of the finding for an `@access` tag without a valid level. */
export const ACCESS_MISSING_LEVEL = 'missingLevel'

/** Message id of the finding for combining `@access` with a specific access-control tag. */
export const ACCESS_COMBINED_TAGS = 'combinedTags'

/** Message id of the finding for more than one access-control tag in one block. */
export const ACCESS_MULTIPLE_TAGS = 'multipleTags'
