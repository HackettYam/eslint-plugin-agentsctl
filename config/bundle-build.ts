/**
 * bundle-build.ts — the build face of the pre-bundled config graph: bundles the
 *  composition (`config/config-graph.ts`) into `dist/config-bundle.mjs` with rolldown and
 *  writes the freshness manifest of `bundle-graph.ts`. Run directly (`node
 *  config/bundle-build.ts`, the package `bundle` and `lint` scripts) it rebuilds the
 *  bundle only when stale. The `.js` relative specifiers of the TS graph resolve to `.ts`
 *  sources through the bridge plugin; bare and `node:` imports stay external.
 * @file bundle-build.ts
 */

import {
  existsSync,
  mkdirSync,
  writeFileSync,
} from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import {
  bundlePaths,
  bundleStaleReason,
  graphFileMap,
} from './bundle-graph.ts'

/**
 * Tells whether the resolver plugin must rewrite the specifier: only relative `.js`
 *  sources take the `.ts` bridge (bare and `node:` imports stay external).
 * @param source Import specifier of one module edge.
 * @returns True when the specifier is a relative `.js` source.
 */
const isBridgeSource = (source: string): boolean => {
  const isRelative = source.startsWith('.')
  const isJsSource = source.endsWith('.js')

  return isRelative && isJsSource
}

/**
 * Bridge plugin of the bundling: rolldown's default resolver takes the literal `.js`
 *  file, so the plugin rewrites relative `.js` specifiers onto the existing `.ts`
 *  sibling.
 */
const tsBridge = {
  name: 'agentsctl-ts-bridge',
  resolveId(source: string, importer: string): string | null {
    const takesBridge = isBridgeSource(source)
    if (!takesBridge) {
      return null
    }

    const base = path.resolve(path.dirname(importer), source.slice(0, -3))
    const tsCandidate = `${base}.ts`
    const hasTs = existsSync(tsCandidate)
    const candidate = hasTs ? tsCandidate : null

    return candidate
  },
}

/**
 * Bundles the config graph with rolldown into `dist/config-bundle.mjs`.
 * @param packageDir Package root directory the graph and the dist output live in.
 */
const buildBundle = async (packageDir: string): Promise<void> => {
  const { rolldown } = await import('rolldown')
  const bundle = await rolldown({
    external: [/^[^./]/],
    input: path.join(packageDir, 'config/config-graph.ts'),
    platform: 'node',
    plugins: [tsBridge],
  })
  const outPath = path.join(packageDir, bundlePaths.bundle)
  await bundle.write({ file: outPath, format: 'esm' })
}

/**
 * Rebuilds the bundle when stale: the freshness check runs first and an up-to-date bundle
 *  costs nothing. The manifest records the graph map AFTER the build.
 * @param packageDir Package root directory the graph and the dist output live in.
 * @returns The stale reason when a rebuild happened, `undefined` when already fresh.
 */
const buildBundleIfStale = async (
  packageDir: string,
): Promise<string | undefined> => {
  const stale = bundleStaleReason(packageDir)
  const isFresh = stale === undefined
  if (isFresh) {
    return undefined
  }

  await buildBundle(packageDir)
  const manifestPath = path.join(packageDir, bundlePaths.manifest)
  const files = graphFileMap(packageDir)
  mkdirSync(path.dirname(manifestPath), { recursive: true })
  writeFileSync(manifestPath, JSON.stringify(
    { files },
    null,
    2,
  ))

  return stale
}

const isDirectRun = import.meta.url === pathToFileURL(path.resolve(process.argv[1] ?? '')).href
if (isDirectRun) {
  const packageDir = path.resolve(import.meta.dirname, '..')
  const stale = await buildBundleIfStale(packageDir)
  const message = stale ?? 'bundle fresh'
  console.info(`[bundle-config] ${message}`)
}

export { buildBundleIfStale }
