# Guides

Task-oriented recipes: add a rule to the plugin, adopt the kit in an existing workspace,
  keep a secondary lint engine in sync, and migrate a legacy scoped config.

## Add a rule

1. Write `src/rules/<kebab-name>.ts`. The file defines ONLY the rule module
   (`{ meta, create }`); helpers, option shapes and detection state go into the matching
   `src/utils/**` family file. The package enforces this over itself via
   `agentsctl/rules-dir-purity`.
2. Register the rule in `src/plugin.ts`; the rules record stays alphabetically sorted.
3. Describe the rule in `docs/rules.md` — the catalog table is the single rule index — and
   write its dedicated doc `docs/rules/<kebab-name>.md` (the template is
   `docs/rules/no-magic-string.md`: how it works, exemptions, correct and incorrect code,
   the full option surface with rule and composed defaults, when it fits).
4. Test with RuleTester in `__tests__/rules/<kebab-name>.test.ts`, covering `valid` and
   `invalid` cases with exact message assertions.
5. Add the rule to the consumer presets that must carry it. An unregistered rule is inert
   even when the plugin is loaded.
6. Verify with `pnpm typecheck` and `pnpm test:coverage` inside the package.

Rules in this package are AST-only: no type information and no module resolution at rule
  time. Options are validated in the rule itself and reported as error findings, never as
  thrown parser errors.

## Adopt the kit in an existing workspace

- Map scopes to blocks FIRST, then rules: one `appBlock` per scope family (code, dialect,
  fixture-and-test overlay). The per-scope exceptions belong in `extras`, not in orphaned
  rule declarations scattered over the composition.
- Compose the shared preset from the section records in ONE module, so every scope consumes
  the same set and drift shows as a single diff.
- Pin the peer plugin family at the workspace level (see `README.md`): ESLint dedupes
  plugins by module identity, and a package-side copy of the same vendor plugin throws
  `Cannot redefine plugin "<name>"` at config build time. When a peer range drifts beyond
  the resolved version, pin with a workspace override and keep the composition single-copy.
- Start with the local rules (`agentsctl/*`) and grow the preset with vendor sections one
  family at a time. The preset merge is additive, so adoption can proceed scope by scope
  without freezing the whole codebase at once.

## Bridge a secondary engine

Section records are the bridge surface: engine-agnostic data, reusable by another lint
  engine. `TYPE_AWARE_RULE_IDS` filters out exactly the ids the second engine cannot run,
  and everything AST-based can be mirrored. Practical shape:

- Run the secondary engine as a fast pre-pass (AST subset) and keep the ESLint contract as
  the authority gate.
- When a rule id exists on both engines but diverges semantically, switch the secondary copy
  off and keep it only in ESLint — one authoritative rule beats two half-truths.
- Version-lock the shared plugin family from the workspace so both engines resolve ONE
  module instance per plugin (the same identity rule as above).

## Migrate a legacy config

A legacy scoped config converts mechanically: the scope becomes the block, the rule map
  becomes `extras`, and the moved rules keep their exact options.

```js
// before
{ files: ['src/**/*.ts'], rules: { 'max-lines': ['error', 250] } }

// after
appBlock(['src/**/*.ts'], {
  extras: { 'max-lines': ['error', 250] },
  preset: composedPreset,
})
```

Rules that relied on a plugin need the plugin in the block's `plugins` record: the builders
  wire the plugins of the contracts they own, and a custom plugin joins through the
  `plugins` option.
