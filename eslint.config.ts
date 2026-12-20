/**
 * eslint.config.ts — `@agentsctl/eslint-plugin` (self-validation, thin loader).
 *
 * The full composition moved to `config/config-graph.ts` so it can be PRE-BUNDLED: when
 *  the freshness manifest (`dist/config-bundle.json`) matches the current graph files,
 *  this loader imports the bundle (`dist/config-bundle.mjs`) — one module instead of the
 *  ~440-module jiti walk — and falls back to the jiti graph load when the bundle is
 *  missing or stale (always correct, just slower). Rebuild with `pnpm bundle`; the `lint`
 *  script builds first, so the gate keeps the bundle warm.
 * @file eslint.config.ts
 */

import type { Linter } from 'eslint'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import { bundlePaths, bundleStaleReason } from './config/bundle-graph.js'

/**
 * Loads the self-validation config: the fresh bundle imports natively and a stale or
 *  missing bundle falls back to the jiti graph load.
 * @returns The flat config array of the package.
 */
const loadSelfConfig = async (): Promise<Linter.Config[]> => {
  const packageDir = path.resolve(import.meta.dirname)
  const stale = bundleStaleReason(packageDir)
  const isFresh = stale === undefined
  if (!isFresh) {
    const graph = await import('./config/config-graph.ts')

    return graph.default
  }

  const bundlePath = path.join(packageDir, bundlePaths.bundle)
  const bundle = (await import(pathToFileURL(bundlePath).href)) as {
    default: Linter.Config[],
  }

  return bundle.default
}

export default await loadSelfConfig()
