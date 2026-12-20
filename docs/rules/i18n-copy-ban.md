# `agentsctl/i18n-copy-ban`

User-facing copy never lives inline in the JSX surface: it comes from the project i18n
  resources through the translation helper (`t`). This rule is the Oxlint BRIDGE for the
  selector pair the consumer composition hosts under ESLint's `no-restricted-syntax` — Oxlint
  ships no native `no-restricted-syntax` and does not interpret esquery, so the bridge walks
  the same JSX nodes with the same semantics and the same message. The canonical gate still
  executes the original selector.

## How it works

- Visits `JSXAttribute`: the report fires when the attribute name matches the copiable prop
  list (`title`, `description`, `label`, `aria-label`, `alt`, `placeholder`, `detail`,
  `caption`, `tagline`, `current` — case-insensitive) AND the value node is a `Literal`
  (copy written in place).
- Visits `JSXText`: any text carrying non-whitespace characters (`/\S/`) reports.
- Reports with the single message `copyBan`, which starts with the `I18N-BAN` marker so both
  engines emit the same finding text.
- NEVER FIXES: the copy must be authored in the i18n resources and referenced through `t`.

## Exemptions

- Expression containers: `title={t('ready')}` and every other `{...}` value pass — only the
  literal attribute shape (`title="Ready"`) is inline copy.
- Non-copiable attributes (`dialogId="demo-dialog"`) and identifiers that are not plain
  `JSXIdentifier` names (`aria-labelledby={x}` spreads aside).
- Blank text nodes: `{' '}` and whitespace-only JSX text stay out.

## Correct

```tsx
export const view = <p>{heading}</p>
```

```tsx
export const view = <Dialog title={t('ready')} />
```

The first paragraph renders a bound value; the second pulls the copy through the
  translation helper — both keep the text out of the component.

## Incorrect

```tsx
export const view = <p>Hello</p>
```

```tsx
export const view = <Input placeholder="Type here" />
```

The first block hardcodes the paragraph text; the second writes the `placeholder` copy
  inline. Both literals must move into the i18n resources and reach the element through `t`.

## Options

This rule takes no options: the copiable prop list and the message are fixed — they mirror
  the canonical `no-restricted-syntax` selectors embedded in the host composition. No section
  of the package composes it yet; consumers opt in. The host composition hosts the canonical
  selector pair (`config/eslint/i18n.ts`) and loads this rule as the Oxlint bridge through
  `config/lint/bridge-constants.ts`.

## When to use it

- Dual-engine repos that lint the same frontend with Oxlint and ESLint: the bridge keeps the
  JSX copy ban active on both engines without forking the message.
- Any composition that already bans literal copy on the ESLint side via `no-restricted-syntax`
  and wants one source for the finding text.

## When not to use it

- ESLint-only setups: run the canonical selector instead and skip the bridge — activating
  both would duplicate every finding.
- Test and Storybook scopes: fixtures render placeholder and demo copy by design; the host
  composition exempts them (`i18nTestExemptionBlock`).

## References

- Related: `agentsctl/english-content` (where Spanish string copy may live),
  `agentsctl/no-magic-string` (its `JSXAttribute` exemption hands copy ownership to this
  ban).
- Section: no package section composes it; the host composition lives in
  `config/eslint/i18n.ts` and the bridge mapping in `config/lint/bridge-constants.ts`.
- Mechanics: `src/utils/jsx/copy-ban.ts` plus `src/utils/jsx/copy-ban-constants.ts`
  (`COPY_PROPERTY_NAMES`).
