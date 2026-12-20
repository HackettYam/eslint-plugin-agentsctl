# `agentsctl/route-path-constants`

Navigation paths come from the route paths contract the consumer declares. A `to`/`from`
  value written as a string literal (`'/runs'`) is drift: adding a view means adding the
  contract entry, while a loose literal breaks in silence when the path changes. Route file
  ids (`createFileRoute('/x')`) are not policed — the router binding demands a string
  literal, and the generated tree validates it.

## How it works

- Visits `Property` nodes: an identifier key `to` or `from` whose value is a string
  `Literal` starting with `/` reports `literal` on the value.
- Visits `JSXAttribute` nodes named `to` carrying the same literal path shape.
- The message interpolates the `contractLabel` option, so the report names the contract
  module the value must come from.
- Only absolute-path literals are watched: identifiers, relative segments (`'runs'`) and
  non-navigation keys stay out, and the JSX walk covers `to` only.
- Reports only; the rule never edits code (no autofix).

## Correct

```ts
import { APP_ROUTES } from '../app/constants'

const nav = { to: APP_ROUTES.runs }
```

```tsx
<Link to={APP_ROUTES.runs} />
```

Both values read the contract module — the endorsed shape for object config and JSX props
  alike.

## Incorrect

```ts
const nav = { to: '/runs' }
```

```tsx
<Link to="/runs" />
```

Both literals are absolute-path values under a navigation key; `from: '/terminals'` reports
  the same way, naming the contract module in the message.

## Options

| Option | Rule default | Description |
| --- | --- | --- |
| `contractLabel` | `'the route paths contract'` | Label the message shows for the contract module the paths must come from. |

No section of the package composes it yet; consumers opt in. The platform composition is the
  reference consumer: the frontend scope declares the `contractLabel` pointing at the
  `APP_ROUTES` contract (app/constants). Consumer entries must declare the FULL option
  object: an `extras` record replaces the whole rule key.

## When to use it

- Apps with a single route constants module: every navigation reads the named contract, so
  a path change is a one-file edit.
- Any codebase where route paths drift between the router tree and the navigation calls.

## When not to use it

- Test files and fixtures: the composed test overlay of the package turns the rule off.
- Apps without a route contract module: the label would name a file that does not exist —
  create the contract first.

## References

- Related: `agentsctl/url-path-constants` (the sibling URL contract) and
  `agentsctl/no-magic-string` (named constants over magic literals).
- Mechanics: `src/utils/routes/route-path-constants-checks.ts` (the walk) with the option
  and message shapes in `route-path-constants-shapes.ts`.
- Composition: no section of the package composes it yet — the consumer composition
  declares it (the frontend scope of `config/eslint/platform-preset.ts`).
