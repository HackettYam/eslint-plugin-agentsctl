# `agentsctl/no-map-render`

List composition is delegated: a `.map` callback that returns JSX renders inline
  inside the component tree, so the list leaks into the view. The declared list
  component — named by the `listComponent` option — receives `items` plus the row
  component or its props, while data `.map` calls stay out of the contract.

## How it works

- `.tsx` files only; visits `CallExpression`.
- Fires on `map` member calls — identifier or computed literal property, optional
  chains (`items?.map`) included — whose first argument is an arrow or function
  expression whose body contains JSX.
- Data-only callbacks (no JSX) and `.ts` files stay out.
- Report-only: `declaredComponent` quotes the configured list component; without the
  option the generic `mapRender` message fires.

## Correct

```tsx
const view = <FlatList items={items} itemComponent={Row} />
```

```tsx
const options = items.map((item) => ({ label: item.name }))
```

The first block composes the list through the declared list component; the second is
  a data `.map` whose callback builds values, not JSX.

## Incorrect

```tsx
const rows = items.map((item) => <Row item={item} />)
```

```tsx
const view = <div>{items?.map((item) => <Row item={item} />)}</div>
```

Both callbacks render JSX inline (the second through an optional chain), so the tree
  holds a hidden list; compose the rows through the list component instead.

## Options

| Option | Rule default | Description |
| --- | --- | --- |
| `listComponent` | unset | Name of the declared list component quoted in the message; without it the generic `mapRender` message fires. |

The package `jsxRules` section (`src/sections/format-sections.ts`) composes the rule
  at plain `'error'`, so the generic message fires; the frontend composition of this
  repository declares `listComponent: 'FlatList'`. Consumer entries must declare the
  FULL option object: an `extras` record replaces the whole rule key.

## When to use it

- Product `.tsx` views that render collections: the tree stays declarative and the
  list is reusable.
- With `listComponent` when the consumer owns a shared list phrasing to quote.

## When not to use it

- Test files, fixtures and Storybook: the composed test overlay (`testOverlayExtras`)
  switches the rule off.
- Data transforms and `.ts` modules: callbacks without JSX stay out.

## References

- Related: `agentsctl/no-inline-conditional-jsx` (conditionals inside row callbacks),
  `agentsctl/no-component-logic` (rows receive handler references).
- Section: `src/sections/format-sections.ts` (`jsxRules`).
- Mechanics: `src/utils/jsx/map-render.ts` (with `containsJsx` from
  `src/utils/components/jsx.ts`).
