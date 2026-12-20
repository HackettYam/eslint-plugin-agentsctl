/**
 * Constants of the template-name check of `agentsctl/jsdoc-names` (the
 *  `eslint-plugin-jsdoc` `check-template-names` port): the heritage tag names whose types
 *  may consume template names.
 * @file jsdoc-names-template-constants.ts
 */

/** Heritage tag names whose types may consume template names (the vendor list). */
export const HERITAGE_TAG_NAMES = [
  'augments',
  'extends',
  'implements',
] as const
