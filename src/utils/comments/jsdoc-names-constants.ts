/**
 * Constants of the `agentsctl/jsdoc-names` check: the vendor tag sets of the typed mode, the
 *  option defaults of the six ported `eslint-plugin-jsdoc` checks (param, property, tag,
 *  template, empty and inline-escape families) and the message ids the rule reports.
 * @file jsdoc-names-constants.ts
 */

/** Tag sets of the ported checks (the vendor frozen lists, keyed by their consumer). */
export const TAG_SETS = {
  /** Access-control tags exempt from the always-redundant list on class members. */
  accessTags: [
    'private',
    'protected',
    'public',
  ],

  /** Inline tags the declaration-reference detection exempts from the escape check. */
  declarationReferenceInlineTags: [
    'inheritDoc',
    'link',
    'linkcode',
    'linkplain',
  ],

  /** Tags expected to be empty (the vendor `defaultEmptyTags`). */
  defaultEmptyTags: [
    'abstract',
    'async',
    'generator',
    'global',
    'hideconstructor',
    'ignore',
    'inheritDoc',
    'inner',
    'instance',
    'internal',
    'overload',
    'override',
    'readonly',
  ],

  /** Default inline tags the typed check accepts (the vendor option default). */
  defaultInlineTags: [
    'link',
    'linkcode',
    'linkplain',
    'tutorial',
    'inheritDoc',
    'label',
    'include',
    'includeCode',
  ],

  /** Tags expected to be empty outside the closure parser mode (vendor `emptyIfNotClosure`). */
  emptyIfNotClosureTags: [
    'inheritdoc',
    'package',
    'private',
    'protected',
    'public',
    'static',
  ],

  /** JSX output tags accepted when the `jsxTags` option is on (the vendor `jsxTagNames`). */
  jsxTagNames: [
    'jsx',
    'jsxFrag',
    'jsxImportSource',
    'jsxRuntime',
  ],

  /** Tags the typed mode always reports as redundant (vendor `typedTagsAlwaysUnnecessary`). */
  typedTagsAlwaysUnnecessary: [
    'augments',
    'callback',
    'class',
    'enum',
    'implements',
    'private',
    'property',
    'protected',
    'public',
    'readonly',
    'this',
    'type',
    'typedef',
  ],

  /** Tags the typed mode requires to carry a name (the vendor `typedTagsNeedingName`). */
  typedTagsNeedingName: [
    'template',
  ],

  /** Tags redundant outside ambient contexts (vendor `typedTagsUnnecessaryOutsideDeclare`). */
  typedTagsUnnecessaryOutsideDeclare: [
    'abstract',
    'access',
    'class',
    'constant',
    'constructs',
    'default',
    'enum',
    'export',
    'exports',
    'function',
    'global',
    'inherits',
    'instance',
    'interface',
    'member',
    'memberof',
    'memberOf',
    'method',
    'mixes',
    'mixin',
    'module',
    'name',
    'namespace',
    'override',
    'property',
    'requires',
    'static',
    'this',
  ],
} as const

/** Scan patterns of the inline-escape check (the vendor regexes). */
export const ESCAPE_SCAN_REGEXES = {
  /** Markdown code spans with their delimiters. */
  markdownCodeSpan: /(?<!\\)(`+)(?!`)[\s\S]+?(?<!`)\1(?!`)/gu,

  /** Scoped package names at an at-sign. */
  scopedPackageName: /^@[\w.-]+\/[\w.-]+/u,

  /** Unescaped inline tags the description scan looks for. */
  unescapedInlineTag: /(?:^|\s)@(\w+)/gu,
} as const

/** Message ids of the `agentsctl/jsdoc-names` rule metadata (one per ported finding). */
export const MESSAGE_IDS = {
  duplicate: 'duplicate',
  inlineTagEscape: 'inlineTagEscape',
  inlineTagInvalidName: 'inlineTagInvalidName',
  paramAnnotationMismatch: 'paramAnnotationMismatch',
  paramExtra: 'paramExtra',
  paramExtraProperty: 'paramExtraProperty',
  paramMissingProperty: 'paramMissingProperty',
  paramNameExpected: 'paramNameExpected',
  paramNamesExpected: 'paramNamesExpected',
  paramPathBeforeReal: 'paramPathBeforeReal',
  paramPathRootMismatch: 'paramPathRootMismatch',
  propertyPathBeforeReal: 'propertyPathBeforeReal',
  propertyPathRootMismatch: 'propertyPathRootMismatch',
  tagInvalidName: 'tagInvalidName',
  tagPreferenceReplace: 'tagPreferenceReplace',
  tagRedundantOutsideDeclare: 'tagRedundantOutsideDeclare',
  tagRedundantTyped: 'tagRedundantTyped',
  tagRedundantWithoutName: 'tagRedundantWithoutName',
  tagShouldBeEmpty: 'tagShouldBeEmpty',
  templateNotInUse: 'templateNotInUse',
} as const
