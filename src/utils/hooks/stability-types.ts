/**
 * Declares the value kinds, the resolution context and the report target used to classify hook
 *  return values.
 * @file stability-types.ts
 */

import type { Rule } from 'eslint'

import type { Node } from '../components/node.js'

export type ValueKind = 'callback' | 'collection' | 'condition' | 'stable'

export type StabilityContext = {
  context: Rule.RuleContext,
  declarations: Map<string, Node>,
  reported: Set<Node>,
}

export type ReportTarget = {
  label: string,
  node: Node,
}
