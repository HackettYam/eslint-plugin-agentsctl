# `agentsctl/no-unsafe-assertion`

Type-silencing assertions are forbidden: `as unknown`, `as any` and the angle-bracket
  `<T>expr` form replace the compiler contract with a lie. The house declares named types and
  uses `satisfies`, which verifies a value without replacing its type. `as const` stays exempt
  because it freezes literal types instead of widening them.

## How it works

- Visits `TSAsExpression` and `TSTypeAssertion` (the angle-bracket form), reporting the
  message `assertion`.
- With `unsafeOnly: true` (the default), an `as` assertion reports only when its target type
  subtree contains `any` or `unknown` — searched deeply, so `any[]`,
  `Record<string, any>` and union members count. A cast to a named shape
  (`value as FooShape`) is not silencing and stays free.
- The angle-bracket form always reports: it predates modern narrowing and has no
  const-safe case.
- With `unsafeOnly: false`, EVERY `as` assertion except `as const` reports — the total ban
  for a max-strict migration.
- NEVER FIXES: the report only; the author declares the named type or reaches for
  `satisfies`.

## Exemptions

- `as const`: the assertion narrows to the literal shape, it never replaces the expression.
- Named-shape casts under the default mode: the target subtree holds no `any`/`unknown`
  keyword, so the conversion keeps a contract (the lint-clean idiom is a one-line named
  bridge, `const asFoo = (value: unknown): FooShape => value as FooShape`).

## Correct

```ts
const config = source satisfies Config
```

```ts
export const retries = { value: 1 } as const
```

The first block verifies the value against the named type without replacing it; the second
  freezes the literal shape, the sanctioned assertion.

## Incorrect

```ts
const config = source as unknown
```

```ts
const values = payload as any[]
```

The first assertion replaces the value type with `unknown`, erasing the contract; the second
  hides `any` inside the array type — both are silenced checks, not verified ones.

## Options

| Option | Rule default | Description |
| --- | --- | --- |
| `unsafeOnly` | `true` | When true, only target types containing `any`/`unknown` report; when false, every `as` assertion except `as const` is banned. |

The composed record in `src/sections/type-discipline-sections.ts` is
  `['error', { unsafeOnly: true }]`. The package dogfood extras switch it off for the
  config/tooling scope (`configExtras`) and the test overlay (`testOverlayExtras`). Consumer
  entries must declare the FULL option object: an `extras` record replaces the whole rule
  key.

## When to use it

- Product code under the named-type discipline: casts to `any`/`unknown` erase contracts
  that the type system would otherwise verify.
- Ahead of a max-strict pass: set `unsafeOnly: false` and migrate the remaining `as` casts to
  `satisfies` or named bridges.

## When not to use it

- Tooling and config code that performs AST surgery: comparing `node.type ===
  'BinaryExpression'` is the domain there, and silencing casts over third-party typing gaps
  are encapsulated, not banned (the package switches it off in `configExtras`).
- Test fixtures: doubles and mocks legitimately use `as unknown as` shapes (the composed test
  overlay switches it off).

## References

- Related: `agentsctl/no-inline-types` (types live in signatures, not inline positions),
  the vendored `@typescript-eslint/no-non-null-assertion` in the same section (a different
  assertion ban).
- Section: `src/sections/type-discipline-sections.ts` (composed
  `{ unsafeOnly: true }`).
- Mechanics: `src/utils/declarations/unsafe-assertion.ts` (`typeContainsSilent`,
  `isConstAssertion`) and `src/utils/declarations/unsafe-assertion-constants.ts`
  (`SILENT_KEYWORDS`).
