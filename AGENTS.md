# AGENTS.md — @agentsctl/eslint-plugin

Operating notes for coding agents working IN this package. The package is the plugin library
  (`@agentsctl/eslint-plugin`): 51 `agentsctl/*` ESLint rules, their shared rule utils, the
  generic rule-record sections and the `appBlock` factory. It is self-sufficient: scripts,
  tests, coverage contract and docs live inside the package directory.

## Scope and layout

```text
packages/eslint-plugin/
├── src/                   # the plugin library: rules, utils, sections, presets, factories
│   ├── factories/         # appBlock factory, block builders, plugin registration,
│   │                      #   option surface
│   ├── globals.ts         # per-context globals dedupe (node / shared)
│   ├── index.ts           # public API (all of the above, flat named exports)
│   ├── plugin.ts          # assembles the `agentsctl` plugin (namespace from meta.name)
│   ├── presets.ts         # composed house preset + the self-lint extras (config,
│   │                      #   rules-dir, test overlay)
│   ├── rules/             # 50 rule modules ({meta, create} files, one per rule)
│   ├── sections/          # generic rule-record sections (vendor plugin contracts) + barrel
│   ├── type-aware.ts      # TYPE_AWARE_RULE_IDS (rule ids that need parserServices)
│   └── utils/             # rule-family helpers (ast, comments, declarations, layers,
│                          #   strings, values, tests) + vendored predicates/equality +
│                          #   repo-paths (REPO_ROOT walk-up)
├── __tests__/             # RuleTester suites (colocated under __tests__/{rules,utils})
├── config/                # self-validation machinery + config values
│   ├── bundle-build.ts    # rolldown bundling of the config graph + freshness manifest
│   ├── bundle-graph.ts    # freshness walk + stale-reason check the loader reads
│   ├── config-graph.ts    # the full self-validation composition (bundled graph)
│   └── eslint-product-extras.ts
│                          # product-scope self-lint values (the strict product block)
├── docs/                  # user-facing documentation (single files, one topic each)
│   └── rules/             # one dedicated doc per rule (exemplar: no-magic-string.md)
├── eslint.config.ts       # self-validation main pass (house preset, own scopes)
├── eslint-mdlint.config.ts
│                          # self-validation markdownlint pass
├── eslint-cycle.config.ts # self-validation module-graph pass
└── vitest.config.ts       # test + coverage contract of the package
```

## Verification scripts

Inside `packages/eslint-plugin/`:

- `pnpm typecheck` — `tsc --noEmit -p tsconfig.json` (strict, noUncheckedIndexedAccess,
  exactOptionalPropertyTypes are inherited from the workspace base config).
- `pnpm lint` — the package validates ITSELF with its own contract, in three chained ESLint
  passes over `eslint.config.ts` (main contract over code + the markdown dialect),
  `eslint-mdlint.config.ts` (markdownlint style pass) and `eslint-cycle.config.ts`
  (module-graph pass). The preset is the composed `housePreset` of the package's own
  sections — nothing imported from the host composition.
- `pnpm test:coverage` — `vp test --coverage` (the inline vitest contract of
  `vitest.config.ts`). `pnpm test` runs the same suites without coverage.

## Pre-bundled config load (why `config/bundle-*` exists)

- The composition moved to `config/config-graph.ts` so `eslint.config.ts` is a THIN loader:
  when the freshness manifest (`dist/config-bundle.json`) matches the current graph files,
  the loader imports the pre-built bundle (`dist/config-bundle.mjs`) — one module instead
  of the ~440-module jiti walk (config load 7.6 s → ~1.5 s; single-file lint wall 7.3 s →
  ~3.3 s). When the bundle is missing or stale the loader falls back to the jiti graph
  load — always correct, just slower.
