/**
 * Type shapes of the JSX spacing family: the packed sibling pair input and the indentation
 *  input the fix consumes, plus the loose line node read.
 * @file component-spacing-types.ts
 */

import type { Rule } from 'eslint'

import type { Node } from '../components/node-types.js'

/** Extends a node with the nullable `loc` shape used by the loose JSX walk. */
export type LineNode = Node & {
  loc?: {
    end: { line: number },
    start: { line: number },
  } | null | undefined,
}

/** Groups the two adjacent components with the separator node that sits between them. */
export type GapInput = {
  first: Node,
  second: Node,
  separator: Node,
}

/**
 * Groups the rule context, the adjacent components and their parent for the indentation
 *  calculation.
 */
export type IndentInput = {
  context: Rule.RuleContext,
  first: Node,
  parent: Node,
  second: Node,
}

/** Groups the rule context, the adjacent components and their parent for the spacing report. */
export type PairInput = {
  context: Rule.RuleContext,
  first: Node,
  parent: Node,
  second: Node,
}

/**
 * Listener shape for the JSX walk: element and fragment nodes arrive from the
 *  TypeScript parser instead of the core ESLint node contract.
 */
export type JsxChildrenListener = {
  JSXElement: (node: unknown) => void,
  JSXFragment: (node: unknown) => void,
}
