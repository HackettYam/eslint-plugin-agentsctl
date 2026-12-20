# `agentsctl/url-path-constants`

URL literals live in their contract file. A string (or a template chunk) shaped like a
  declared path prefix (`/api/...`) is contract material: the rest of the code consumes it
  through imports, because a loose path duplicates the source and breaks in silence when
  the route changes. The shape is declared by `pathPrefixes`; without entries the rule
  stays inert.

## How it works

- Files matching one of the `declarePatterns` globs (the contract hosts) are skipped
  entirely; every other file is walked.
- Visits `Literal` string nodes and `TemplateLiteral` nodes; a text starting with any
  declared prefix reports `path` on the node, previewing the value (trimmed, capped at 40
  characters).
- A template reports once — the first shaped quasi — on the whole template node, so an
  interpolated path is a single finding.
- Without `pathPrefixes` the rule reports nothing: the inert generic default.
- Reports only; the rule never edits code (no autofix).

## Exemptions

- Arguments of the router binding `createFileRoute('/x')`: the literal is the route id of
  the router, not a URL under contract.
- The contract hosts matched by `declarePatterns`: they ARE the declared source of the
  paths.
- Texts that do not start with a declared prefix — fs globs and copy with `/api/` in the
  middle stay out.

## Correct

```ts
export const runsPath = '/api/runs'
```

```ts
import { runsPath } from '../contracts/api-paths'

const url = `${runsPath}?limit=10`
```

The first block is a contract host (matched by `declarePatterns`), so the literal is the
  declared source; the second consumes it imported, and the template carries no shaped
  quasi itself.

## Incorrect

```ts
const url = '/api/runs'
```

```ts
const streamUrl = `/events/runs/${id}`
```

Both texts start with a declared prefix (`/api`, `/events`) outside a contract host; the
  object case (`{ url: '/api/runs' }`) reports the same way.

## Options

| Option | Rule default | Description |
| --- | --- | --- |
| `pathPrefixes` | `[]` | Prefixes defining which literal shapes are URL contract material; without entries the rule stays inert. |
| `declarePatterns` | `[]` | Globs of the files allowed to declare those literals (the contract hosts). |

The package `pathContractRules` section (`structure-sections.ts`) composes the rule bare at
  `'error'` — no options, so the generic default stays inert until a consumer declares the
  contract shape. The platform composition is the reference consumer: the prefixes `/api`
  and `/events` plus the `declarePatterns` archive of the contract hosts. Consumer entries
  must declare the FULL option object: an `extras` record replaces the whole rule key.

## When to use it

- Every app once the transport paths share stable prefixes: endpoints, streams and probes
  single-source through the contract.
- Frontend and backend alike: the rule is shape-based, not React-bound.

## When not to use it

- Test files and fixtures: the composed test overlay turns the rule off — cases pair the
  endpoint with the expected value.
- Apps whose paths lack a shared prefix: with no `pathPrefixes` the rule stays inert, so
  enabling it buys nothing.

## References

- Related: `agentsctl/route-path-constants` (the sibling navigation contract) and
  `agentsctl/no-magic-string` (named constants over magic literals).
- Section: `src/sections/structure-sections.ts` (`pathContractRules`).
- Mechanics: `src/utils/routes/url-path-constants-checks.ts` (shape, binding exemption and
  report).
