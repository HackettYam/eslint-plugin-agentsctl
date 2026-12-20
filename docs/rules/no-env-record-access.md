# `agentsctl/no-env-record-access`

The apps read, write and delete the process environment through the keyed accessors of the
  shared node home, and every call declares the name of ONE variable by taking
  `ENV_KEYS.<NAME>` directly in the argument slot. The whole-record snapshot
  (`processEnvRecord()`) stays in its one sanctioned shape: passed straight into the
  child-process env. Binding it, destructuring it or reading members off it turns the
  snapshot back into unrestricted env access.

## How it works

- Visits `VariableDeclarator` and `AssignmentExpression`: initializing a variable (or a
  destructuring pattern target) with `processEnvRecord()` reports `recordBind` or
  `recordDestructure`.
- Visits `MemberExpression` over `processEnvRecord()`: any property read reports
  `recordMember` (assignment targets and `delete` included).
- Visits `CallExpression` of the bare `processEnv` record: reports `keyedAccess` — use the
  keyed accessors instead.
- Visits every call of `processEnvRead`/`processEnvWrite`/`processEnvDelete`: the first
  argument must be a non-computed `ENV_KEYS.<NAME>` member, otherwise the call reports
  `declaredKey`.
- NEVER FIXES: the report only; the sanctioned shapes must be chosen by the author.

## Exemptions

- The child-process hand-off shapes: property values (`{ env: processEnvRecord() }`),
  spreads (`{ ...processEnvRecord() }`) and default parameter values
  (`function launch(env = processEnvRecord()) {}`).
- Unrelated calls whose callee merely shares a name (`record()`, `makeRecord()`) — the walk
  matches the exact accessor names of the env family.

## Correct

```ts
const port = processEnvRead(ENV_KEYS.PORT)
```

```ts
spawn(command, { env: processEnvRecord() })
```

The first block reads one declared key through the keyed accessor; the second keeps the
  record in its single sanctioned shape, the child-process inheritance.

## Incorrect

```ts
processEnvRead('PORT')
```

```ts
const { PORT } = processEnvRecord()
```

The first call declares the key as a raw literal instead of `ENV_KEYS.PORT`; the second
  destructures the record, which reopens unrestricted env access — use
  `processEnvRead(ENV_KEYS.PORT)`.

## Options

This rule takes no options: the accessor names and the `ENV_KEYS` contract name are fixed by
  the rule itself. No section of the package composes it yet; consumers opt in — the host
  composition pins it as plain `'error'` over the apps through
  `config/eslint/process-ban.ts`.

## When to use it

- Any app wired to the shared node home (`apps/shared/node/process-env.ts`), where the
  `ENV_KEYS` record is the declared env contract and the runtime guard rejects
  credential keys.
- As the static half of the custody: the runtime guard blocks sensitive keys, this rule
  blocks EVERY key the contract does not declare.

## When not to use it

- Consumers that do not use the shared env family: the accessor names
  (`processEnvRead`/`processEnvWrite`/`processEnvDelete`/`processEnvRecord` and `processEnv`)
  are hardcoded, so nothing would report.

## References

- Related: the env family contract `apps/shared/node/process-env.ts` and its runtime guard
  `apps/shared/node/process-env-guard.ts` (credential keys, `ENV-KEY-BLOCKED`).
- Section: no package section composes it; the host composition lives in
  `config/eslint/process-ban.ts`.
- Mechanics: `src/utils/env/env-accessors.ts` (`ENV_KEYED_ACCESSOR_NAMES`, declared-key
  check) and `src/utils/ast/guards.ts` (`calleeName`).
