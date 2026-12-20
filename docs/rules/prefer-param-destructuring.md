# `agentsctl/prefer-param-destructuring`

Declared functions read a whole parameter and destructure a property once at the top of the
  body: when the same prop of a parameter is read 2+ times (`planDraft.contents` twice), the
  function declares `const { contents } = planDraft` and uses the local name. Single reads,
  writes and call positions stay untouched. It is the read-side companion of
  `agentsctl/no-param-destructuring`, which keeps patterns out of the signature.

## How it works

- Visits `FunctionDeclaration` and `FunctionExpression` (object and class methods included);
  arrows and inline callbacks stay out by design.
- The census walks the body and counts flat member reads `param.prop`: identifier object,
  identifier property, non-computed, non-optional (`plan?.contents` and `plan['contents']`
  are not reads).
- Accesses resolve to scope variables; only parameters that are plain `Identifier` bindings
  take part — not optional, and not annotated `any`/`unknown`/`never`/`null`/`undefined`/`void`
  or unions and intersections containing them (destructuring before the narrowing would break
  the type and the runtime). Unannotated parameters count as safe.
- A property read at least 2 times without a write reports once per function (the first
  repeated group carries the message `repeated`, labeled `param.property`) and the attached
  fix covers every group.
- AUTO-FIXES: declares `const { prop } = param` at the top of the block body (directives stay
  first) and rewrites every recorded read to the local name. Collisions derive a safe alias
  (`contents: planContents`), reserved property names too (`default: planDefault`).

## Exemptions

- Writes: `plan.contents = x`, `delete plan.contents`, updates and for-in/of targets mark
  the property unsafe; reassigning the parameter (`plan = next`) disables it entirely.
- Call positions: `plan.save()`, `new plan.Handler()` and tagged templates are skipped.
- Pattern parameters (`function run({ contents })`, `[contents]`) are already destructured.
- A function whose reads carry inner comments keeps the report but drops the fix (the
  rewrite would delete the comment).

## Correct

```ts
function run(plan: Plan) {
  return plan.contents + plan.target
}
```

```ts
const run = (plan) => plan.contents + plan.contents
```

The first function reads each property once, so no destructuring is demanded; the second is
  an arrow, which the rule never inspects.

## Incorrect

```ts
function finishPlan(planDraft) {
  return planDraft.contents + planDraft.contents
}
```

```ts
const handlers = {
  run(plan) {
    return plan.id + plan.id
  },
}
```

Both read one parameter property twice inside a declared function; the fix inserts
  `const { contents } = planDraft` (and `const { id } = plan`) at the body start and switches
  the reads to the local name.

## Options

This rule takes no options: the threshold is fixed at 2 reads and the inserted declaration is
  always `const`. The composed record in `src/sections/discipline-sections.ts`
  (`declarationRules`) is plain `'error'`, so consumer entries keep that shape.

## When to use it

- Declared functions and component bodies that read several fields of one parameter more
  than once (plan drafts, payloads, prop bags).
- Together with `agentsctl/no-param-destructuring`: signatures stay flat and the body
  declares the fields it consumes.

## When not to use it

- Codebases that destructure in the signature by convention (the two policies disagree;
  `agentsctl/no-param-destructuring` already enforces the other side).
- Arrow-heavy callback code: the rule skips arrows, so enforcement would add little.

## References

- Related: `agentsctl/no-param-destructuring` (no patterns in declared signatures),
  `agentsctl/merge-destructuring` (one declaration per source inside the body).
- Section: `src/sections/discipline-sections.ts` (`declarationRules`).
- Mechanics: `src/utils/params/repeated-*.ts` (census, groups, fix, name derivation).
