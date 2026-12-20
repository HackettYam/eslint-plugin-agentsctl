# `agentsctl/no-component-logic`

Components are pure views: one family controller hook plus JSX. State, effects, memos,
  refs, handlers, copy and navigation live in the controller hook of the family
  (`use*.ts`), and the component consumes their results through props and stable
  handler references. The rule closes the contract at file level too: a `.tsx` module
  declares components only.

## How it works

- `.tsx` files only; five guards, all report-only (the rule never edits code).
- Module guard (`Program`): the file declares components only — types, non-component
  functions, JSX-free classes and non-component declarators report `moduleType` /
  `moduleLogic`; imports and bare re-exports pass.
- Body guard: statements must be render-shaped — `const` declarations rooted in hook
  calls, atoms and projections, simple `if` guards, direct hook-call statements and
  render returns (`createPortal(<jsx/>, mount)` included); other statements report
  `logic`, unmemoized derivations report `derived`.
- Hook contract: a component calls at most ONE hook, and it must be an identifier
  imported from a relative module (the family controller); React and library hooks,
  member hooks and multiple hooks report `hook`.
- Prop callbacks: an arrow or function expression as an attribute value reports
  `callback` — the prop receives a stable handler reference.
- Prop conditionals: `?:`, `&&`, `||`, `??`, comparisons and `!` inside an attribute
  expression report `propLogic` — the prop receives a value already derived by the
  controller.

## Exemptions

- Route definition files under `src/routes/` whose basename is not PascalCase: the
  router composes them.
- `.ts` modules are never checked: a PascalCase helper holding hooks there is a key
  action or factory, not a component.
- Module boundary statements: imports, default and namespace exports and bare
  re-exports.
- The inline callback of a JSX prop is reported once by the callback guard and is not
  re-inspected as a component body.

## Correct

```tsx
import { useView } from './useView'

export function View() {
  const { title } = useView()
  return <div>{title}</div>
}
```

```tsx
export function View({ onChange }) {
  return <TextField onChange={onChange} />
}
```

The first block consumes its single relative controller hook; the second receives a
  handler reference and stays hook-free.

## Incorrect

```tsx
export function View() {
  return <TextField onChange={(event) => onChange(event)} />
}
```

```tsx
import { useState } from 'react'

export function View() {
  const [open] = useState(false)
  return <div>{open}</div>
}
```

The first block reports `callback` (an inline arrow in a prop); the second reports
  `hook` (a React hook in the component instead of the family controller).

## Options

This rule takes no options: the render-only profile is fixed. No section of the
  package composes it yet; consumers opt in (this repository enables it on the
  frontend scope).

## When to use it

- Frontend product components: logic concentrates in the controller hook and stays
  testable.
- With `agentsctl/no-native-ui-controls`: accessibility handlers live in the
  controller, so fixes never need suppression.

## When not to use it

- Test files, fixtures and Storybook: the composed test overlay (`testOverlayExtras`)
  switches the rule off.
- Route definition files and plain `.ts` modules: both are exempt by design (see
  Exemptions).

## References

- Related: `agentsctl/hook-stability` (the controller returns stable values),
  `agentsctl/no-inline-conditional-jsx` (render decisions live inside components),
  `agentsctl/one-component-per-file` (one component per family package).
- Section: none in the package — enabled by the consumer frontend extras
  (`config/eslint/platform-preset.ts`).
- Mechanics: `src/utils/components/guard*.ts` (with `module*.ts`, `detect.ts` and
  `hooks.ts`).
