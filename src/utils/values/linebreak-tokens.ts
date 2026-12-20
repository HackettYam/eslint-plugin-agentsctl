/**
 * Provides token predicates that locate value anchors and parenthesized openings for
 *  `no-value-linebreak`. Anchor lookup steps back one token when the value is already wrapped.
 * @file linebreak-tokens.ts
 */

import type { AST, Rule } from 'eslint'

import { isNullish } from '../predicates.js'

/**
 * Narrows a token to an equals sign used as a value anchor.
 * @param token Token tested against the `=` literal.
 * @returns `true` when the token's value is an equals sign.
 */
export const isEqualsToken = (token: AST.Token | null): token is AST.Token => token?.value === '='

/**
 * Narrows a token to a colon used as an object property anchor.
 * @param token Token tested against the `:` literal.
 * @returns `true` when the token's value is a colon.
 */
export const isColonToken = (token: AST.Token | null): token is AST.Token => token?.value === ':'

/**
 * Narrows a token to an opening parenthesis that may start a wrap.
 * @param token Token tested against the `(` literal.
 * @returns `true` when the token's value is an opening parenthesis.
 */
export const isOpenParenToken = (token: AST.Token | null): token is AST.Token => token?.value === '('

/**
 * Filters out opening parentheses while walking backwards toward an anchor token.
 * @param token Token compared against the opening parenthesis literal.
 * @returns `true` for every token that is not an opening parenthesis.
 */
export const isNotOpenParen = (token: AST.Token): boolean => token.value !== '('

/**
 * Finds the anchor token before a value, stepping past one wrapping parenthesis.
 * @param context Rule context used to walk the token stream backwards.
 * @param value Value node whose preceding token is examined for the anchor.
 * @param isAnchor Predicate recognizing the anchor literal being sought.
 * @returns Anchor token found before the value, or `null` when none matches.
 */
export function anchorTokenOf(
  context: Rule.RuleContext,
  value: unknown,
  isAnchor: (token: AST.Token | null) => token is AST.Token,
): AST.Token | null {
  const { sourceCode } = context
  const isMissingValue = isNullish(value)
  if (isMissingValue) return null
  const before = sourceCode.getTokenBefore(value as Rule.Node)
  if (isAnchor(before)) return before
  if (isOpenParenToken(before)) {
    const candidate = sourceCode.getTokenBefore(before)
    if (isAnchor(candidate)) return candidate
  }

  return null
}
