/**
 * Dotted-name path helpers of the `agentsctl/jsdoc-names` check, ported verbatim from the
 *  `eslint-plugin-jsdoc` utils: the quote-tolerant comparisons of the documented and
 *  expected dotted paths.
 * @file jsdoc-names-paths.ts
 */

import { isEquals } from '../predicates.js'

/**
 * Removes the quotes around a dotted path segment (the vendor `dropPathSegmentQuotes`).
 * @param pathName Dotted path possibly carrying quoted segments.
 * @returns Path with the segment quotes dropped.
 */
const dropPathSegmentQuotes = (pathName: string): string => {
  return pathName.replaceAll(/\.(['"])(.*)\1/gu, '.$2')
}

/**
 * Builds a comparator telling whether a documented path matches an expected path, with the
 *  quote tolerance above (the vendor `comparePaths`).
 * @param name Expected dotted path.
 * @returns Predicate over the documented paths.
 */
const comparePaths = (name: string): ((otherPathName: string) => boolean) => {
  return (otherPathName: string): boolean => {
    const isExactMatch = isEquals(otherPathName, name)
    const isQuotedMatch = isEquals(
      dropPathSegmentQuotes(otherPathName),
      dropPathSegmentQuotes(name),
    )

    return isExactMatch || isQuotedMatch
  }
}

/**
 * Tells whether a documented path does NOT begin with the other path (the vendor
 *  `pathDoesNotBeginWith`), with the quote tolerance above.
 * @param name Documented dotted path.
 * @param otherPathName Candidate prefix path.
 * @returns True when the path does not begin with the prefix.
 */
const pathDoesNotBeginWith = (name: string, otherPathName: string): boolean => {
  const notPlainPrefix = !name.startsWith(otherPathName)
  const notQuotedPrefix = !dropPathSegmentQuotes(name).startsWith(
    dropPathSegmentQuotes(otherPathName),
  )

  return notPlainPrefix && notQuotedPrefix
}

export {
  comparePaths,
  dropPathSegmentQuotes,
  pathDoesNotBeginWith,
}
