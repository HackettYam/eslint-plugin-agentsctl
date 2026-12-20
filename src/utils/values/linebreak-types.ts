/**
 * Defines the check shapes shared by the value span guard and the anchor break guard. One
 *  shape carries the anchor plus first token; the other adds the report message id.
 * @file linebreak-types.ts
 */

import type { AST, Rule } from 'eslint'

/** Pairs an anchor token, first value token and value node for span inspection. */
export type ValueCheck = {
  anchor: AST.Token,
  first: AST.Token,
  value: Rule.Node,
}

/** Extends the value check with the message id reported when a break sits beside the anchor. */
export type ValueLinebreakCheck = {
  anchor: AST.Token,
  besideMessageId: 'noWrap' | 'noWrapDeclarator' | 'noWrapReturn' | 'noWrapSpread' | 'noWrapType',
  first: AST.Token,
  value: Rule.Node,
}
