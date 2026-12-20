# `agentsctl/one-component-per-file`

One React component per `.tsx` file: the composition unit is the family package
  `X/{X.tsx, X.model.ts, X.module.css, index.ts}`, one component per package with
  imports through barrels. A second component (or a named JSX sub-render) breaks that
  scope, so it is extracted to its own family package — or into `.model.ts` when it
  renders no JSX.

## How it works

- `Program` walk over `.tsx` files; component declarations are collected in source
  order from top-level function declarations, variable declarator initializers and
  classes.
- A function counts when it renders JSX in its own scope (arrow expression body or a
  top-scope `return`) or calls hooks; `memo`/`forwardRef` wrappers count their inner
  function once; a class counts when its body contains JSX.
- Every component after the first in declaration order reports `extraComponent` on
  its declaration; the first stays as the component of the family.
- Report-only: the rule never edits code.

## Exemptions

- The first component of the file: it stays as the component of the family package.
- Hooks (`use*`) and helpers that render no JSX: they are not components.
- Whole files matched by `allowFilePatterns`: the legacy migration escape (see
  Options).

## Correct

```tsx
export function Card() {
  return <article />
}
```

```tsx
const Panel = () => <section />

export default Panel
```

Both files declare exactly one component (a function declaration and a
  default-exported arrow), so nothing extra is reported.

## Incorrect

```tsx
export function Card(props) {
  return <article>{props.children}</article>
}

function CardTitle(props) {
  return <h2>{props.title}</h2>
}
```

```tsx
export const Badge = () => <span />
export const BadgeDot = () => <em />
```

The first block declares a second component in the same file, so `CardTitle` reports
  `extraComponent`; the second block packs two arrow components, so `BadgeDot` reports
  too — declaration order decides which one stays as the component of the family.

## Options

| Option | Rule default | Description |
| --- | --- | --- |
| `allowFilePatterns` | `[]` | Glob patterns of `.tsx` files the rule skips entirely. |

No section of the package composes it yet; consumers opt in (this repository enables
  it on the frontend scope). The option is a legacy migration escape, not a rolling
  exemption: files pending extraction are listed, then the pattern is removed.
  Consumer entries must declare the FULL option object: an `extras` record replaces
  the whole rule key.

## When to use it

- Frontend component scopes: the family package is the unit of reuse and review.
- New files from day one; splitting later moves whole families, which is harder to
  review.

## When not to use it

- Test files, fixtures and Storybook previews: the composed test overlay
  (`testOverlayExtras`) switches the rule off.
- Legacy files pending migration: escape through `allowFilePatterns` in the consumer
  composition, then remove the pattern.

## References

- Related: `agentsctl/component-props-typed` (the props contract of the same family),
  `agentsctl/no-component-logic` (the module guard of the same `.tsx` files).
- Section: none in the package — enabled by the consumer frontend extras
  (`config/eslint/platform-preset.ts`).
- Mechanics: `src/utils/components/one-per-file*.ts` (with `containsJsx` from
  `src/utils/components/jsx.ts`).
