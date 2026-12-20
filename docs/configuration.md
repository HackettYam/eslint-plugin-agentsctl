# Configuration

The option surface of `appBlock`, the section records that compose a preset, and the
  per-context globals.

## `appBlock(files, options)`

One flat-config entry per call. The option shape decides the block kind:

- `language` plus `languageOptions` — the dialect block (markdown and CSS dialects). It is
  mutually exclusive with `parser`; the factory guards the combination.
- no `parser` — the pure overlay: rules, plugins and settings only. The block inherits the
  parser and settings of the parent config entry it refines.
- `parser: 'projectService'` or a custom `parserOptions` record — the code block: globals,
  `tsconfigRootDir` fixed at the workspace root, the TypeScript `import-x` resolver and the
  composition settings.

The full surface is the `AppBlockOptions` type:

```ts
type AppBlockOptions = {
  extras?: Linter.RulesRecord
  globals?: ContextGlobals
  language?: string
  languageOptions?: Linter.LanguageOptions
  parser?: 'projectService' | Record<string, unknown>
  plugins?: Record<string, Plugin>
  preset?: Linter.RulesRecord
  project?: string
  settings?: Record<string, unknown>
}
```

- `preset` — the composed rule set shared by the consumer. Section records spread naturally:
  `...deMorganRules, ...typeSafetyRules, ...`.
- `extras` — the per-scope deviations, merged AFTER the preset; an entry wins and may also
  switch a rule off.
- `project` — the TypeScript project used by the `import-x` resolver. It defaults to the
  `tsconfig.json` at the workspace root (absolute path resolved through `REPO_ROOT`).
- `settings` — plugin settings merged into the block (the `compat` browser floor, the
  `css-modules` `basePath`, resolver settings).
- `globals` — defaults to the shared browser-plus-node set (`globalsByContext.shared`).

## Sections

Section records are vendor-plugin contracts typed as plain rule records. They carry no
  plugin objects — the block builders register the plugins; the records only name rules and
  their options. Compose a preset by intent, breadth-first:

```ts
const preset: Linter.RulesRecord = {
  ...compatRules,
  ...cssModulesRules,
  ...deMorganRules,
  ...typeSafetyRules,
  ...unsanitizedRules,
}
```

The catalog of records ships in `api.md`. Each section module documents its deviations from
  the vendor's `recommended` surface in its header comment (dropped rules, pinned thresholds,
  severity normalization), so a consumer inherits the reasoning, not just the values.

## Consumer values

Section records ship GENERIC defaults: rules that reference project structure stay inert or
  generic until the consumer declares its own values — `url-path-constants` without
  `pathPrefixes` watches nothing, `no-raw-predicates` without `predicateBarrel` reports
  without the import autofix, `file-header` derives roles from the common `src/*` archive.
  The consumer declares the project-owned values in ONE record and composes it over the
  preset with a per-key merge (the override wins its own option keys; the generic keys the
  section carries survive):

```ts
const values: Linter.RulesRecord = {
  'agentsctl/no-raw-predicates': ['error', { predicateBarrel: { entry: 'src/utils/index.js' } }],
  'agentsctl/url-path-constants': ['error', { declarePatterns: ['**/paths.ts'], pathPrefixes: ['/api'] }],
}

const preset: Linter.RulesRecord = composedPresetOf(housePreset, values)
```

Rules that only ONE scope enforces (a route contract, a design-system message) do NOT belong
  in the values record — the values record replaces the preset entry on EVERY scope. Declare
  those in the scope `extras` instead. A rule the consumer does not configure keeps the
  generic default of its section.

## Globals

`globalsByContext` provides the two runtime contexts the factory accepts:

- `globalsByContext.node` — node-only code (CLI tools, backend processes, test runners).
- `globalsByContext.shared` — code seen by the browser AND by node-side bundlers (a
  frontend bundle served from a node dev server).

Pass either through the `globals` option; the default is `shared`.

## Type-aware id set

`TYPE_AWARE_RULE_IDS` lists the composition's rule ids that require parser services
  (type-aware rules of the TypeScript family and of the signature-shaped plugin). A
  secondary engine that cannot run type-aware rules imports the set and excludes exactly
  those ids; everything AST-based stays bridgable. The section records are engine-agnostic
  data on their own — the set only describes capability limits.
