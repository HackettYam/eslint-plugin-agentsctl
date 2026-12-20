# `agentsctl/no-native-date`

Native date APIs are forbidden: `new Date`, the `Date` statics, the `Date` type positions and
  `Intl.DateTimeFormat` never appear in platform code. Every timestamp, parse/format and zone
  query goes through the platform date module (`apps/shared/date`), the Temporal API home of the
  platform — one place owns the wall clock, the serialization shape and the locale-aware
  rendering.

## How it works

- Visits `NewExpression` and `CallExpression` (the constructor and the legacy `Date(x)` call)
  and reports `dateUsage` when the callee is the `Date` identifier.
- Visits `MemberExpression` and reports `dateUsage` for member access on the `Date` identifier
  (the statics: `Date.now`, `Date.parse`, `Date.UTC`), and `intlUsage` for the
  `Intl.DateTimeFormat` chain (construction and statics included).
- Visits `TSTypeReference` and reports `dateUsage` when the referenced type name is `Date` —
  annotations, arrays (`Date[]`) and generic arguments (`Promise<Date>`) included, so the type
  positions route through the date-module types (`Temporal.Instant`) or plain strings.
- Takes no options and has no exemptions: tests, fixtures and every app scope report the same
  way. The date module itself never touches these APIs (the polyfill wraps them inside the
  package), so no allowlist exists by design.
- Never auto-fixes: picking the right date-module function is a design decision of the author.

## Correct

```ts
import { nowIso, nowEpochMs, formatInstantTime } from '.../shared/date'

const stamp = nowIso()
const deadline = nowEpochMs() + budgetMs
const label = formatInstantTime(instantFromIso(iso), { locale: 'es' })
```

```ts
const timestamp: string = entry.timestamp
```

## Incorrect

```ts
const stamp = new Date().toISOString()
```

```ts
const ms = Date.now()
```

```ts
const zones = Intl.DateTimeFormat.supportedLocalesOf(['es'])
```

```ts
function stamp(): Date {
  return read()
}
```

## When to use it

- Any platform with a shared date module: the ban keeps the module the single import surface
  for time, so formats, zones and stamps change in one place.
- Monorepos that want deterministic timestamps across Node and browser bundles.
