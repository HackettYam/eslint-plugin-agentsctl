/**
 * Declares the text edit and block information types that the declaration insert works with.
 * @file fix-body-types.ts
 */

import type { AST } from 'eslint'

import type { Node } from '../components/node.js'

/** Describes a fix text edit as a source range plus its replacement text. */
type TextEdit = {
  range: [number, number],
  text: string,
}

/** Pairs the replacement boundary with the closing text of the insert. */
type TailInfo = {
  boundary: number,
  tail: string,
}

/** Carries the anchor range, body node, closing brace and optional first statement of a block. */
type BlockInfo = {
  anchorRange: [number, number],
  body: Node,
  closeBrace: AST.Token,
  first: Node | null,
}

export type {
  BlockInfo,
  TailInfo,
  TextEdit,
}
