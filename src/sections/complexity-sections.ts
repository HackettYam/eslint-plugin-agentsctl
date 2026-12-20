/**
 * Groups size and named-value sections — one section is one named theme of this package.
 *  Structural caps (depth/lines/params/statements, including the `max-definitions-per-file`
 *  ceiling) plus anti-magic (named numbers and strings instead of duplicated literals); the
 *  consumer composition decides where the shared constants live.
 * @file complexity-sections.ts
 */

import type { Linter } from 'eslint'

/**
 * Names shared constants (anti-magic): values and strings declared
 *  once instead of duplicated.
 *
 * Numbers: `@typescript-eslint/no-magic-numbers` (typed). It ignores
 *  -1/0/1, array indexes, enums, readonly class fields and default
 *  values, and requires `const`. Cases: HTTP 400/404/500, timeouts and
 *  sizes become named constants — the consumer composition decides
 *  where the shared constants live.
 *
 * Strings: local `agentsctl/no-magic-string` rule with minLength 4.
 *  Exempt by design: import sources, object keys, args of the
 *  translation helper and files with ignore-file patterns.
 *
 * Test exemption: the `perfectionist` test overlay (consumer
 *  composition) — fixtures.
 */
/**
 * Named strings (anti-magic): the `allow` archive of `agentsctl/no-magic-string`. Values whose
 *  shape is the intrinsic vocabulary of their domain are not magic: encodings and media types
 *  (Buffer/fs), local hosts/ports and URLs (transport values), runtime error codes from
 *  node/fs (`ENOENT`, `EACCES`, ...), log and event levels, `typeof` result words used by
 *  defensive checks and `node:` builtin specifiers used by dynamic imports and the resolver.
 */
export const MAGIC_STRING_ALLOW = [
  '^(?:utf-?8|ascii|base64|hex|latin1|binary|ucs2|utf-16le|urlencoded|application\\/\\w[\\w+.-]*|text\\/\\w[\\w-]*|module)$',
  '^(?:https?:\\/\\/)?(?:127\\.0\\.0\\.1|localhost|0\\.0\\.0\\.0)(?::\\d+)?$',
  '^(?:ENOENT|EACCES|EISDIR|EPERM|EEXIST|ENOTEMPTY|ESRCH|EINVAL|EBUSY|ENOTDIR|EMFILE|EADDRINUSE|ECONNREFUSED|ECONNRESET|ETIMEDOUT|EPIPE|ENOSPC|EINTR|EIO|EPSOVIDE)$',
  '^(?:error|warning|info|debug)$',
  '^(?:string|number|boolean|object|function|symbol|bigint|undefined|unknown|never)$',
  '^node:\\w+$',
]

/**
 * Exempt call names of `agentsctl/no-magic-string`: `t` (the translation call carries i18n
 *  copy by definition), `createFileRoute`/`createLazyFileRoute` (the binding path IS the
 *  file-based router contract — the generator requires a string literal). Consumers add
 *  their own named accessors whose argument is a declared key, not a magic value.
 */
export const MAGIC_STRING_IGNORE_CALLS = [
  'createFileRoute',
  'createLazyFileRoute',
  't',
]

/**
 * Names shared constants (anti-magic): values and strings declared
 *  once instead of duplicated.
 *
 * Numbers: `@typescript-eslint/no-magic-numbers` (typed). It ignores
 *  -1/0/1, array indexes, enums, readonly class fields and default
 *  values, and requires `const`. Cases: HTTP 400/404/500, timeouts and
 *  sizes become named constants — the consumer composition decides
 *  where the shared constants live.
 *
 * Strings: local `agentsctl/no-magic-string` rule with minLength 4.
 *  Exempt by design: import sources, object keys, args of the
 *  translation helper and files with ignore-file patterns.
 *
 * Test exemption: the `perfectionist` test overlay (consumer
 *  composition) — fixtures.
 */
export const magicRules: Linter.RulesRecord = {
  '@typescript-eslint/no-magic-numbers': [
    'error',
    {
      enforceConst: true,
      ignore: [
        -1,
        0,
        1,
      ],
      ignoreArrayIndexes: true,
      ignoreClassFieldInitialValues: true,
      ignoreDefaultValues: true,
      ignoreEnums: true,
      ignoreNumericLiteralTypes: true,
      ignoreReadonlyClassProperties: true,
    },
  ],
  'agentsctl/no-magic-string': [
    'error',
    {
      allow: MAGIC_STRING_ALLOW,
      ignoreCalls: MAGIC_STRING_IGNORE_CALLS,
      ignoreFilePatterns: [
        '**/i18n/**',
        '**/routeTree.gen.ts',
      ],
      minLength: 4,
    },
  ],
}

/** Caps size and complexity. */
export const complexityRules: Linter.RulesRecord = {
  /**
   * Caps the total module definitions per file (local `agentsctl`
   *  rule): fn/const/type/interface/enum counted per declarator
   *  (`utils/declarations/census.ts`), five per file — the surplus is
   *  split by family responsibility or merged. `.tsx` exempt (component
   *  ceiling = `one-component-per-file`).
   */
  'agentsctl/max-definitions-per-file': ['error', { max: 5 }],
  'max-depth': ['error', 3],
  'max-lines': ['error', {
    max: 250,
    skipBlankLines: true,
    skipComments: true,
  }],
  'max-lines-per-function': [
    'error',
    {
      max: 60,
      skipBlankLines: true,
      skipComments: true,
    },
  ],

  /**
   * Allows at most three parameters per function: any of the three may
   *  be a props object (counted like the rest), and more than three args
   *  must be merged into a param object.
   */
  'max-params': ['error', 3],
  'max-statements': ['error', 12],
}
