/**
 * Lists the per-layer exemptions of `no-direct-api-access` for api, hooks and test files.
 * @file api-constants.ts
 */

/** Exempts the feature `api` layer entirely, since it defines the transport. */
export const API_LAYER_ALLOW = ['**/api/**', '**/api.*']

/** Exempts hook and context files that consume the api layer from the import bans. */
export const HOOK_LAYER_ALLOW = [
  '**/*-context.tsx',
  '**/hooks/**',
  '**/use[A-Z]*.ts',
  '**/use-*.ts',
]

/** Exempts test files and `__tests__` directories from the api import bans. */
export const TEST_LAYER_ALLOW = ['**/__tests__/**', '**/*.test.*']
