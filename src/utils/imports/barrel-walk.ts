/**
 * Walks the module body to locate the imports and the top insertion point after directives and
 *  any glued guide comment.
 * @file barrel-walk.ts
 */

import type { Rule, SourceCode } from 'eslint'

import { isNull, isString } from '../predicates.js'
import { posixOf } from '../repo-paths.js'

import { type ImportShape } from './barrel-shape.js'

const sortAsc = (a: string, b: string): number => a.toLowerCase().localeCompare(b.toLowerCase())

const sourceValueOf = (imp: Rule.Node): string => {
  const { source } = imp as ImportShape
  const { value } = source

  return posixOf(isString(value) ? value : '')
}

const isDirective = (stmt: Rule.Node): boolean => (
  stmt.type === 'ExpressionStatement'
  && (stmt as { expression: { type: string } }).expression.type === 'Literal'
)

const importsOf = (sourceCode: SourceCode): Rule.Node[] => {
  const { ast } = sourceCode
  const body = ast.body as Rule.Node[]

  return body.filter((stmt) => stmt.type === 'ImportDeclaration')
}

/**
 * Locates the top insertion point for a file without imports, after directives and their glued
 *  comment.
 * @param sourceCode ESLint source code object exposing the AST body and comment ranges.
 * @returns Zero-width range placed at the first real statement, or `[0, 0]` for an empty body.
 */
const topOffsetOf = (sourceCode: SourceCode): [number, number] => {
  const { ast } = sourceCode
  const body = ast.body as Rule.Node[]
  const anchor = body.find((stmt) => !isDirective(stmt))
  if (!anchor) return [0, 0]
  const anchorStart = anchor.range?.[0] ?? 0
  const last = sourceCode.getCommentsBefore(anchor).at(-1)
  const lastEnd = last?.range?.[1] ?? null
  const isGlued = !isNull(lastEnd) && lastEnd + 1 === anchorStart
  if (isGlued) return [lastEnd, lastEnd]

  return [anchorStart, anchorStart]
}

export {
  importsOf,
  sortAsc,
  sourceValueOf,
  topOffsetOf,
}
