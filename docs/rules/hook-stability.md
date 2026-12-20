# `agentsctl/hook-stability`

A custom hook (`use*`) returns stable values: callbacks created with `useCallback`,
  derived collections wrapped in `useMemo`, and conditions named in the body. A
  consumer that receives a fresh function or collection per render cannot rely on
  reference equality: memoized children re-render and effects re-fire.

## How it works

- Visits function nodes whose binding name matches `use[A-Z0-9_]` (own `id` or the
  enclosing `const useX = ...` declarator).
- Every `return` value (or the arrow expression body) is classified after unwrapping
  casts and parentheses, resolving local identifiers to their initializers.
- Function values and `bindArg`-family calls classify as `callback`; array and object
  literals, collection methods (`map`, `filter`, `sort`), `Object.keys`/`Array.from`
  builders, `new Map()`-style constructors and `?? []`-style reference fallbacks
  classify as `derived`; ternaries, logical shapes and comparisons classify as
  `condition`.
- When the returned identifier resolves to a local declaration, the report lands on
  that declarator (the fix location); inline values report in place, each node once.
- Named conditions are the contract: a condition read by name (`const active = a ===
  b`, returned as `active`) is exempt.
- Hook calls (`useMemo`, `useCallback`, custom hooks) and stable values report
  nothing. Report-only: the rule never edits code.

## Correct

```ts
function useDemo(items) {
  const rows = useMemo(() => items.map((item) => item.id), [items])
  return { rows }
}
```

```ts
function useDemo(onSelect) {
  const handleClick = useCallback(() => onSelect(), [onSelect])
  return { handleClick }
}
```

The first block memoizes the derived collection; the second wraps the callback — both
  returns carry stable references.

## Incorrect

```ts
function useDemo(items) {
  const rows = items.map((item) => ({ id: item.id }))
  return { rows }
}
```

```ts
function useDemo() {
  return { onClick: () => undefined }
}
```

The first block rebuilds the collection per render, so the `rows` declarator reports
  `derived`; the second returns a fresh callback, reported in place as `callback`.

## Options

This rule takes no options: the stability contract is fixed. No section of the
  package composes it yet; consumers opt in (this repository enables it on the
  frontend scope).

## When to use it

- Controller hooks (`use*.ts`): the hook return is the data contract the component
  consumes.
- Frontend scopes where consumers memoize on identity: stable references keep the
  re-render surface honest.

## When not to use it

- Test files, fixtures and Storybook: the composed test overlay (`testOverlayExtras`)
  switches the rule off.
- Plain helper functions: only `use*`-named functions are hooks; other builders may
  rebuild freely.

## References

- Related: `agentsctl/effect-cleanup` (the hooks family),
  `agentsctl/no-component-logic` (the controller hook the component consumes).
- Section: none in the package — enabled by the consumer frontend extras
  (`config/eslint/platform-preset.ts`).
- Mechanics: `src/utils/hooks/stability-*.ts` (with `names.ts`, `collections.ts` and
  `expressions.ts`).
