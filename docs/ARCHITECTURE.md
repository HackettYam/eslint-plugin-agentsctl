# Architecture

How the package is organized: the two halves of the contract, the composition flow from a
  flat-config entry down to a rule, and the testing contract that keeps the rule set honest.

## The two halves

**Rules half.** The `agentsctl/*` rules and the util families they share. This half knows
  nothing about the consuming workspace: no paths, no repo assumptions, no plugin imports. A
  rule module is `{ meta, create }`, and everything that is not the rule itself (helpers,
  option shapes, language detectors) lives in a util family file.

**Config kit half.** The declarative surface: rule-record sections, per-context globals, the
  `appBlock` factory with its block builders, and the public index that binds them. The kit
  produces flat-config data; section records are engine-agnostic, and only the builders
  consume vendor plugins at runtime.

## Module layers

Each directory owns one layer of the pipeline:

- `src/index.ts` — the public surface: flat named exports, no default export.
- `src/plugin.ts` — assembles the `agentsctl` plugin from the rule modules; the namespace
  comes from `meta.name`.
- `src/type-aware.ts` — `TYPE_AWARE_RULE_IDS`, the rule ids of the composition that need
  parser services.
- `src/globals.ts` — the per-context globals dedupe (`node`, `shared`).
- `src/rules/**` — one file per rule. The directory is pure by rule: its files define only
  the rule module, which `agentsctl/rules-dir-purity` enforces over the package itself.
- `src/utils/**` — the rule-family helpers: AST utilities, comment and language evidence
  stacks, declaration and layer predicates, string and value stores, test-contract shapes,
  plus the vendored `predicates` and `equality` modules and `repo-paths` (the `REPO_ROOT`
  workspace-marker walk-up).
- `src/sections/**` — vendor-contract rule records. A section imports ONLY the `eslint`
  types: it is pure data, safe for any engine to read, and free of runtime plugin objects.
- `src/factories/**` — the `appBlock` factory, its block builders
  (`app-block-entries.ts`), the vendor plugin registration (`app-block-plugins.ts`)
  and the declarative option surface (`app-block-options.ts`).

## Composition flow

1. The consuming flat-config entry calls `appBlock(files, options)`.
2. The factory inspects the option shape and delegates to one builder: a `language` option
   produces the dialect block, an absent `parser` produces the pure overlay, and otherwise
   the entry is a code block (projectService or custom parserOptions, globals, the
   TypeScript `import-x` resolver).
3. The builder merges `{ preset, extras }` into one `rules` record — the preset is the
   consumer's composed set (section exports spread together), the extras are per-scope
   deviations — and returns a single flat-config entry.
4. ESLint applies the rules; `TYPE_AWARE_RULE_IDS` lets a secondary engine filter out the
   ids it cannot run.

## Testing contract

Suites live in `__tests__/rules/**` and `__tests__/utils/**` (RuleTester plus pure unit
  cases) and run through `vitest.config.ts` with an inline speed contract: `testTimeout:
  500`, `slowTestThreshold: 300`, the pool capped at two workers, and in-process execution
  (`isolate: false` — the RuleTester cases are hermetic).

Coverage dogfoods the test-contract family at exactly 100 for all four metrics: the four
  contract rules, the shared glob util and the `src/utils/tests/**` family. Suites for the
  other rules and utils exist per family and stay outside the coverage include by design
  (each contract verifies its own scope). Skipping test cases is forbidden by
  `agentsctl/no-skipped-tests`, a rule of this same package; `src/utils/tests/test-shape.ts`
  is a type-only module, so its 0% coverage row is expected while the summary still passes.

## Extension points

- A consumer outside a workspace layout passes its own project target through the `project`
  option of `appBlock`; the default resolves the workspace root `tsconfig.json` through
  `REPO_ROOT`.
- Sections are plain records: composing a custom preset is additive and never touches the
  factory.
- New rules join through `src/plugin.ts`; they stay AST-only and keep their helpers in the
  `src/utils/**` families.
