/**
 * Defines the JSDoc contract: the `recommended-typescript` surface of `eslint-plugin-jsdoc`
 *  (minus the seven structural form rules, the access rule and the six name-family checks
 *  the local rules own) plus the shape and content rules from the `contents`/`stylistic`
 *  families — active in EVERY scope. Documentation is a
 *  first-class contract: every symbol declares its block and its tags. SINGLE DEVIATION
 *  (typing redundant with TS): rules that REQUIRE types inside tags are off because the type
 *  lives in the TypeScript signature — `require-next-type`, `require-throws-type` and
 *  `require-yields-type`. In coherence, `no-types` stays ON: `@param` and `@returns` carry
 *  NAME and DESCRIPTION, never `{type}`. FORM FAMILY (single ownership): the seven structural
 *  checks (`check-alignment`, `require-asterisk-prefix`, `no-blank-blocks`,
 *  `no-blank-block-descriptions`, `no-multi-asterisks`, `no-bad-blocks`, `tag-lines`) moved to
 *  the local `agentsctl/jsdoc-form` — one comment parse feeds all seven (the vendor family
 *  parsed the same comment once per rule, ~450 ms per pass), the semantics are ported
 *  verbatim at the composed house defaults, and the RuleTester suite holds the differential
 *  fixtures. ACCESS (single ownership): `check-access` moved to the local
 *  `agentsctl/jsdoc-access` — the three access-control checks over one block parse shared
 *  through the `jsdoc-model` cache. NAMES FAMILY (single ownership): the six remaining
 *  checks (`check-param-names`, `check-property-names`, `check-tag-names`,
 *  `check-template-names`, `empty-tags`, `escape-inline-tags`) moved to the local
 *  `agentsctl/jsdoc-names` — one comment parse feeds all six (vendor ~1.3 s vs ~0.9 s on
 *  the package corpus), the semantics are ported verbatim at the composed house defaults
 *  (`typed` flipped ON, `tagNamePreference` unset), and the RuleTester suite plus a
 *  38-snippet vendor differential hold the fixtures (the single documented divergence is
 *  the report ANCHOR of consecutive redundant tags, kept per-tag). SURFACE:
 *  `recommended-typescript` active (check-types, check-values, implements-on-classes,
 *  multiline-blocks, no-defaults, no-types, reject-any-type, reject-function-type,
 *  require-jsdoc, require-param{,-description,-name}, require-property{,-description,-name},
 *  require-returns{,-check,-description}, require-yields{,-check}, ts-no-empty-object-type,
 *  valid-types) plus the shape/content rules the preset already applied (check-syntax,
 *  informative-docs). REDUNDANCY WITH THE LOCAL
 *  PLUGIN (no overlap): `block-comment-own-line` decides whether the block shares a line with
 *  code (position), while the form family describes the block's interior (asterisks,
 *  alignment, text on the opening/closing lines). `no-inline-types` bans inline type literals
 *  in TS and `no-types` bans redundant JSDoc types: both push the type to the signature.
 *  `no-eslint-disable` prevents suppressing these rules inline, so exceptions are declared
 *  here. TESTS/FIXTURES: the test overlay extras (`presets.ts` `testOverlayExtras`) turn off
 *  the REQUIREMENT block (require-jsdoc/param/returns/property/yields) — cases are described
 *  by their name and assertions, not by a template.
 * @file jsdoc-sections.ts
 */

import type { Linter } from 'eslint'

export const jsdocRules: Linter.RulesRecord = {
  /**
   * Docblock file header (local): every code file opens with its
   *  `/** ... *\/` block — prose naming the file's role plus the
   *  `@file <basename>` tag — and one blank line separates it from the
   *  code. Structurally composed together with the JSDoc gates (presence
   *  here, quality through `jsdoc-quality`); the fixes generate the
   *  scaffold from the path and the layer role of the architecture.
   *  Tests and Storybook stay exempt through the option globs.
   */
  'agentsctl/file-header': [
    'error',
    {
      ignoreFilePatterns: [
        '**/.storybook/**',
        '**/*.stories.*',
        '**/*.test.*',
        '**/__tests__/**',
        '**/storybook/**',
        '**/testing/**',
        '**/tests/**',
      ],
    },
  ],

  /**
   * Access-control contract (local): the ported `eslint-plugin-jsdoc` `check-access` checks
   *  at the composed house defaults — one valid level per `@access` tag, no mix of the
   *  generic tag with the specific access-control tags and one access-control tag per block.
   */
  'agentsctl/jsdoc-access': 'error',

  /**
   * Docblock form (local): the single owner of the seven structural checks the vendor form
   *  family provided — alignment, asterisk prefix, blank blocks, blank description lines,
   *  multi asterisks, jsdoc-shaped openers and the blank-tag-lines contract. One comment
   *  parse feeds all seven; the semantics are ported at the composed house defaults.
   */
  'agentsctl/jsdoc-form': 'error',

  /**
   * Tag and parameter names contract (local): the six remaining ported
   *  `eslint-plugin-jsdoc` checks at the composed house defaults — parameter names match
   *  the signature, dotted paths follow real entries, tag names are valid (typed at the
   *  house flip), `@template` names are used, empty-expected tags stay empty and inline
   *  tags are escaped.
   */
  'agentsctl/jsdoc-names': 'error',

  'jsdoc/check-syntax': 'error',
  'jsdoc/check-types': 'error',
  'jsdoc/check-values': 'error',
  'jsdoc/implements-on-classes': 'error',
  'jsdoc/informative-docs': 'error',
  'jsdoc/multiline-blocks': 'error',
  'jsdoc/no-defaults': 'error',
  'jsdoc/no-types': 'error',
  'jsdoc/reject-any-type': 'error',
  'jsdoc/reject-function-type': 'error',
  'jsdoc/require-jsdoc': 'error',
  'jsdoc/require-param': 'error',
  'jsdoc/require-param-description': 'error',
  'jsdoc/require-param-name': 'error',
  'jsdoc/require-property': 'error',
  'jsdoc/require-property-description': 'error',
  'jsdoc/require-property-name': 'error',
  'jsdoc/require-returns': 'error',
  'jsdoc/require-returns-check': 'error',
  'jsdoc/require-returns-description': 'error',
  'jsdoc/require-yields': 'error',
  'jsdoc/require-yields-check': 'error',
  'jsdoc/ts-no-empty-object-type': 'error',
  'jsdoc/valid-types': 'error',
}
