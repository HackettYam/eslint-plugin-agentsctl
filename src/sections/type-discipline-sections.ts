/**
 * Declarative typing discipline: types declared WITH A NAME and never silencing the compiler;
 *  class and canonical shape fixed by contract: - `no-unsafe-assertion` — no `as unknown`, `as
 *  any` or `<T>x` (use `satisfies` or a correct annotation; `as const` is exempt by design). -
 *  `no-inline-types` — no inline object shapes in args, props, variables or class fields; an
 *  interface or type alias lives in its canonical layer (inline callback signatures are
 *  idiomatic annotations and stay allowed). - `no-non-null-assertion` — decision 'B': the house
 *  forbids `!`, so `non-nullable-type-assertion-style` (which demands `!`) stays OUT as a
 *  direct contradiction of this rule. - `array-type`, `consistent-*` and
 *  `method-signature-style` — one single canonical form per declaration family. -
 *  `explicit-member-accessibility` plus `parameter-properties` — classes with explicit
 *  accessibility and params turned into fields.
 * @file type-discipline-sections.ts
 */

import type { Linter } from 'eslint'

export const typeDisciplineRules: Linter.RulesRecord = {
  '@typescript-eslint/array-type': ['error', { default: 'array-simple' }],
  '@typescript-eslint/ban-tslint-comment': 'error',
  '@typescript-eslint/class-methods-use-this': 'error',
  '@typescript-eslint/consistent-generic-constructors': 'error',
  '@typescript-eslint/consistent-indexed-object-style': 'error',
  '@typescript-eslint/consistent-type-assertions': 'error',

  /*
   * House convention: object shapes use named `type` aliases; unions,
   *  tuples and generics also use `type`. One declaration form only.
   */
  '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
  '@typescript-eslint/explicit-member-accessibility': [
    'error',
    {
      accessibility: 'explicit',
      overrides: {
        accessors: 'explicit',
        constructors: 'no-public',
        methods: 'explicit',
        parameterProperties: 'explicit',
        properties: 'explicit',
      },
    },
  ],
  '@typescript-eslint/method-signature-style': 'error',
  '@typescript-eslint/no-confusing-non-null-assertion': 'error',
  '@typescript-eslint/no-dynamic-delete': 'error',
  '@typescript-eslint/no-empty-function': [
    'error',
    { allow: [
      'generatorMethods',
      'methods',
      'overrideMethods',
    ] },
  ],
  '@typescript-eslint/no-extraneous-class': ['error', { allowStaticOnly: true }],
  '@typescript-eslint/no-invalid-void-type': 'error',
  '@typescript-eslint/no-non-null-asserted-nullish-coalescing': 'error',
  '@typescript-eslint/no-non-null-assertion': 'error',
  '@typescript-eslint/no-unnecessary-parameter-property-assignment': 'error',
  '@typescript-eslint/no-unused-private-class-members': 'error',
  '@typescript-eslint/no-useless-constructor': 'error',
  '@typescript-eslint/no-useless-empty-export': 'error',
  '@typescript-eslint/parameter-properties': ['error', { prefer: 'parameter-property' }],
  '@typescript-eslint/prefer-function-type': 'error',
  '@typescript-eslint/unified-signatures': 'error',
  'agentsctl/no-inline-types': 'error',
  'agentsctl/no-unsafe-assertion': ['error', { unsafeOnly: true }],
}
