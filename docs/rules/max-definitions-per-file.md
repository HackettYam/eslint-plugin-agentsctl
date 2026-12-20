# `agentsctl/max-definitions-per-file`

Module complexity is bounded by family responsibility: a file holds at most `max`
  module-scope definitions — functions, `const` declarators, `type` aliases, interfaces and
  enums. Imports, re-exports and classes stay outside the census, and the first definition
  beyond the cap is reported with a split prescription: spread the surface across the family
  (types and constants into the family's dedicated files, helpers into the family module) or
  merge trivial helpers — never trim content to fit.

## How it works

- One `Program` visitor runs the census (`countModuleDefinitions`) over the module body.
- Counted units: a function declaration counts whole, a `const` declaration counts one per
  declarator, and `type` / `interface` / `enum` declarations count whole; a default export
  of a function counts as its statement.
- Not counted: imports, re-exports and classes (no new local definition, and a class is a
  solid family unit).
- The first surplus definition is reported with `excess` — the earlier definitions stay, and
  the split decides what moves.
- `.tsx` files skip the rule entirely, and the rule never auto-fixes.

## Exemptions

- `.tsx` files: components are capped by the one-component-per-file contract instead.
- Imports, re-exports and classes: not new local definitions, so they never count.

## Correct

```ts
// run.ts — three module definitions, at home under the cap.
export const warmUp = (): void => undefined

export const measure = (): number => 1

export const run = (): number => measure()
```

```ts
// geometry.ts — the class adds no definition and the re-export adds none either.
export class Shape {
  area = (): number => 1
}

export { Shape as default }
```

Both files stay at or under five definitions: helpers count one by one, while classes and
  re-exports never count.

## Incorrect

```ts
// Six module definitions: `finish` is the first surplus and carries the report.
const warmUp = (): void => undefined

const measure = (): number => 1

const run = (): number => measure()

const drain = (): number => 2

const flush = (): void => undefined

const finish = (): number => run()
```

```ts
// One statement, six definitions: the census counts one definition per declarator.
const width = 4, depth = 5, height = 6, gap = 1, slack = 2, total = 18
```

The first file exceeds the cap with unrelated helpers; the second shows that multiple
  declarators on one statement each add a definition.

## Options

| Option | Rule default | Description |
| --- | --- | --- |
| `max` | `5` | Total module definitions allowed per file. |

The composed `complexityRules` section enables the rule with `{ max: 5 }`. Consumer entries
  must declare the FULL option object: an `extras` record replaces the whole rule key.

## When to use it

- Family-layout codebases where one file equals one responsibility.
- Shared helper families that tend to accumulate unrelated helpers over time.

## When not to use it

- Test files and fixtures: the composed test overlay switches the rule off (several builders
  and cases per file by design).
- Component files: `.tsx` is exempt by design — the component cap governs there.

## References

- Related: `agentsctl/one-component-per-file` (the component cap), `agentsctl/max-file-lines`
  (the whole-file budget), `agentsctl/no-loose-declarations` (where extracted constants and
  types belong).
- Section: `src/sections/complexity-sections.ts` (`complexityRules`).
- Mechanics: `src/utils/declarations/census.ts` (+ `census-constants.ts`).
- No vendor twin: the rule is local to this plugin.
