# `agentsctl/no-inline-types`

Type shapes are declared with a name: an object type is never written directly in an
  annotation — function args and props, declared variables, class fields and returns name
  the type (a `type` alias or `interface` in its canonical layer) and consume it. The type
  becomes documented, reusable and greppable, and one canonical declaration form per
  family emerges. Inline callback signatures (`(x: T) => U`) are idiomatic annotations and
  stay allowed.

## How it works

- Visits the holders of annotations: `VariableDeclarator` (the declared id),
  `PropertyDefinition` (class fields), `ArrowFunctionExpression`, `FunctionDeclaration`
  and `FunctionExpression` (params and return type), plus the TS-only signatures
  `TSDeclareFunction`, `TSEmptyBodyFunctionExpression` and `TSMethodSignature` (params and
  return type).
- The annotation subtree is walked for an inline object shape: any `TSTypeLiteral`
  anywhere inside the type — nested in unions, arrays or callback params — reports.
- Only `TS*` nodes are descended, so a plain callback signature (`(x: string) => boolean`)
  passes while a callback that returns an object shape does not.
- The check reads annotation positions only (`satisfies` is not an override and stays
  allowed).
- The report anchors to the holder (the param, the declarator, the field or the function)
  with message `inline`; there is no fix — the shape is extracted and named by the author.

## Correct

```ts
type SessionRecord = {
  id: string,
  opensAt: number,
}

const session: SessionRecord = readSession()
```

```ts
export const resolve = (input: SessionRecord): string => input.id
```

The variable and the arrow annotate with a named type; the return annotation is a keyword,
  so no object shape is written inline anywhere.

## Incorrect

```ts
const session: { id: string, opensAt: number } = readSession()
```

```ts
export const resolve = (input: { id: string }): string => input.id
```

Both annotations carry an inline `TSTypeLiteral`: the declared variable writes the shape
  in its annotation and the arrow param writes it in the signature.

## Options

This rule takes no options: the holder list and the `TSTypeLiteral` trigger are fixed in
  the source.

## When to use it

- Every typed scope: named shapes live in the canonical layer (`contracts`, `types`
  files) and compose across families.
- Together with `@typescript-eslint/consistent-type-definitions` (one declaration form)
  and `agentsctl/no-unsafe-assertion`: the same named-shape discipline over annotations
  and casts.

## When not to use it

- Test files and fixtures: the composed test overlay switches the rule off — cases write
  local shapes freely.
- One-shot structural values at vendor boundaries where a named alias would only add
  indirection: the finding asks for the alias to exist, so adoption needs the shape to be
  worth a name.

## References

- Related: `jsdoc/no-types` (the JSDoc twin: tags carry name and description, never a
  type), `@typescript-eslint/consistent-type-definitions` (one declaration form),
  `agentsctl/no-unsafe-assertion` (the same named-shape discipline over casts).
- Section: `src/sections/type-discipline-sections.ts` (`typeDisciplineRules`).
- Mechanics: `src/utils/ast/traversal.ts` (`hasInlineType` walk) with
  `src/utils/ast/inline-types.ts` (holder shapes).
