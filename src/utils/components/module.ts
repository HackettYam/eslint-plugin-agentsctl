/**
 * Guard `.tsx` module bodies so they declare only components, leaving route definition files
 *  outside the check.
 * @file module.ts
 */

import type { Rule } from 'eslint'

import { asArray } from '../predicates.js'

import { PASCAL_FILE, ROUTE_FILE } from './module-boundary.js'
import { checkModuleStatement } from './module-dispatch.js'
import { isNode } from './node.js'

export const isRouteDefinition = (filename: string): boolean => (
  ROUTE_FILE.test(filename) && !PASCAL_FILE.test(filename)
)

/**
 * Walk every statement of a `.tsx` module body and apply the component-only guard.
 * @param context Rule context passed to each statement check and used for reporting.
 * @param body Raw `Program` body; non-array input yields an empty walk and non-node entries are
 *  skipped.
 */
export function checkModuleStatements(context: Rule.RuleContext, body: unknown): void {
  const statements = asArray(body)
  for (const statement of statements) {
    if (!isNode(statement)) continue
    checkModuleStatement(context, statement)
  }
}
