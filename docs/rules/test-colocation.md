# `agentsctl/test-colocation`

Every test lives next to its subject: `<dir>/__tests__/<subject>.test.ts`, or in a
  standalone directory authorized by option (a disk-heavy integration suite, for example).
  The canonical suffix is `.test.`: a `*.spec.*` file falls outside the vitest include, so
  a test written with it is invisible to the coverage gate. The rule reports the file once;
  it never edits code.

## How it works

- Runs on `Program` of every file, but only test candidates report: a basename ending in
  `.test.` or `.spec.` (the same family classification the other test rules use).
- A `.spec.` basename reports `suffix` everywhere — inside `__tests__/` too: the suffix is
  the visibility contract, not a placement detail.
- A `.test.` basename reports `colocate` when the path holds no `__tests__/` segment and no
  `standalone` glob matches the file.
- The `standalone` patterns run through the shared glob-to-regexp helper, so `**` and
  bracket class segments behave like the consumer's include globs.
- Reports the `Program` node with the `colocate` or `suffix` message; the rule never
  auto-fixes.

## Correct

```ts
// src/shared/parse/__tests__/parse.test.ts

it('parses a number', () => {})
```

```ts
// tests/integration/flows.test.ts — authorized by
//   standalone: ['**/tests/integration/**']

it('runs the flow', () => {})
```

The first file is colocated next to its subject; the second lives in a directory the
  consumer authorized through the `standalone` option.

## Incorrect

```ts
// src/shared/parse/parse.test.ts

it('parses a number', () => {})
```

```ts
// src/shared/parse/__tests__/parse.spec.ts

it('parses a number', () => {})
```

The first block is a stray `.test.` file outside `__tests__/` (`colocate`); the second
  block uses the `.spec.` suffix and is invisible to the vitest include (`suffix`).

## Options

| Option | Rule default | Description |
| --- | --- | --- |
| `standalone` | `[]` | Glob patterns of directories that may hold tests outside `__tests__/`. |

Adopted through the package `testContractRules` section the record is plain `error`, so
  `standalone` stays empty and every suite must be colocated. Consumer entries must declare
  the FULL option object: an `extras` record replaces the whole rule key.

## When to use it

- Any suite backed by a coverage include: placement and suffix keep the gate honest.
- Families where the subject and its suite share renames, moves and deletions.

## When not to use it

- Repositories whose vitest include accepts another suffix or tree: align the runner
  configuration with the rule (or authorize the layout) before adopting.
- Non-test files are never candidates, so the rule is safe over whole source scopes.

## References

- Related: `agentsctl/no-skipped-tests` (the same file gate family),
  `agentsctl/vitest-coverage-100` (the gate the `.test.` suffix protects).
- Section: `src/sections/test-sections.ts` (`testContractRules`).
- Mechanics: `src/utils/tests/test-file.ts` (with `test-file-constants.ts`) and
  `src/utils/glob-to-regexp.ts` (standalone matching).
