# `agentsctl/public-api-only`

Zone members are entered through their barrel. A relative import that climbs into a declared
  zone directory (`features/`, `modules/`, ...) must stop at the member name, at the member's
  main `index`, or at a light barrel: the `index` of one subfolder (`features/auth/ui/index.js`).
  Reaching any other internal file of the member is reported.

## Options

- `zones` (required, string array): directory names whose members must be imported through
  their barrel. Example: `["features", "modules"]`.

## Examples

Reported:

```ts
import { x } from '../features/auth/model/session.js'
import { x } from '../features/auth/ui/Button.js'
import { x } from '../features/auth/ui/sub/index.js'
export { y } from './modules/billing/internal/ledger.js'
```

Allowed:

```ts
import { x } from '../features/auth/index.js'
import { x } from '../features/auth'
import { x } from '../features/auth/ui/index.js'
import { x } from '../shared/ui/Button.js'
import { x } from 'react'
```

## Scope

Only relative specifiers are checked. Bare and absolute specifiers are ignored. The rule reads
  the import text only: it does not resolve the file system.

## Related

- `boundaries/dependencies` (`config/eslint/boundaries-policies.ts`) owns the dependency
  direction between layers. This rule owns the entry point inside a zone member.
