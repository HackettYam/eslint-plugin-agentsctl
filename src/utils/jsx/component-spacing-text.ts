/**
 * Reads JSX children and whitespace so only pure whitespace separators keep sibling components
 *  adjacent.
 * @file component-spacing-text.ts
 */

import { isNode, type Node } from '../components/node.js'
import { isString } from '../predicates.js'

/**
 * Reads the JSX children of a node, filtered to actual AST nodes.
 * @param value Node whose `children` field is filtered.
 * @returns Child nodes of the element, or an empty list when absent.
 */
export const childrenOf = (value: Node): Node[] => {
  const { children } = value

  return Array.isArray(children) ? children.filter(isNode) : []
}

/**
 * Checks whether a child is a JSX text node holding only whitespace.
 * @param value Child node examined for its `JSXText` type and blank trimmed text.
 * @returns True when the text is empty after trimming.
 */
export const isWhitespaceText = (value: Node): boolean => {
  const isText = value.type === 'JSXText'
  if (!isText) return false
  const { value: text } = value

  return isString(text) && text.trim() === ''
}

/**
 * Checks whether a whitespace child spans several lines, marking stacked children.
 * @param value Whitespace text node whose string value is scanned.
 * @returns True when the text contains a newline character.
 */
export const hasLineBreak = (value: Node): boolean => {
  const { value: text } = value

  return isString(text) && text.includes('\n')
}
