# `agentsctl/no-inline-rules`

The ESLint composition declares rules ONLY through block factories
  (`appBlock(files, { preset, extras })`): every scope keeps its preset and every
  deviation is justified in an extras record. A `rules` block written inline into a
  `.config(...)` call bypasses that surface — it hides the rule surface from the factory
  contract. The rule reports the inline block; it never edits code.

## How it works

- Visits `CallExpression` whose callee is a member call named `config` — the composition
  router shape (for example `tseslint.config(...)`).
- Inspects every argument object for a non-computed `rules` key; the literal key is the
  forbidden inline block.
- Only the top-level properties of each argument are read: nested objects are not scanned.
- Reports the offending argument object with the `inlineRules` message; the rule never
  auto-fixes.

## Correct

```ts
appBlock(['src/**/*.ts'], {
  extras: platformExtras,
  preset: platformPreset,
})
```

```ts
tseslint.config({
  files: ['src/**/*.ts'],
})
```

The first block composes rules through the factory; the second router call declares no
  rules key, so nothing is hidden from the composition contract.

## Incorrect

```ts
tseslint.config({
  files: ['src/**/*.ts'],
  rules: { curly: 'error' },
})
```

```ts
tseslint.config({
  languageOptions: { parserOptions: { project: true } },
  rules: { 'no-console': 'error' },
})
```

Both arguments carry a literal `rules` key: the deviation must move into a justified
  extras record of the block factory instead.

## Options

This rule takes no options: the forbidden shape is fixed — an argument object of a
  `.config(...)` call carrying a literal `rules` key. No section of the package composes it
  yet; consumers opt in — the package itself dogfoods it over its composition and config
  family through `configExtras` in `src/presets.ts`.

## When to use it

- Composition files that standardize rule declaration behind block factories.
- Reviews where every per-scope exception must be visible and justified in one place.

## When not to use it

- Compositions that declare raw rule objects per block on purpose: the factory contract is
  not adopted there.
- The matcher is name-based and the rule has no file gate of its own: compose it over the
  composition files only, or any `.config(...)` call with a `rules` key reports.

## References

- Related: `agentsctl/no-eslint-disable` (silencing is a composition decision too),
  `agentsctl/rules-dir-purity` (the other dogfood guard of the package).
- Composition: no section record composes it; the package self-lint applies
  `configExtras` from `src/presets.ts` over its composition and config family.
- Mechanics: `src/utils/declarations/inline-rules.ts` (with `inline-rules-types.ts`).
