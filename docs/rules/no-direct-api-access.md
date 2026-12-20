# `agentsctl/no-direct-api-access`

Feature views never touch transport. Inside a feature slice (`src/features/<slice>/`), view
  and dialog components consume the feature's own hooks and context (the `<slice>Api`
  collection, actions and context), while the transport itself — `shared/api`,
  `@tanstack/react-query` and native `fetch` — stays in the feature api layer and in the
  `use*` hooks. The message names the slice, so the fix points at the right consumer
  surface.

## How it works

- Scopes itself to files whose path contains `/src/features/<slice>/`; outside a feature
  directory the rule does nothing.
- Visits `CallExpression` and reports the bare `fetch` identifier (member calls such as
  `window.fetch` are outside the ban).
- Visits `ImportDeclaration` and reports sources containing `shared/api` or
  `@tanstack/react-query`.
- Hook and context files (`**/*-context.tsx`, `**/hooks/**`, `**/use[A-Z]*.ts`,
  `**/use-*.ts`) keep only the `fetch` ban; every other feature file gets both listeners.
- Reports on the offending node with the `useFeatureLayers` message; the rule never edits
  code (no autofix).

## Exemptions

- The feature api layer (`**/api/**`, `**/api.*`): it defines the transport, so both bans
  lift for it.
- Test files (`**/__tests__/**`, `**/*.test.*`): fixtures verify the transport, not the
  layering.
- Hook and context files: exempt from the import bans (they are the endorsed consumers of
  the api layer), while the native `fetch` prohibition still applies — hooks call
  endpoints, they never fetch.
- Feature files matching one of the `allowFilePatterns` globs, the consumer's legacy
  allowlist.

## Correct

```ts
import { useQuery } from '@tanstack/react-query'

export const useRunsApi = () => useQuery({ queryKey: ['runs'], queryFn: loadRuns })
```

```tsx
const { rows } = useRunsApi()

return <RunsTable rows={rows} />
```

The first block is a hook file, where importing the transport is the endorsed shape; the
  second is a view consuming the hook instead of fetching.

## Incorrect

```ts
import { runsCollection } from '../../shared/api'
```

```tsx
const res = await fetch('/api/runs')
```

The import reaches `shared/api` from a view file, and the call invokes native `fetch` —
  banned in every non-exempt feature file, hooks included.

## Options

| Option | Rule default | Description |
| --- | --- | --- |
| `allowFilePatterns` | `[]` | Globs of feature files the rule skips entirely — the legacy allowlist pending migration. |

No section of the package composes it yet; consumers opt in. The platform composition is the
  reference consumer: the frontend scope composes the rule with an empty `allowFilePatterns`
  archive, because every feature was migrated and new drafts must not register patterns
  there. Consumer entries must declare the FULL option object: an `extras` record replaces
  the whole rule key.

## When to use it

- Every feature-sliced frontend: the rule keeps the data-and-requests STATE convention at
  the layer level instead of in review comments.
- New features from day one; retrofitting means moving the request into the feature api
  layer and consuming the hook.

## When not to use it

- Codebases without a feature-slice layout: no path matches `/src/features/`, so the rule
  stays inert — adopt the layout first.
- Frontends that allow direct `fetch` in views by design: the contract contradicts the
  rule.

## References

- Related: `agentsctl/no-component-logic` (views stay render-only) and
  `agentsctl/no-native-ui-controls` (composition goes through the declared layers).
- Mechanics: `src/utils/layers/api.ts` (fetch and import-source detection) with the layer
  archive in `src/utils/layers/api-constants.ts`.
