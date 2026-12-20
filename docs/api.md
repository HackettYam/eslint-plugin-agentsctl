# API reference

The public surface of the package: one entry point plus two subpaths, flat named exports,
  no default exports.

| Import spec | Contents |
| --- | --- |
| `@agentsctl/eslint-plugin` | The full surface (everything below). |
| `@agentsctl/eslint-plugin/plugin` | The plugin assembly only. |
| `@agentsctl/eslint-plugin/type-aware` | `TYPE_AWARE_RULE_IDS` only. |

## Plugin, factory and types

| Export | Kind | Description |
| --- | --- | --- |
| `agentsctlLocalPlugin` | `ESLint.Plugin` | The `agentsctl` plugin: 47 rules plus metadata; `meta.name` carries the namespace. |
| `TYPE_AWARE_RULE_IDS` | `string[]` | Composition rule ids that require parser services (type-aware). |
| `globalsByContext` | object | Per-context globals map with the `node` and `shared` keys. |
| `ContextGlobals` | type | One context record: global name mapped to its config value. |
| `appBlock` | function | The flat-config scope factory (`appBlock(files, options)`). |
| `AppBlockOptions` | type | The declarative option surface of `appBlock`. |
| `AppBlockParser` | type | The parser slot: the `projectService` alias or a custom options record. |

## Factories

- `appBlock` — the single mechanism that applies rules per scope; see `configuration.md`
  for the option surface and `ARCHITECTURE.md` for the builder flow.

## Section record catalog

Sections are data records (one `Linter.RulesRecord` each) grouped by theme; they name rules
  and options and rely on the consuming block to register their vendor plugins.

| Export | Contract | Notes |
| --- | --- | --- |
| `a11yRules` | `eslint-plugin-jsx-a11y` | Recommended surface for JSX scopes with justified deviations (composite widgets covered by role semantics; `list` roles allowed). |
| `codeCompleteRules` | `eslint-plugin-code-complete` | Only `no-complex-conditionals` with `maxOperators: 2`; the rest is preset or heuristic. |
| `compatRules` | `eslint-plugin-compat` | Ships WITHOUT settings: the consumer injects the browser floor as `settings.browsers` at composition. |
| `COMPAT_BROWSERS` | data | A documented default browser floor (Baseline 2023) to pass verbatim as `settings.browsers`. |
| `contractRules` | upstream inheritance pin | Exact severity and options, frozen at adoption, for the rules that drifted outside vendor semver. |
| `cssModulesRules` | `eslint-plugin-css-modules` | Only `no-undef-class`; `no-unused-class` is dropped (shared class files defeat per-importer analysis). |
| `cssSourceRules` | `@eslint/css` | CSS source dialect pin: the whole-file line budget via the local `agentsctl/max-file-lines` rule. |
| `deMorganRules` | `eslint-plugin-de-morgan` | Recommended surface: distribute negations until conditions read affirmative. |
| `formatRules` | house theme | Format theme over the `@stylistic` base and import hygiene. |
| `importHygieneRules` | house theme | Import order, extension policy and unresolved-reference guards. |
| `jsxRules` | house theme | Non-stylistic JSX discipline beyond the `@stylistic` JSX layout. |
| `layoutRules` | house theme | Statement padding and blank-line layout themes. |
| `moduleGraphRules` | `eslint-plugin-import-x` | The cycle guard (`no-cycle`), used by a dedicated second-pass entry. |
| `functionalRules` | `eslint-plugin-functional` | Only `prefer-property-signatures`; type-aware, so the type-aware set filters it. |
| `legibilityRules` | house theme | Spacing/line-breaking readability over `@stylistic`. |
| `sortRules` | `eslint-plugin-perfectionist` | Declarative alphabetical ordering for keys, members and imports. |
| `markdownRules` | `@eslint/markdown` | Recommended content surface consumed under the `markdown/gfm` language with YAML frontmatter. |
| `markdownlintRules` | `eslint-plugin-markdownlint` | Recommended style surface for a separate parser entry; duplicates of the content contract stay off. |
| `mathRules` | `eslint-plugin-math` | Recommended surface over the `Math`/`Number` API contract. |
| `promiseRules` | `eslint-plugin-promise` | Recommended surface with the `warn` entries raised to `error`; runtime deviations documented in the module. |
| `regexpRules` | `eslint-plugin-regexp` | Recommended surface with core overrides; every `warn` is raised to `error`. |
| `stylisticCommentRules` | `@stylistic` | Comment shape (own-line blocks, no abstract continuation noise). |
| `stylisticLineBreakRules` | `@stylistic` | Line breaking: the `list-style` authority and its companion rules. |
| `stylisticPunctuationRules` | `@stylistic` | Quotes, semicolons, commas and member delimiters. |
| `stylisticSpacingRules` | `@stylistic` | Spacing and padding around keywords, operators and blocks. |
| `stylisticTypeRules` | `@stylistic` | Type-literal spacing and delimiter layout. |
| `stylisticJsxRules` | `@stylistic` | Canonical JSX layout (expression text, prop alignment, closing alignment, short booleans and fragments). |
| `testContractRules` | local | The four TDD gate rules (skips, colocation, coverage contract, speed budget). |
| `typeDisciplineRules` | house theme | Unsafe assertions and inline type bans; the type-aware members are filtered by set. |
| `typeSafetyRules` | house theme | Core type-safety entries over the base TypeScript surface. |
| `unsanitizedRules` | `eslint-plugin-no-unsanitized` | The recommended DOM-sink bans, composed into scopes that render JSX. |

Severity contract: no warning tier — a consumer gate runs with `--max-warnings=0`, so
  vendor `warn` entries are normalized to `error` inside the records that adopt them.
