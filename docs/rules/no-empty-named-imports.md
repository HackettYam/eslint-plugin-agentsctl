# `agentsctl/no-empty-named-imports`

An `import {} from '...'` or an `export {} from '...'` binds nothing: the statement carries
  a source but names no member, so it is dead wiring. The shape appears when a mechanical
  rewrite moves every member out of a grouped import and leaves the empty shell behind —
  TypeScript treats it as an effect import and compiles it, so nothing else catches it.

## How it works

- Visits `ImportDeclaration` and named `ExportNamedDeclaration` (the `export {} from`
  re-export form).
- Reports when the statement has a source, the specifiers list is empty and the raw text
  matches the empty-braces clause (`{\s*}\s*from`).
- The bare side-effect import `import '...'` is never dead: it evaluates the module, so it
  stays allowed. The empty local `export {}` (the ESM module marker without a source) keeps
  its meaning and stays allowed too.
- Reports only; the rule never edits code (no autofix).

## Correct

```ts
import { rm } from './fs-promises-delete.js'
```

```ts
import './side-effect.js'
```

```ts
export {}
```

Named imports bind members; the side-effect import evaluates; the local empty export marks
  the module.

## Incorrect

```ts
import {} from '../../../../../shared/node/fs-promises.js'
```

```ts
export {} from './module.js'
```

An empty braces clause over a source reports — on imports and on named re-exports alike.

## Options

This rule takes no options: the empty braces clause over a source is always dead wiring.

## When to use it

- Any composition where mechanical rewrites (migrations, family extractions) move members
  between grouped statements: the rule catches the leftover shell in the same pass.
- Repos with type-aware linting that skip effect-import validation: the compiler accepts
  `import {} from`, so the only guard is a structural rule.

## When not to use it

- Codebases that intentionally use `import {} from` as an effect import: normalize those
  call sites to `import '...'` first, then enable the rule.

## References

- Mechanics: `src/utils/imports/wiring.ts` (the check in `wiring.ts`, the loose shape plus
  the bridge in `wiring-shape.ts`).
- Composition: `deadWiringRules` in `src/sections/structure-sections.ts`, part of the
  composed `housePreset` (every product scope of the platform preset).
