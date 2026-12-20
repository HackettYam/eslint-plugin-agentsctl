/**
 * Constants of the hook stability family: the indirection depth cap the classifier follows and
 *  the message id map that labels each derived value kind.
 * @file stability-constants.ts
 */

import type { ValueKind } from './stability-types.js'

/**
 * Caps how many identifier indirections the classifier follows (`rows` → `items` → ...) before it
 *  treats the value as stable.
 */
export const MAX_DEPTH = 4

/** Maps a value kind to its public `messageId`, or `null` when the value is stable. */
export const MESSAGE_BY_KIND: Record<ValueKind, string | null> = {
  callback: 'callback',
  collection: 'derived',
  condition: 'condition',
  stable: null,
}
