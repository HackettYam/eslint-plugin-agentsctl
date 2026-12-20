# `agentsctl/no-native-ui-controls`

Product layers style UI through the shared design system, not through native controls styled
  inline: a `<button>` in a feature view bypasses the design-system variants, a11y contract
  and tokens that the shared components carry. The rule points the author at the
  design-system home named in the message instead of the raw tag.

## How it works

- Visits `JSXOpeningElement` and matches the tag name against the native control set:
  `button`, `details`, `input`, `select`, `summary` and `textarea`.
- Only product layers participate: the filename must sit under `src/features/`,
  `src/routes/` or `src/widgets/`. Every other file returns an empty listener set.
- The tag name must be a plain `JSXIdentifier` — member-expression tags such as
  `<DS.Button>` never match.
- Reports once per opening element, message `useDesignSystem`, naming the tag and the
  design-system home.
- NEVER FIXES: the replacement control is a design decision, not a mechanical one.

## Exemptions

- Non-product files: `src/shared/ui` (the design system itself owns the native controls),
  `src/app`, tests and every path outside the three product layers.
- `__tests__/` directories inside the product layers are excluded by the layer pattern.

## Correct

```tsx
export const view = <Button onClick={handle} />
```

```tsx
export const view = <div className={styles.row} />
```

The first block consumes a design-system control; the second stays free because a layout
  host is not part of the native control set.

## Incorrect

```tsx
export const view = <button onClick={handle} />
```

```tsx
export const view = <input value={value} onChange={handle} />
```

Both tags are native controls rendered inside a product layer; the message points at the
  shared UI layer (composed label `shared/ui`).

## Options

| Option | Rule default | Description |
| --- | --- | --- |
| `uiLabel` | `'the shared UI layer'` | Name of the design-system home interpolated into the `useDesignSystem` message. |

No section of the package composes it yet; consumers opt in — the host composition sets it
  over the frontend scope as `['error', { uiLabel: 'shared/ui' }]` in
  `config/eslint/platform-preset.ts` (`appExtras.frontend`). Consumer entries must declare
  the FULL option object: an `extras` record replaces the whole rule key.

## When to use it

- Frontend repos with a design-system layer (`shared/ui`): product views must consume it.
- Onboarding guard: it keeps native controls from creeping back into feature code.

## When not to use it

- Repos without a design-system layer: the message would point nowhere. Keep it off until
  the shared components exist, or set `uiLabel` to a real home.

## References

- Related: `agentsctl/no-component-logic` (event handlers live in the controller hook),
  `agentsctl/one-component-per-file` (the design-system family layout).
- Section: no package section composes it; the host composition lives in
  `config/eslint/platform-preset.ts` (`appExtras.frontend`).
- Mechanics: `src/utils/jsx/native-controls.ts` plus
  `src/utils/jsx/native-controls-constants.ts` (control set) and
  `src/utils/layers/product-constants.ts` (layer gate).
