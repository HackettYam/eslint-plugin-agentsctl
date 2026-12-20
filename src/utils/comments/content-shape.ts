/**
 * File exemptions for the language content rules: which files may hold Spanish in their string
 *  contents (docs trees, Spanish i18n resources, and the detector data hooks whose own fixtures
 *  exercise Spanish prose). Pattern compilation mirrors `no-raw-predicates` / other path-scoped
 *  rules.
 * @file content-shape.ts
 */

import { isIgnoredFile } from '../repo-paths.js'

/** Exemption patterns for file contents, matched against the repo-relative path. */
const CONTENT_EXEMPT_PATTERNS: readonly RegExp[] = [
  /(^|\/)docs\//,
  /(^|\/)i18n\/resources\/es\//,
  /(^|\/)(src\/)?utils\/comments\/language-/,
  /(^|\/)__tests__\//,
]

/** Bare-word shape (accents included) that stays a prose candidate. */
const WORDISH_PATTERN = /^[a-záéíóúüñ]{2,}$/iu

/**
 * Decides whether a file is exempt from the content language rules.
 * @param filename Absolute file path of the visited source file.
 * @returns `true` when Spanish strings are allowed in the file contents.
 */
export const isContentExemptFile = (filename: string): boolean => isIgnoredFile(
  filename,
  CONTENT_EXEMPT_PATTERNS,
)

/**
 * Decides whether a string value prose candidate: plain prose carries
 *  internal whitespace, and bare alphabetic words stay candidates, while
 *  identifiers, paths, rule ids, code spans and URLs (separator-shaped,
 *  whitespace-free) exit the scan.
 * @param text String value under classification.
 * @returns `true` when the value should reach the language detector.
 */
export const isCandidateValue = (text: string): boolean => {
  const isProseShaped = (/\S\s\S/).test(text)
  const isBareWord = WORDISH_PATTERN.test(text.trim())

  return isProseShaped || isBareWord
}
