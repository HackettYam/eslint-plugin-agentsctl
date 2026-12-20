/**
 * Selects the sibling component pairs packed on the same line, leaving the blank-line policy
 *  to `@stylistic/jsx-newline`.
 * @file component-spacing-pair.ts
 */

import { isComponentElement } from './component-spacing-names.js'
import {
  hasLineBreak,
  isWhitespaceText,
} from './component-spacing-text.js'
import type { GapInput } from './component-spacing-types.js'

/**
 * Checks whether two sibling components share a line, treating a line break as already stacked.
 * @param input Gap input with the two components and the separator between them.
 * @returns True when both are components and no line break separates them.
 */
export const isPackedComponentPair = (input: GapInput): boolean => {
  const {
    first,
    second,
    separator,
  } = input
  const isComponentPair = isComponentElement(first) && isComponentElement(second)
  if (!isComponentPair) return false
  const isSeparatedByWhitespace = isWhitespaceText(separator)
  if (!isSeparatedByWhitespace) return true

  return !hasLineBreak(separator)
}
