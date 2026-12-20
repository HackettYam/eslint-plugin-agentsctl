/**
 * Wires the `no-value-linebreak` visitor map to the live rule context and points each guard
 *  family at its module. Fixers live in `linebreak-fixes.ts`, shared guards in
 *  `linebreak-guards.ts` and anchor guards in the two `linebreak-guards-*` modules.
 * @file linebreak-checks.ts
 */

import type { Rule } from 'eslint'

import {
  checkDeclarator,
  checkProperty,
  checkTypeAlias,
} from './linebreak-guards-anchor.js'
import {
  checkArrowBody,
  checkConditionalBranch,
  checkJsxContainer,
  checkReturnStatement,
  checkSpreadArgument,
} from './linebreak-guards-token.js'

/**
 * Builds the visitor map that routes each checked node type to its `no-value-linebreak` guard.
 * @param context Rule context supplying source text and the report sink used by every guard.
 * @returns Visitor listener keyed by node type, ready to hand back to ESLint.
 */
export function visitorsOf(context: Rule.RuleContext): Rule.RuleListener {
  return {
    ArrowFunctionExpression(node) {
      checkArrowBody(context, node)
    },
    ConditionalExpression(node) {
      checkConditionalBranch(context, node.consequent)
      checkConditionalBranch(context, node.alternate)
    },
    JSXExpressionContainer(node: Rule.Node) {
      checkJsxContainer(context, node)
    },
    Property(node) {
      checkProperty(context, node)
    },
    ReturnStatement(node) {
      checkReturnStatement(context, node)
    },
    SpreadElement(node) {
      checkSpreadArgument(context, node)
    },
    TSTypeAliasDeclaration(node: Rule.Node) {
      checkTypeAlias(context, node)
    },
    VariableDeclarator(node) {
      checkDeclarator(context, node)
    },
  }
}
