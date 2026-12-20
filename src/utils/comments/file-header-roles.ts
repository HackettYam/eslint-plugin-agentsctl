/**
 * Role archive of the docblock header suggestion (`file-header`): the keyword table that maps
 *  a path prefix to one architecture role phrase, ordered from the specific to the generic,
 *  plus the fallback role and its resolver. The consumer declares its own archive
 *  (`roleKeywords` and `fallbackRole` options); the default describes the common `src/*`
 *  layouts. The phrase assembly lives in `file-header-shape.ts`.
 * @file file-header-roles.ts
 */

/** Role entry of the keyword archive: layer keyword plus role phrase. */
type RoleEntry = {
  /** Path keyword prefix that selects the role. */
  keyword: string,

  /** Phrase naming the architecture layer of the file. */
  role: string,
}

/** Role archive: layer keyword prefix plus the phrase that names the layer. */
const DEFAULT_ROLE_KEYWORDS: RoleEntry[] = [
  { keyword: 'src/main.ts', role: 'Composition root' },
  { keyword: 'src/domain/', role: 'Pure domain module' },
  { keyword: 'src/application/', role: 'Application use case' },
  { keyword: 'src/infrastructure/', role: 'Infrastructure adapter' },
  { keyword: 'src/cli/', role: 'Command surface' },
  { keyword: 'src/ui/', role: 'User-interface module' },
  { keyword: 'src/features/', role: 'Feature module' },
  { keyword: 'src/routes/', role: 'Route surface' },
  { keyword: 'src/components/', role: 'Component module' },
  { keyword: 'src/shared/', role: 'Shared module' },
  { keyword: 'src/types/', role: 'Type declarations' },
  { keyword: 'src/utils/', role: 'Utility module' },
]

/** Role applied when no path keyword matches the filename. */
const DEFAULT_FALLBACK_ROLE = 'Module of the project'

/** Resolved role archive: the consumer entries (or the defaults) plus the fallback. */
type RoleArchive = {
  /** Keyword archive matched against the filename, first match wins. */
  entries: readonly RoleEntry[],

  /** Role applied when no keyword matches. */
  fallback: string,
}

/**
 * Resolves the role archive the suggestion uses: the consumer entries when declared, the
 *  generic `src/*` archive otherwise.
 * @param entries Consumer keyword archive (`roleKeywords` option), or undefined.
 * @param fallback Consumer fallback role (`fallbackRole` option), or undefined.
 * @returns Archive ready for the role selection.
 */
const archiveOf = (entries?: readonly RoleEntry[], fallback?: string): RoleArchive => (
  {
    entries: entries ?? DEFAULT_ROLE_KEYWORDS,
    fallback: fallback ?? DEFAULT_FALLBACK_ROLE,
  }
)

export { archiveOf }

export type { RoleArchive, RoleEntry }
