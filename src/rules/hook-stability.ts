/**
 * Hook return stability (`hook-stability`): a custom hook (`use*`) never returns callbacks or
 *  collections and objects rebuilt on every render. Callbacks are created with `useCallback`,
 *  derived collections with `useMemo`, and conditions are named in the body instead of being
 *  evaluated inline in the return. The AST detection and local identifier resolution live in
 *  `utils/hooks/**` (the rule also runs in the Oxlint bridge, without type info). Tests and
 *  Storybook stay out through the fixtures overlay.
 * @file hook-stability.ts
 */

import type { Rule } from 'eslint'

import { checkHookStability } from '../utils/hooks/stability-check.js'

export const hookStability: Rule.RuleModule = {
  create(context) {
    return {
      ArrowFunctionExpression: (node) => checkHookStability(context, node),
      FunctionDeclaration: (node) => checkHookStability(context, node),
      FunctionExpression: (node) => checkHookStability(context, node),
    }
  },
  meta: {
    docs: {
      description: 'Custom hooks return stable values: callbacks via useCallback, derived collections via useMemo, and named conditions instead of inline ones.',
    },
    messages: {
      callback: 'Direct callback in the hook return (`{{name}}`): create the function with `useCallback` and return the stable reference — the consumer must never receive a fresh function per render.',
      condition: 'Inline condition in the return (`{{name}}`): derive the value into a named constant before the return (memoize it when it produces collection/object/function).',
      derived: 'Unmemoized derived collection/object (`{{name}}`): wrap the creation in `useMemo` with its dependencies — the return must not rebuild the collection per render.',
    },
    schema: [],
    type: 'problem',
  },
}
