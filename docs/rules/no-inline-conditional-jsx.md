# `agentsctl/no-inline-conditional-jsx`

Every `.tsx` file composes its render unconditionally: an inline ternary or `&&` with
  JSX (`{open ? <Menu /> : null}`) leaks the render decision — and the raw data behind
  it — into the parent tree. The condition lives in a conditioned component of the
  family, which guards or decides inside its own body, while the parent composes it
  and passes the value through props.

## How it works

- `.tsx` files only; visits `ConditionalExpression` (message `ternary`) and
  `LogicalExpression` (message `logical`).
- A conditional reports when any branch contains JSX (`consequent`, `alternate` or
  `right`).
- The component's own render decision is exempt: a ternary returned directly (the
  parent is a `ReturnStatement`) with no JSX ancestor.
- Inline composition in children, attributes, fragments, arrays, list callbacks and
  local component variables all report.
- Conditionals that render no JSX (copy, plain values) and early guards
  (`if (!open) return null`) stay out. Report-only: the rule never edits code.

## Correct

```tsx
export function Menu({ open }) {
  if (!open) return null
  return <nav />
}
```

```tsx
export function Menu({ open }) {
  return open ? <nav /> : null
}
```

The first block guards internally; the second is the component's own ternary return —
  the render decision stays inside the conditioned component.

## Incorrect

```tsx
export function View({ open }) {
  return <div>{open ? <Menu /> : null}</div>
}
```

```tsx
export function View({ open }) {
  return <div>{open && <Menu />}</div>
}
```

Both blocks decide the child's render inside the parent: the first reports `ternary`,
  the second `logical` — extract a conditioned component and compose it
  unconditionally.

## Options

This rule takes no options: the unconditional composition is fixed. No section of the
  package composes it yet; consumers opt in (this repository enables it on the
  frontend scope).

## When to use it

- Every `.tsx` scope (the rule is not limited to the product layer): parents compose,
  children decide.
- With `agentsctl/no-component-logic`, which bans the same inline decisions inside
  prop values.

## When not to use it

- Test files, fixtures and Storybook: the composed test overlay (`testOverlayExtras`)
  switches the rule off.
- Plain `.ts` modules: no JSX there, nothing to decide inline.

## References

- Related: `agentsctl/no-component-logic` (prop values stay pre-derived),
  `agentsctl/no-map-render` (list callbacks stay out of the tree).
- Section: none in the package — enabled by the consumer frontend extras
  (`config/eslint/platform-preset.ts`).
- Mechanics: `src/utils/jsx/conditional.ts` (branch detection and the own-decision
  check).
