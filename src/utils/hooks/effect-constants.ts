/**
 * Catalog of subscriptions and timers that open resources outside React and require cleanup in
 *  the `useEffect` that registers them. Hooks family, consumed by `effects.ts`.
 * @file effect-constants.ts
 */

/** Name of the effect hook that owns resource cleanup. */
export const EFFECT_NAME = 'useEffect'

/** Calls that register a listener, timer or subscription on the host. */
export const SUBSCRIPTION_CALLS = new Set([
  'addEventListener',
  'observe',
  'requestAnimationFrame',
  'requestIdleCallback',
  'setInterval',
  'setTimeout',
  'subscribe',
])

/** Constructors of live resources such as transports and observers. */
export const SUBSCRIPTION_CONSTRUCTORS = new Set([
  'BroadcastChannel',
  'EventSource',
  'IntersectionObserver',
  'MutationObserver',
  'ResizeObserver',
  'WebSocket',
  'Worker',
])
