/**
 * JSDoc named-tag parsing: extracts the param/property subject from the optional `{type}` and
 *  `[name=default]` decorations and keeps the rest of the payload as the initial description.
 *  The subject shape lives in `jsdoc-types.ts`.
 * @file jsdoc-named-tag.ts
 */

import type { NamedTagParts } from './jsdoc-parser-types.js'

/**
 * Removes an optional `{type}` prefix from a param/property payload.
 * @param text Payload after the tag name.
 * @returns Payload without the JSDoc type annotation.
 */
function stripTypeAnnotation(text: string): string {
  const trimmed = text.trim()
  const hasTypeAnnotation = trimmed.startsWith('{')
  if (!hasTypeAnnotation) return trimmed
  const typeEnd = trimmed.indexOf('}')
  const isTypeUnclosed = typeEnd === -1

  return isTypeUnclosed ? trimmed : trimmed.slice(typeEnd + 1).trim()
}

/**
 * Splits a param/property payload into subject and description.
 * @param text Payload after the tag name.
 * @returns Param/property name and the remaining description.
 */
function splitNamedTag(text: string): NamedTagParts {
  const payload = stripTypeAnnotation(text)
  const isBracketed = payload.startsWith('[')
  const subjectEnd = isBracketed ? payload.indexOf(']') : payload.search(/\s/u)
  const isSubjectOnly = subjectEnd === -1
  const rawSubject = (
    isSubjectOnly
      ? payload
      : payload.slice(0, isBracketed ? subjectEnd + 1 : subjectEnd)
  )
  const subject = (
    rawSubject
      .replace(/^\[|\]$/gu, '')
      .split('=')[0] ?? ''
  )
  const description = (
    isSubjectOnly
      ? ''
      : (
        payload
          .slice(isBracketed ? subjectEnd + 1 : subjectEnd)
          .replace(/^\s*-?\s*/u, '')
      )
  )

  return {
    description,
    subject,
  }
}

export { splitNamedTag }
