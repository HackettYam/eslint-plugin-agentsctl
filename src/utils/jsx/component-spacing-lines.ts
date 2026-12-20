/**
 * Computes the lines and indentation the `component-space-between` fix keeps when it splits
 *  sibling components.
 * @file component-spacing-lines.ts
 */

import type { Node } from '../components/node-types.js'

import type { IndentInput, LineNode } from './component-spacing-types.js'

/**
 * Reads the start or end line of a node, defaulting to zero when `loc` is missing.
 * @param value Node whose `loc` field supplies the line information.
 * @param edge Which edge of the node to read, `start` or `end`.
 * @returns Line number of the requested edge, or zero without location data.
 */
export const lineOf = (value: Node, edge: 'end' | 'start'): number => {
  const { loc } = value as LineNode

  return loc?.[edge].line ?? 0
}

/**
 * Computes the indentation of the second component, reusing its own line or the parent indentation
 *  plus two spaces.
 * @param input Indent input with the rule context, both components and their parent.
 * @returns Leading whitespace the fix prepends to the second component.
 */
export const indentFor = (input: IndentInput): string => {
  const {
    context,
    first,
    parent,
    second,
  } = input
  const isSameLine = lineOf(first, 'end') === lineOf(second, 'start')
  if (isSameLine) {
    const parentLine = context.sourceCode.lines[lineOf(parent, 'start') - 1] ?? ''
    const parentIndent = (/^[ \t]*/u).exec(parentLine)?.[0] ?? ''

    return `${parentIndent}  `
  }
  const line = context.sourceCode.lines[lineOf(second, 'start') - 1] ?? ''

  return (/^[ \t]*/u).exec(line)?.[0] ?? ''
}
