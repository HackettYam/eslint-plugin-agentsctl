/**
 * Simple glob-to-RegExp conversion shared by the plugin's local rules.
 * @file glob-to-regexp.ts
 */

const escapeRegex = (source: string): string => source.replace(/[.+?^${}()|[\]\\]/g, '\\$&')

/**
 * Converts a simple glob pattern into a RegExp: `**` matches any path,
 *  `*` matches a segment without `/`, and `[A-Z...]` is a character
 *  class that is not escaped. Unicode placeholders are substituted
 *  BEFORE escaping: `\u0000` stands for `**` and `\u0001` for `*`.
 * @param pattern Glob pattern translated into the regular expression
 *  source.
 * @returns Anchored regular expression matching paths that satisfy the
 *  glob.
 */
export const globToRegExp = (pattern: string): RegExp => {
  const normalized = (
    pattern
      .replaceAll('\\', '/')
      .replaceAll('**', '\u0000')
      .replaceAll('*', '\u0001')
  )
  // `[...]` groups survive escaping: they are glob character classes.
  const source = (
    normalized
      .split(/\[([^\]]+)\]/)
      .map((segment, index) => {
        /** Alternation of the capture split: odd segments sit inside brackets. */
        const BRACKET_GROUP_STEP = 2
        const BRACKET_GROUP_PHASE = 1
        const isBracketGroup = index % BRACKET_GROUP_STEP === BRACKET_GROUP_PHASE

        return (
          isBracketGroup
            ? `[${segment}]`
            : (
              escapeRegex(segment)
                .replaceAll('\u0000/', '(?:.*/)?')
                .replaceAll('\u0000', '.*')
                .replaceAll('\u0001', '[^/]*')
            )
        )
      })
      .join('')
  )

  return new RegExp(`^${source}$`)
}
