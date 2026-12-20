/**
 * Constants of the comment-directive family: the exact directive forms whose comments
 *  configure a tool instead of documenting code.
 * @file directives-constants.ts
 */

/** Exact directive forms whose comments configure a tool instead of documenting code. */
export const DIRECTIVE_FORMS = [
  '@jest-environment',
  '@ts-check',
  '@ts-expect-error',
  '@ts-ignore',
  '@ts-nocheck',
  '@vitest-environment',
  'c8 ignore',
  'eslint-disable',
  'eslint-enable',
  'eslint-env',
  'istanbul ignore',
  'prettier-ignore',
  'v8 ignore',
]
