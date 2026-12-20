/**
 * Effect leaks (`effect-cleanup`): a `useEffect` that registers listeners, timers, observers
 *  or subscriptions MUST return its cleanup function. Without it the resource outlives
 *  unmounting and accumulates on every dependency change. The detection (subscription catalog
 *  plus cleanup return) lives in `utils/hooks/effects.ts` (no type info: it runs in both
 *  engines).
 * @file effect-cleanup.ts
 */

import type { Rule } from 'eslint'

import { checkEffectCleanup } from '../utils/hooks/effects.js'

export const effectCleanup: Rule.RuleModule = {
  create(context) {
    return {
      CallExpression: (node) => checkEffectCleanup(context, node),
    }
  },
  meta: {
    docs: {
      description: 'useEffect blocks that register listeners, timers or subscriptions return their cleanup function.',
    },
    messages: {
      cleanup: 'Subscription/timer without cleanup in `useEffect`: return the cleanup function (removeEventListener/clearInterval/clearTimeout/close) — the resource must not outlive the unmount or accumulate across renders.',
    },
    schema: [],
    type: 'problem',
  },
}
