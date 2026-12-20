# `agentsctl/component-props-typed`

Component `X` consumes its props as `<X>Props`, a type reference imported from the
  `types.ts` of its family. The rule catches the three shapes that break the contract:
  props without annotation, an inline (literal) type and a foreign type name. The name
  is the contract: the family layout `X/{X.tsx, X.model.ts, types.ts, index.ts}` keeps
  the shape in one auditable place.

## How it works

- Runs on `Program` over `.tsx` files only; every top-level binding is classified as
  component, hook or helper (exports are unwrapped first).
- For each component binding the FIRST parameter is the props parameter: no annotation
  reports `untyped`; a non-reference annotation (type literal, union) reports
  `inline`; a type reference whose name differs reports `mismatch`.
- The expected name is exactly `<ComponentName>Props`; qualified names never match.
- Components without parameters stay outside the contract (there is no binding to
  name); `use*` hooks and JSX-free helpers are not components; classes are not
  bindings here.
- Report-only: the rule never edits code.

## Correct

```tsx
import type { CardProps } from './types'

export function Card(props: CardProps) {
  return <div>{props.title}</div>
}
```

```tsx
export function Spinner() {
  return <span />
}
```

The first block annotates the props parameter with the family `<X>Props` type; the
  second declares a component without props, which has no binding to name.

## Incorrect

```tsx
export function Card(props) {
  return <div>{props.title}</div>
}
```

```tsx
export function Card(props: { title: string }) {
  return <div>{props.title}</div>
}
```

The first block reports `untyped` (no annotation); the second reports `inline` (the
  shape is written in place instead of the named family contract).

## Options

This rule takes no options: the `<X>Props` name contract is fixed. No section of the
  package composes it yet; consumers opt in (this repository enables it on the
  frontend scope).

## When to use it

- Frontend component scopes where the family layout holds: one component per package,
  props typed in the family `types.ts`.
- New components from day one; retrofitting is mechanical (move the shape into the
  family `types.ts`, import it).

## When not to use it

- Files outside a component family (hooks, plain `.ts` modules): the rule is inert
  there.
- Test files and fixtures: the composed test overlay (`testOverlayExtras`) switches
  the rule off.

## References

- Related: `agentsctl/one-component-per-file` (the family package),
  `agentsctl/no-inline-types` (inline types stay named),
  `agentsctl/no-component-logic` (the render-only profile of the same component).
- Section: none in the package — enabled by the consumer frontend extras
  (`config/eslint/platform-preset.ts`).
- Mechanics: `src/utils/components/props.ts` (with `props-annotation.ts` and
  `props-binding.ts`).
