/**
 * Re-exports the token predicates, check shapes and wrap type families of the `linebreak`
 *  utilities. Consumers import the whole surface from this barrel rather than from each family
 *  file.
 * @file linebreak.ts
 */

export { CHAIN_TYPES, SPAN_TYPES } from './linebreak-constants.js'

export {
  hasPrematureClose,
  isParenWrapped,
  isSpanningValue,
} from './linebreak-span.js'

export {
  isChainBroken,
  isMemberBroken,
} from './linebreak-chain.js'

export {
  anchorTokenOf,
  isColonToken,
  isEqualsToken,
  isNotOpenParen,
  isOpenParenToken,
} from './linebreak-tokens.js'

export type { ValueCheck, ValueLinebreakCheck } from './linebreak-types.js'
