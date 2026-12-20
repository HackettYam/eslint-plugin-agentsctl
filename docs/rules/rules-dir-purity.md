# `agentsctl/rules-dir-purity`

Each file inside a rules directory defines ONLY the module of its rule
  (`export const <name> = { meta, create }`). Helper functions, consts, classes, enums,
  namespaces and the types (option and shape contracts) live in `src/utils/**`, anchored
  by family, so the rule module only composes listeners with that family. The rule reports
  any other definition; it never edits code.

## How it works

- Runs on `Program` of whatever files the composition scopes it to: the rule has no path
  gate of its own, so consumers point it at the dedicated rules directory.
- Module edges stay exempt: import declarations, export-all and named re-exports without a
  local declaration.
- A `VariableDeclaration` is exempt when some declarator init is an object exposing both
  `meta` and `create` — the rule module itself.
- Every other statement reports `helper` with a kind label: `const` for other variables,
  and `function`, `class`, `enum`, `interface`, `namespace`, `type` from the label table
  (`definition` as fallback).
- The interior of `create` is policed too (the composition contract): only option/scope
  gates (early `if` returns), thin single-expression aliases and ONE-EXPRESSION listeners
  that delegate to the family. A block-bodied function inside create reports `logic`, a
  non-gate statement (loop, try/switch dispatch, expression statement) reports
  `statement`, and a block-bodied listener reports `listener` — the check bodies belong
  in the family, the rule file only composes.
- Reports the offending statement; the rule never auto-fixes.

## Correct

```ts
import type { Rule } from 'eslint'

import { checkStatements } from '../utils/statements/blank-return.js'

export const myRule: Rule.RuleModule = {
  create(context) {
    return {
      BlockStatement: (node) => checkStatements(context, node),
    }
  },
  meta: { schema: [], type: 'problem' },
}
```

```ts
export { isRuleVariable } from '../utils/declarations/rules-dir-shape.js'
```

The first file defines only the rule module; the second is a pure re-export edge, and both
  stay inside the purity contract.

## Incorrect

```ts
const isHeavy = (node: { type: string }): boolean => node.type === 'Heavy'
```

```ts
type HeavyOptions = { depth: number }
```

```ts
export const myRule = {
  create(context) {
    return {
      Identifier(node) {
        if (isHeavy(node)) context.report({ messageId: 'heavy', node })
      },
    }
  },
}
```

The first block is a helper function and the second an option type: both are module
  definitions that belong in the `src/utils/**` family of the rule. The third is a
  block-bodied listener — the check logic belongs in the family too, and the listener
  becomes a one-expression call.

## Options

This rule takes no options: the rule-module shape (`meta` plus `create`) and the exempt
  module edges are fixed in the mechanics. No section of the package composes it yet;
  consumers opt in — the package itself dogfoods it over `src/rules/**/*.ts` through
  `rulesDirExtras` in `src/presets.ts`.

## When to use it

- Plugin packages that keep one module per rule: helpers stay greppable in the utils
  family.
- Rule directories where the option and shape contracts must live beside the shared
  helpers instead of per file.

## When not to use it

- General source scopes: without its own path gate the rule reports every non-module
  definition in scope, so compose it only over the dedicated rules directory.
- Composition files and section records: they ARE declarative data — rule records, globs
  and messages are the contract, not helpers.

## References

- Related: `agentsctl/no-inline-rules` (the composition-side guard of the same dogfood
  contract).
- Composition: no section record composes it; the package self-lint applies
  `rulesDirExtras` from `src/presets.ts` over `src/rules/**/*.ts`.
- Mechanics: `src/utils/declarations/rules-dir-walk.ts` (with `rules-dir-shape.ts` and
  `rules-dir-constants.ts`).
