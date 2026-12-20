# `agentsctl/exports-footer`

The module API reads in one block: exports that DEFINE the API (`export const`, `export
  function`, `export class`, `export type`, `export default`) live at the file footer, after
  logic and declarations. Module edges (imports and re-exports) keep their header position —
  they are the import face of the file — and every pair of consecutive exports, definitions
  and re-exports alike, is separated by one blank line. The gap is fixable; reordering stays
  manual because moving statements can change execution order.

## How it works

- One `Program` walk classifies each statement as a definition export, a re-export edge, an
  import edge or plain logic.
- `position` (not fixable): a statement that is neither an export nor a module edge reported
  after the first definition export — logic must come before the exports block.
- `blankLine` (fixable, whitespace): the gap between consecutive exports is measured at the
  export's leading comment; one blank line is inserted before the comment (it belongs to its
  export).
- The imports-to-first-export gap is owned by `@stylistic/padding-line-between-statements`
  and not duplicated here.
- Fixes only spacing: the `position` finding is for the author.

## Exemptions

- Imports and re-export edges (`export { x } from`, `export * from`, `export type { x }
  from`) skip the position check: they are the module's import face and stay glued to the
  import block.

## Correct

```ts
import { a } from './a'

export { a }
```

```ts
const build = (): string => 'ok'

export const buildAll = (): string[] => [build()]
```

The re-export edge keeps its header spot, and the definitions sit at the footer with air
  between them.

## Incorrect

```ts
export const a = 1
const b = 2
```

```ts
export const a = 1
export const b = 2
```

The first file hides a declaration after the API started (the footer contract); the second
  packs two definition exports — the fix inserts the blank line between them.

## Options

This rule takes no options: the footer position and the one-blank-line gap are the fixed
  contract.

## When to use it

- Every module with an export surface: feature modules and barrels read their API in one
  closing block.
- Files where the re-export edges must stay visually attached to the import block.

## When not to use it

- Generated files whose statement order a tool emits and must not reflow.
- Entry scripts where side-effectful statements need a specific execution order the author
  keeps by hand (the rule reports, but never reorders).

## References

- Related: `agentsctl/blank-line-before-return` (the same gap family for closing returns),
  `@stylistic/padding-line-between-statements` (imports to first statement), `import-x/first`
  (import placement).
- Section: `src/sections/structure-sections.ts` (`exportRules`).
- Mechanics: `src/utils/comments/exports-footer-checks.ts` (+ `exports-footer-classify.ts`,
  `blank-export.ts`).
- No vendor twin: the rule is local to this plugin.
