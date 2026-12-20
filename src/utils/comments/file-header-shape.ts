/**
 * Phrase assembly of the docblock header suggestion (`file-header`): the resolved role archive
 *  selects the layer phrase for the filename and the stem becomes the subject of the sentence.
 *  The derivation is a SUGGESTION the autofix writes; the author keeps the prose duty through
 *  the JSDoc quality gates. The keyword archive lives in `file-header-roles.ts`.
 * @file file-header-shape.ts
 */

import type { RoleArchive } from './file-header-roles.js'

/**
 * Selects the role phrase for one filename by keyword inclusion, first match wins.
 * @param filename Filename as ESLint exposes it.
 * @param archive Role archive resolved from the consumer options.
 * @returns Role phrase of the architecture layer.
 */
const roleTextOf = (filename: string, archive: RoleArchive): string => {
  for (const entry of archive.entries) {
    const matched = filename.includes(entry.keyword)
    if (matched) return entry.role
  }

  return archive.fallback
}

/**
 * Builds the header summary for one file: `role for the subject.` — the
 *  shape the corpus already writes. The filename stem normalizes into
 *  subject words: the extension leaves, leading underscores drop and the
 *  separators and camel humps split into words.
 * @param filename Filename as ESLint exposes it.
 * @param basename Filename with extension the tag must name inside the summary.
 * @param archive Role archive resolved from the consumer options.
 * @returns Summary sentence of the suggested header.
 */
const fileHeaderSummary = (
  filename: string,
  basename: string,
  archive: RoleArchive,
): string => {
  const role = roleTextOf(filename, archive)
  const stem = basename.replace(/\.[^./\\]+$/u, '')
  const sep = stem.replace(/^_+/u, '')
  const spacers = sep.replace(/[._-]+/gu, ' ')
  const camel = spacers.replace(/([a-z0-9])([A-Z])/gu, '$1 $2')
  const subject = camel.trim()

  return `${role} for the ${subject}.`
}

export { fileHeaderSummary }
