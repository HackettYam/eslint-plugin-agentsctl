/**
 * Constants of the module census: the type declaration node types the census counts as whole
 *  units and the default definition cap the `max-definitions-per-file` rule applies when the
 *  block does not declare its own.
 * @file census-constants.ts
 */

/**
 * Lists the TYPE declaration node types the census counts as single units (the
 *  `type`/`interface`/`enum` family of the contract).
 */
export const TYPE_NODE_TYPES = new Set([
  'TSEnumDeclaration',
  'TSInterfaceDeclaration',
  'TSTypeAliasDeclaration',
])

/** Names the default cap of module definitions per file (the section contract value). */
export const DEFAULT_MAX_DEFINITIONS = 5
