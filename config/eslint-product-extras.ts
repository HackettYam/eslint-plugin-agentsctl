/**
 * eslint-product-extras.ts — the product-scope self-lint values of the package: the
 *  `extras` record of the strict product block (`src/rules/**` + `src/utils/**`) declared by
 *  `eslint.config.ts`. Dedicated file so the composition only composes.
 *
 * The dedicated-file vocabulary of THIS package joins the rule defaults: the declarative
 *  data modules of the family (option surfaces, shape and spec modules, detector data and
 *  role tables — their module surface IS the contract) and the rule-module files (the
 *  `Rule.RuleModule` export IS the module's product API — exactly one per file, enforced by
 *  `agentsctl/rules-dir-purity`). The vendored predicate family is the barrel home of its
 *  own helpers (the raw operators appear HERE ONLY) and the fix tooling derives the barrel
 *  specifier per file.
 * @file eslint-product-extras.ts
 */

import type { Linter } from 'eslint'

import {
  MAGIC_STRING_ALLOW,
  MAGIC_STRING_IGNORE_CALLS,
} from '../src/sections/index.js'

/**
 * Product values for the strict code scope. The dedicated-file vocabulary of THIS package
 *  joins the rule defaults: the declarative data modules of the family (option surfaces,
 *  shape and spec modules, detector data and role tables — their module surface IS the
 *  contract) and the rule-module files (the `Rule.RuleModule` export IS the module's product
 *  API — exactly one per file, enforced by `agentsctl/rules-dir-purity`). The vendored
 *  predicate family is the barrel home of its own helpers (the raw operators appear HERE
 *  ONLY) and the fix tooling derives the barrel specifier per file.
 */
export const productExtras: Linter.RulesRecord = {
  'agentsctl/no-loose-declarations': [
    'error',
    {
      declarationFilePatterns: [
        '**/constants.ts',
        '**/*-constants.ts',
        '**/types.ts',
        '**/*-types.ts',
        '**/*-type.ts',
        '**/contract.ts',
        '**/contracts.ts',
        '**/*-contract.ts',
        '**/*-contracts.ts',
        '**/contracts/**',
        '**/routes/**',
        '**/*-copy.ts',
        '**/*-prompt.ts',
        '**/i18n/**',
        '**/*-options.ts',
        '**/*-shape.ts',
        '**/*-spec.ts',
        '**/*-shots.ts',
        '**/*-patterns.ts',
        '**/*-data.ts',
        '**/*-roles.ts',
        '**/*-defaults.ts',
        '**/src/rules/**',
      ],
    },
  ],
  'agentsctl/no-magic-string': [
    'error',
    {
      allow: [
        ...MAGIC_STRING_ALLOW,

        /*
         * ESTree/TS/JSX node-type discriminants: the intrinsic vocabulary of the rule
         *  mechanics — the package compares node types as its domain operation, the same
         *  class as the `typeof` words. Shape: PascalCase words, optionally with the `TS`
         *  or `JSX` prefix.
         */
        '^(?:(?:[A-Z][a-z0-9]+)+|TS[A-Za-z0-9]+|JSX[A-Za-z0-9]+)$',
      ],
      ignoreCalls: [
        ...MAGIC_STRING_IGNORE_CALLS,

        /*
         * `report`: the report descriptor carries rule-mechanics ids by definition — the
         *  `messageId` value references a key declared in the rule's own `meta.messages`.
         *  `checkValueLinebreak`: the family accessor of the value-linebreak family whose
         *  descriptor carries the beside-message ids of that rule.
         */
        'checkValueLinebreak',
        'report',
      ],
      ignoreFilePatterns: [
        '**/i18n/**',
        '**/routeTree.gen.ts',
      ],
      minLength: 4,
    },
  ],
  'agentsctl/no-raw-predicates': [
    'error',
    {
      ignoreFilePatterns: [
        '**/src/utils/equality.ts',
        '**/src/utils/nullish.ts',
        '**/src/utils/order.ts',
        '**/src/utils/primitives.ts',
        '**/src/utils/string.ts',
        '**/src/utils/structure.ts',
      ],
      predicateBarrel: {
        entry: 'packages/eslint-plugin/src/utils/predicates.js',
      },
    },
  ],
}