- Any edit under `src/**`, `config/**` or the root config files marks the bundle STALE
  (over-approximate mtime walk, so unrelated file edits also mark it); `pnpm bundle`
  rebuilds (rolldown, `external` for bare + `node:` imports, a resolveId bridge maps the
  graph's `.js` specifiers onto the `.ts` sources), and the `lint` script runs the build
  first, so the gate keeps the bundle warm. The IDE ESLint server loads the ROOT platform
  bundle (`node_modules/.config-bundle/`), not this one: warm it with `node
  config/bundle-build.ts` from the REPO ROOT after checkout or root-config edits —
  `pnpm --filter @agentsctl/eslint-plugin bundle` only warms this package's self-lint.
- The build script is plain Node-run TS (`node config/bundle-build.ts`, Node 24+ type
  stripping, `allowImportingTsExtensions` in the package tsconfig for the `.ts`
  specifier). `dist/` is gitignored and ignored by every lint pass.

## Self-lint contract (product code at full strictness)

- The product code (`src/rules/**` + `src/utils/**`) runs under the FULL `housePreset`: the
  five rules that were historically relaxed (`no-magic-numbers`, `no-loose-declarations`,
  `no-magic-string`, `no-raw-predicates`, `no-unsafe-assertion`) are ON for it and the code
  was FIXED, not exempted — no `eslint-disable` anywhere in the package. Broader exceptions
  belong to the consumer composition (`productExtras` in `config/eslint-product-extras.ts`
  declares the dedicated-file vocabulary of the package itself).
- The loose-AST reads are why the code stays clean without suppression:
  `src/utils/components/node.ts` holds the bridge family (`asReportNode` at the report
  boundary, `asLooseNode` at the walk entry), `src/utils/structure.ts` holds `asArray`
  (array-shaped loose fields, empty-array fallback, re-exported by the predicates barrel)
  and `src/utils/ast/guards.ts` holds `typeOf` (unknown `.type` reads) plus the
  member-call-aware `calleeName`. Rule visitors read estree fields directly after the type
  check — dead guards over non-nullable fields are dropped (`no-unnecessary-condition` is
  ON).
- Casts to named shapes are the lint-clean idiom: a named type reference is opaque to
  `no-unsafe-assertion`, so one-line bridges (`const asFoo = (value: unknown): FooShape =>
  value as FooShape`) name the conversion at the boundary instead of inlining `unknown`
  cast targets.

## Test contract (enforced by two of the rules in this package)

- `testTimeout: 500` and `slowTestThreshold: 300` are declared INLINE in
  `vitest.config.ts` (the canonical vitest key is `testTimeout`). Per-test budgets stay under
  the 500 ms ceiling; the suite runs at `maxWorkers: 2` and `isolate: false` (hermetic
  RuleTester cases).
- Coverage dogfoods ONLY the test-contract family: the four rules
  (`no-skipped-tests`, `test-colocation`, `vitest-coverage-100`, `vitest-speed-budget`),
  `src/utils/glob-to-regexp.ts` and `src/utils/tests/**`. The rest of the rules and utils run
  per-family suites OUTSIDE the coverage include by design (each contract, its own scope).
- Skipping tests is forbidden (`no-skipped-tests` treats `.skip/.only/.todo` as an error
  finding): trim or fix the case, never disable it.
- `src/utils/tests/test-shape.ts` is a type-only module: v8 skips it as an empty file and
  the aggregate summary still passes.

## Adding a rule (checklist)

1. Create `src/rules/<kebab-name>.ts` exporting `export const <camelName>: Rule.RuleModule`.
2. The file defines ONLY the rule module. Helper functions, consts and the option/shape
   types live in the matching `src/utils/**` family file, and the `create` body only
   composes: option/scope gates (early `if` returns), thin single-expression aliases and
   ONE-EXPRESSION listeners that delegate to the family — no block-bodied closures,
   walkers or loops inside create (the `rules-dir-purity` rule of this very plugin
   enforces it on itself — dogfood).
3. Register the rule in `src/plugin.ts` (`Object.assign` of the rules record, ordered
   alphabetically — perfectionist sorts the object literal, keep it sorted).
4. Tests live in `__tests__/rules/<kebab-name>.test.ts` using `RuleTester` (globals from the
   test environment power the suite registration).
5. Every file opens with the `/** ... @file <basename>.ts */` header and follows the house
   wrap conventions for docblocks.
6. Options: validate the shape in the module header of the rule and document it in
   `docs/rules.md` (table row) — the catalog table is the single rule index.
7. Run `pnpm typecheck` and `pnpm test:coverage` before handing off.

## Integration constraints (learned the hard way)

- TS sources, not dist: consumers load this package through jiti (ESLint loads TS configs
  natively). `.js` specifiers inside the package resolve to the `.ts` files via the consumer's
  jiti mapping.
- Plugin identity is by realpath: when the consumer imports a plugin both from the package
  sources AND from its own `node_modules`, the peer dependency graph MUST produce a single
  store instance of the plugin, or ESLint's flat config rejects the redefinition
  (`Cannot redefine plugin "<name>"`). Keep peer versions pinned to the versions the
  consuming workspace already resolved (see `pnpm-workspace.yaml` overrides in the host).
- Relative specifiers INTO the package (`.../packages/eslint-plugin/src/...`) keep the
  sources on the consumer's internal module graph for bundler-loaded configs. Bare
  `@agentsctl/eslint-plugin` imports inside other packages' configs are fine for jiti, but
  bundler-bundled configs externalize node_modules links and break on the runtime ESM loader:
  relative specifiers are the safe default inside config bundles.
- `REPO_ROOT` (`src/utils/repo-paths.ts`) walks up to the nearest `pnpm-workspace.yaml`;
  a consumer outside a workspace layout falls back to a fixed depth and should be replaced by
  an injected setting (a known extension point for the factory).
- The rule-record sections (`src/sections/**`) only import the `eslint` types — they are
  declarative data. Anything that needs plugin objects at runtime belongs in
  `src/factories/**` (the block builders) and lists its plugins as peer dependencies.

## Language and style contract

- Comments, docblocks and docs are English (the `english-comments` / `english-content` rules
  of this plugin enforce it over its own sources too).
- No `eslint-disable` directives anywhere in the package: fix the code, and if a rule needs a
  broader exception, raise it in the consumer composition options instead.
- Markdown docs: prose lines stay under 100 columns; wrapped continuation lines indent two
  spaces under their parent line; fenced blocks declare their language; files stay under 300
  lines (split into sibling files in `docs/` instead of trimming).

## Commit and data conventions

- The host repository enforces lefthook + commitlint (`<type>(<scope>): <subject>` bullets in
  the body). Uncommitted changes belong to the operator; agents keep git read-only except the
  approved linked-worktree rebase in the root `AGENTS.md`.
- No CI workflows: the scripts listed above ARE the verification surface.
