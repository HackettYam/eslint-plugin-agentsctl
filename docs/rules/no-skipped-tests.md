# `agentsctl/no-skipped-tests`

The suite that backs the coverage claim is never trimmed at call frames: `.skip`, `.only`
  and `.todo` declare a path without verification, and `.skipIf`/`.runIf` decide at runtime
  whether a case runs. The bare aliases (`xit`, `xtest`, `xdescribe`) trim the suite too.
  The rule reports the call and asks to fix the case or remove it with its case; it never
  edits code.

## How it works

- Gated by file: only test-scoped files run the walk (`.test.`/`.spec.` basenames, a
  `__tests__/` or `tests/` path segment); every other file is untouched.
- Visits `CallExpression` and classifies the callee with the shared chain scan: base
  identifier plus the non-computed properties of the member chain.
- A banned property (`only`, `runIf`, `skip`, `skipIf`, `todo`) reports only when the chain
  base is a known framework receiver (`bench`, `context`, `ctx`, `describe`, `it`, `suite`,
  `t`, `task`, `test`); the report label is `<base>.<property>`.
- The bare aliases `xit`, `xtest` and `xdescribe` report by base name alone.
- A wrapped callee (`it.skipIf(flag)(...)`) resolves one level to the same declaration:
  the inner call is marked covered so exactly one report is emitted.
- Reports the call node with the `skippedTest` message; the rule never auto-fixes.

## Correct

```ts
it('parses the payload', () => {
  expect(result).toEqual(payload)
})
```

```ts
stream.skip(message)
```

The first block is a plain case declaration; the second carries a `skip` property on an
  object outside the receiver set, so it is not a suite trim.

## Incorrect

```ts
it.skip('parses the payload', () => {
  expect(result).toEqual(payload)
})
```

```ts
xit('parses the payload', () => {})
```

`it.skip` reports as a receiver-property trim and `xit` as a bare alias: both declare a
  path without verification under the 100% coverage contract.

## Options

This rule takes no options: the banned properties, the receiver set and the test-file gate
  are fixed in the mechanics. The package composes it through `testContractRules` in
  `src/sections/test-sections.ts` at plain `error`.

## When to use it

- Every suite that backs a coverage claim: a skipped case is a path the gate cannot see.
- TDD flows: the red step and the case steps keep running, so `.only`/`.skip` never reach
  the commit.

## When not to use it

- Repositories that intentionally commit skipped cases as tracked future work: the rule
  reports `.todo` as well, so the workflow conflicts by design.
- Files outside the test scope never run the walk; a helper module that merely names a
  framework callee stays clean.

## References

- Related: `agentsctl/test-colocation` (the same file gate), `agentsctl/vitest-coverage-100`
  (the claim the ban protects), `agentsctl/vitest-speed-budget` (shares the receiver set).
- Section: `src/sections/test-sections.ts` (`testContractRules`).
- Mechanics: `src/utils/tests/skip-ban.ts` (callee classification, with
  `skip-ban-constants.ts`) and `src/utils/tests/test-file.ts` (file gate).
