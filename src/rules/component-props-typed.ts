/**
 * Typed props contract (`component-props-typed`): component `X` consumes its props as
 *  `<X>Props` — the definition lives in the `types.ts` of its family/scope and the component
 *  imports it. Three cases are reported: destructuring without annotation, an inline (literal)
 *  type and a name outside the contract (for example a generic `ProviderProps` on provider
 *  `X`). Components without props (0 params) stay outside the contract because there is no
 *  binding to name. The mechanics live in `utils/components/props.ts` — this module only
 *  applies the guard.
 * @file component-props-typed.ts
 */

import type { Rule } from 'eslint'

import { checkComponentPropsFile } from '../utils/components/props.js'

export const componentPropsTyped: Rule.RuleModule = {
  create(context) {
    return {
      Program: (program) => checkComponentPropsFile(context, program.body),
    }
  },
  meta: {
    docs: {
      description: 'Component X consumes its props as XProps, imported from the family types module.',
    },
    messages: {
      inline: 'Component props typed inline: declare them in the family types.ts as <Name>Props and import them.',
      mismatch: 'The props type must be named <Name>Props (family contract X/{X.tsx, X.model.ts, types.ts, index.ts}).',
      untyped: 'Destructured props without typing: annotate them with <Name>Props imported from the family types.ts.',
    },
    schema: [],
    type: 'problem',
  },
}
