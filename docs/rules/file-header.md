# `agentsctl/file-header`

Every code file opens with its docblock header: a `/** ... */` block whose prose names the
  file's role and whose `@file <basename>` tag names the file itself, followed by one
  blank line before the code. The check is structural — the prose quality stays with
  `agentsctl/jsdoc-quality` — and every fix derives its scaffold from the path and the
  architecture layer, so a missing header never blocks the author on wording.

## How it works

- Visits the `Program` once and builds the header state: the comment run before the first
  code node, skipping the shebang line and directive comments as tooling payload.
- A file without a candidate reports `missingHeader`; the fix inserts the derived
  `/** role for the subject. @file <basename> */` scaffold after the shebang and the
  leading directives, followed by the blank line. The derived summary wraps at the
  92-column ceiling with the wrap indent the docblock contract requires.
- A candidate that is not a docblock reports `notDocblock`: plain `/* */` blocks fix in
  place (the `*` opening is inserted), line comments report without a fix.
- A docblock without the right tag reports `missingFileTag` or `wrongFileTag`; the fix
  rebuilds the whole comment in place, keeping the existing summary prose and appending
  the separation blank line when it is missing too.
- The blank-line verdict reports `missingSeparation` (fix inserts the boundary line) only
  when no other fix owns the comment — one report owns every fix per pass.
- A stacked docblock that also claims the `@file` tag reports `duplicateHeader`
  (report-only): exactly one header per file.

## Exemptions

- The shebang line and directive comments at the top of the file (`v8 ignore`,
  `eslint-disable`, `@vitest-environment`, ...): tooling payload, skipped by the scan.
- Files matching the composed `ignoreFilePatterns` option (tests, Storybook and testing
  machinery in the adopted section) stay silent entirely.

## Correct

```ts
/**
 * Pure domain module for the paths.
 * @file paths.ts
 */

const value = 1
```

```ts
#!/usr/bin/env node
/**
 * Composition root for the main.
 * @file main.ts
 */

const value = 1
```

Both files open with one docblock naming the role plus the basename, and the code starts
  one blank line after the block; the second sits after the shebang, which the scan skips.

## Incorrect

```ts
/* v8 ignore next 2 */
const value = 1
```

```ts
/**
 * The registry rules family.
 * @file wrong-name.ts
 */
const value = 1
```

The first file lacks its header (the fix inserts the derived scaffold after the
  directive); the second names the wrong basename and glues code to the block — the tag
  rebuild keeps the prose and carries the separation insert itself.

## Options

| Option | Rule default | Description |
| --- | --- | --- |
| `fallbackRole` | `Module of the project` | Role phrase used when no path keyword matches. |
| `ignoreFilePatterns` | `[]` | Glob patterns of files the rule skips entirely. |
| `roleKeywords` | the generic `src/*` archive | Keyword prefixes with the role phrase they select, first match wins. |

Adopted through the package `jsdocRules` section with the test-and-Storybook exemption
  globs (`**/.storybook/**`, `**/*.stories.*`, `**/*.test.*`, `**/__tests__/**`,
  `**/storybook/**`, `**/testing/**`, `**/tests/**`) and the default role archive
  (`src/domain/` → `Pure domain module`, `src/application/` → `Application use case`,
  `src/infrastructure/` → `Infrastructure adapter`, fallback `Module of the project`).
  Consumer entries must declare the FULL option object: an `extras` record replaces the
  whole rule key.

## When to use it

- Every product code file: the header is the context entry point of the file and the
  `@file` tag makes it greppable.
- New codebases from day one: the fix derives the scaffold, so adoption is mechanical.

## When not to use it

- Tests, Storybook and fixtures: the composed section exempts them through the option
  globs — cases are described by their name and assertions, not by a template.
- Files whose header wording is deliberately custom: the rule shapes the STRUCTURE (one
  docblock, the `@file` tag, one blank line), never the prose.

## References

- Related: `agentsctl/jsdoc-quality` (prose quality of the same blocks),
  `agentsctl/docblock-continuation-indent` (wrap shape inside the block),
  `agentsctl/no-eslint-disable` (directive comments are declared in the composition).
- Section: `src/sections/jsdoc-sections.ts` (`jsdocRules`).
- Mechanics: `src/utils/comments/file-header.ts` with the `file-header-*` family
  (`file-header-state.ts`, `file-header-scan.ts`, `file-header-checks.ts`,
  `file-header-report.ts`, `file-header-shape.ts`, `file-header-roles.ts`).
