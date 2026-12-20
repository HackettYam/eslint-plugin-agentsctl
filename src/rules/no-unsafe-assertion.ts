/**
 * UNSAFE type overrides are forbidden: `as unknown`, `as any` and `<T>expr` silence or replace
 *  the compiler contract. The house declares named types and uses `satisfies`, which verifies
 *  without replacing them. Exempt by design: `as const` (freezes literal types) and structural
 *  casts to named shapes (related narrowing). `unsafeOnly: false` means a total ban (future
 *  migration, max-strict). The checks live in
 *  `utils/declarations/unsafe-assertion-checks.ts`.
 * @file no-unsafe-assertion.ts
 */

import type { Rule } from 'eslint'

import {
  checkSilentAssertion,
  checkTypeAssertion,
} from '../utils/declarations/unsafe-assertion-checks.js'
import type { NoUnsafeAssertionOptions } from '../utils/declarations/unsafe-assertion-options.js'

export const noUnsafeAssertion: Rule.RuleModule = {
  create(context) {
    const options = (context.options[0] ?? {}) as NoUnsafeAssertionOptions
    const unsafeOnly = options.unsafeOnly ?? true

    return {
      TSAsExpression: (node: Rule.Node) => checkSilentAssertion(
        context,
        node,
        unsafeOnly,
      ),
      TSTypeAssertion: (node: Rule.Node) => checkTypeAssertion(context, node),
    }
  },
  meta: {
    docs: { description: 'Type-silencing assertions (`as unknown`/`as any`/`<T>x`) are forbidden.' },
    messages: { assertion: 'Type-silencing assertion (unknown/any) forbidden: declare the type by name or use satisfies.' },
    schema: [
      {
        additionalProperties: false,
        properties: { unsafeOnly: { type: 'boolean' } },
        type: 'object',
      },
    ],
    type: 'problem',
  },
}
