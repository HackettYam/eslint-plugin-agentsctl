# `agentsctl/no-magic-string`

Special strings are declared as shared named constants. A string literal (or an
  expression-free template literal) that reaches the `minLength` threshold is a magic value:
  the same text duplicated across files cannot be renamed or audited from one place. The
  rule reports the literal and asks for a named constant; it never edits code.

## How it works

- Visits `Literal` nodes carrying a string value and `TemplateLiteral` nodes without
  interpolations (an assembled template is a runtime value, not a fixed string).
- A value is magic when its trimmed length reaches `minLength` and no `allow` regex matches
  it. The report message previews the value, trimmed and truncated to 32 characters.
- Wrappers that keep the runtime value do not exempt it: `as`, `satisfies` and non-null
  assertions still expose the inner literal. Any other TypeScript node in the ancestor chain
  means type space, so the literal is exempt.

## Exemptions

- Import, export and `require()` sources, plus import attributes — the specifier is a
  module path, not a value.
- Object keys (`Property`, `PropertyDefinition`, `MethodDefinition`) and computed property
  reads (`obj['key']` reads a property, it does not assign a value).
- Arguments of calls listed in `ignoreCalls` — bare calls match by identifier name and
  method calls by property name — plus tag-template callees. The composed `magicRules`
  record declares `t`, `createFileRoute` and `createLazyFileRoute`; the latter two need a
  literal because the file router generates the tree from it.
- `JSXAttribute` values: UI copy belongs to the i18n resources, and `english-content`
  already guards where the copy may live.
- `typeof` comparisons: `typeof value === 'string'` reads a type, not data.
- Files whose path matches one of `ignoreFilePatterns`.

## Correct

```ts
export const SESSION_EXPIRED = 'Session expired'

export const message = SESSION_EXPIRED
```

```ts
const code = t('session.expired')

const route = createFileRoute('/dashboard')
```

The first block extracts the string into an exported constant; the second stays free
  because the calls are in the composed `ignoreCalls` archive.

## Incorrect

```ts
export const message = 'Session expired'
```

```ts
log('Session expired', { level: 'error' })
```

Both literals are values at or above the threshold, in value positions (an assignment and a
  call argument of a call not listed in `ignoreCalls`).

## Options

| Option | Type | Rule default | Description |
| --- | --- | --- | --- |
| `minLength` | integer ≥ 1 | `4` | Minimum trimmed length of a literal before it counts as magic. |
| `allow` | string[] | `[]` | Regular-expression sources; a matching value is never magic. |
| `ignoreCalls` | string[] | `[]` | Call names whose arguments are exempt — bare calls by identifier name, method calls by property name. |
| `ignoreFilePatterns` | string[] | `[]` | Glob patterns of files the rule skips entirely. |

Adopted through the package `magicRules` section the record is
  `minLength: 4`, `allow: MAGIC_STRING_ALLOW` (encodings, media types, loopback hosts and
  ports, `node:` specifiers, runtime error codes, log levels and `typeof` words),
  `ignoreCalls: ['t', 'createFileRoute', 'createLazyFileRoute']` and
  `ignoreFilePatterns: ['**/i18n/**', '**/routeTree.gen.ts']`. Consumer entries must
  declare the FULL option object: an `extras` record replaces the whole rule key.

## When to use it

- Product code of every layer: constants give a duplicate-free, greppable surface.
- New services from day one; retrofitting is mechanical (`const X = '...'`, then replace
  call sites).

## When not to use it

- Test files and fixtures: literals ARE the data under verification. The composed test
  overlay switches the rule off.
- i18n copy resources (`**/i18n/**` is in the composed `ignoreFilePatterns`): strings are
  the product there.

## References

- Related: `agentsctl/english-content` (where copy may live),
  `agentsctl/no-magic-numbers` via the vendor `@typescript-eslint` surface
  (`magicRules`), `agentsctl/no-loose-declarations` (where the named constants live).
- Section: `src/sections/complexity-sections.ts` (`magicRules` + the archives
  `MAGIC_STRING_ALLOW` / `MAGIC_STRING_IGNORE_CALLS`).
- Mechanics: `src/utils/strings/magic*.ts` (threshold, borders, ancestors).
