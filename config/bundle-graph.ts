/**
 * bundle-graph.ts — the freshness face of the pre-bundled config graph: the over-approx
 *  file walk (every file under `src/` and `config/` plus the root config files) and the
 *  stale-reason check the thin `eslint.config.ts` loader reads before importing the
 *  bundle. The bundling itself lives in `bundle-build.ts` (rolldown loaded lazily there,
 *  never here — the loader only pays the stat walk).
 * @file bundle-graph.ts
 */

import {
  existsSync,
  readFileSync,
  readdirSync,
  statSync,
} from 'node:fs'
import path from 'node:path'

/** Bundle and manifest paths, relative to the package root. */
const bundlePaths = {
  bundle: 'dist/config-bundle.mjs',
  manifest: 'dist/config-bundle.json',
} as const

/**
 * Collects the over-approximate file set of the config graph: every file under `src/` and
 *  `config/` plus the root config files, keyed by relative path with mtime.
 * @param packageDir Package root directory the walk runs against.
 * @returns The file map keyed by relative path.
 */
const graphFileMap = (packageDir: string): Record<string, number> => {
  /** Directories the walk skips: outputs and anything outside the graph. */
  const skipDirs = new Set([
    '.data',
    '.coverage',
    'coverage',
    'dist',
    'node_modules',
  ])

  /** Root files the composition depends on, beside the walked trees. */
  const rootConfigFiles = [
    'eslint-cycle.config.ts',
    'eslint-mdlint.config.ts',
    'eslint.config.ts',
    'tsconfig.json',
    'vitest.config.ts',
  ]

  const files: Record<string, number> = {}
  const collect = (full: string): void => {
    const { mtimeMs } = statSync(full)
    files[path.relative(packageDir, full)] = mtimeMs
  }
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        const isSkipped = skipDirs.has(entry.name)
        if (!isSkipped) {
          walk(path.join(dir, entry.name))
        }
        continue
      }

      collect(path.join(dir, entry.name))
    }
  }

  for (const root of ['src', 'config']) {
    walk(path.join(packageDir, root))
  }

  for (const name of rootConfigFiles) {
    collect(path.join(packageDir, name))
  }

  return files
}

/**
 * Reads the manifest of the bundle pair: the bundle must exist and the manifest must
 *  carry its files map.
 * @param packageDir Package root directory holding the bundle and the manifest.
 * @returns The recorded files map, or the reason string when the pair cannot be read.
 */
const readManifestFiles = (
  packageDir: string,
): Record<string, number> | string => {
  const hasBundle = existsSync(path.join(packageDir, bundlePaths.bundle))
  if (!hasBundle) {
    return 'bundle missing'
  }

  const manifestPath = path.join(packageDir, bundlePaths.manifest)
  try {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
      files?: Record<string, number>,
    }
    const { files } = manifest
    const isUnreadable = files === undefined
    if (isUnreadable) {
      return 'manifest unreadable'
    }

    return files
  } catch {
    return 'manifest unreadable'
  }
}

/**
 * Reports the recorded-map divergence against the current graph: a changed mtime, a new
 *  graph file without a record or a removed one (count mismatch).
 * @param recordedFiles Recorded files map of the manifest.
 * @param current Current files map of the graph walk.
 * @returns The stale reason, `undefined` when the recorded map matches the graph.
 */
const recordedDiffReason = (
  recordedFiles: Record<string, number>,
  current: Record<string, number>,
): string | undefined => {
  for (const rel of Object.keys(current)) {
    const { [rel]: recorded } = recordedFiles
    const isKnown = recorded === current[rel]
    if (!isKnown) {
      return `changed: ${rel}`
    }
  }

  const countMatches = Object.keys(recordedFiles).length === Object.keys(current).length
  const isCountMismatch = !countMatches
  if (isCountMismatch) {
    return 'graph file set changed'
  }

  return undefined
}

/**
 * Reads the freshness manifest and compares it against the current graph: a missing
 *  bundle or manifest, an unreadable manifest, a changed file, a new file or a removed
 *  file is stale.
 * @param packageDir Package root directory the manifest and bundle live in.
 * @returns `undefined` when the bundle is fresh, or the stale reason string.
 */
const bundleStaleReason = (packageDir: string): string | undefined => {
  const read = readManifestFiles(packageDir)
  const isReadError = typeof read === 'string'
  if (isReadError) {
    return read
  }

  const current = graphFileMap(packageDir)
  const diff = recordedDiffReason(read, current)
  const hasDiff = diff !== undefined
  if (hasDiff) {
    return diff
  }

  return undefined
}

export {
  bundlePaths,
  bundleStaleReason,
  graphFileMap,
}
