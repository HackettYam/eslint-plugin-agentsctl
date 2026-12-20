# `agentsctl/no-infinite-loop`

A loop declares its exit condition in the header: `for (;;)` is forbidden, because an
  internal `break` does not state the contract under which the loop ends. The header names a
  real condition evaluated on every iteration (`for (let pending = true; pending; ...)` or a
  bounded `attempts` counter), so the termination is greppable where the loop starts.

## How it works

- Visits `ForStatement` and reports `infinite` when `node.test` is missing — the empty
  header `for (;;)`.
- Reports once per loop, and never auto-fixes: naming the exit condition is a design
  decision of the author.
- `while (true)` and `do-while (true)` are NOT this rule's job: the native
  `no-constant-condition` with `checkLoops: 'all'` covers them, composed in the same section.
- Takes no options and has no exemptions: any test-less `for` loop is a finding.

## Correct

```ts
for (let attempts = 0; attempts < MAX_ATTEMPTS; attempts += 1) {
  drain()
}
```

```ts
while (Date.now() < deadline) {
  poll()
}
```

Both headers name the evaluated condition; the `while` form stays free because its constant
  case belongs to the native rule, not this one.

## Incorrect

```ts
for (;;) {
  if (done) break
}
```

```ts
for (;;) {
  work()
}
```

The header-less loop is reported whether or not the body breaks: an internal `break` does
  not declare the exit contract.

## Options

This rule takes no options: every test-less `for` loop is reported, full stop.

## When to use it

- Supervisor and worker loops, where a stuck loop is a real outage.
- Any codebase that wants every loop termination declared in its header.

## When not to use it

- Teams that accept `for (;;)` with a structured internal exit as their idiom.
- Generated loop scaffolds whose shape a tool fixes and whose exit the tool guarantees.

## References

- Related: native `no-constant-condition` (`checkLoops: 'all'`),
  `agentsctl/no-loose-conditionals` (the same loop-family discipline).
- Section: `src/sections/discipline-sections.ts` (`disciplineRules`).
- Mechanics: none — the rule module `src/rules/no-infinite-loop.ts` is self-contained.
- No vendor twin: the rule is local to this plugin.
