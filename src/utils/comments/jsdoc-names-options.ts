/**
 * Option bundles of the `agentsctl/jsdoc-names` check, frozen at the composed house
 *  defaults: the option surface of the six ported `eslint-plugin-jsdoc` checks (param,
 *  property, tag, template, empty and inline-escape families) at the values the house
 *  composition passes (no rule options, vendor defaults plus the `typed` flip).
 * @file jsdoc-names-options.ts
 */

import { TAG_SETS } from './jsdoc-names-constants.js'

/** Inline-escape check option values frozen at the vendor defaults. */
export const ESCAPE_OPTIONS = {
  /** Inline tags accepted unescaped (the vendor option default). */
  allowedInlineTags: [] as string[],

  /** Whether the escaping fixer runs (the vendor option default). */
  enableFixer: false,

  /** Escaping style of the fixer (the vendor option default). */
  fixType: 'backslash' as 'backslash' | 'backticks',
} as const

/** Empty-tags check option values frozen at the vendor defaults. */
export const EMPTY_OPTIONS = {
  /** Extra tags the check also requires to be empty (the vendor option default). */
  tags: [] as string[],
} as const

/** Parameter-name check option values frozen at the composed house defaults. */
export const PARAM_OPTIONS = {
  allowExtraTrailingParamDocs: false,
  badParamNames: false,
  badParamOrder: true,
  checkDestructured: true,
  checkRestProperty: false,
  checkTypesPattern: '/^(?:[oO]bject|[aA]rray|PlainObject|Generic(?:Object|Array))$/',
  disableExtraPropertyReporting: false,
  disableMissingParamChecks: false,
  duplicateParams: true,
  enableFixer: false,
  extraParams: false,
  useDefaultObjectProperties: false,
} as const

/** Property-name check option values frozen at the vendor defaults. */
export const PROPERTY_OPTIONS = {
  /** Whether the duplicate-property removal fixer runs (the vendor option default). */
  enableFixer: false,
} as const

/** Tag-name check option values frozen at the composed house defaults (`typed: true`). */
export const TAG_OPTIONS = {
  /** Extra tag names the check accepts (the vendor option default). */
  definedTags: [] as string[],

  /** Whether the typed-redundancy removal fixer runs (the vendor option default). */
  enableFixer: true,

  /** Inline tags accepted in descriptions (the vendor option default). */
  inlineTags: TAG_SETS.defaultInlineTags,

  /** Whether the JSX output tags are accepted (the vendor option default). */
  jsxTags: false,

  /** Whether tags redundant with a type system are reported (the house flip). */
  typed: true,
} as const
