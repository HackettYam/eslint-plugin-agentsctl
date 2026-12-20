/**
 * Collect the local-to-source import map of a `.tsx` module so the hook guard can resolve
 *  controller origins.
 * @file guard-imports.ts
 */

import { asArray, isString } from '../predicates.js'

import type { ImportSources } from './guard-import-types.js'
import { isNode, type Node } from './node.js'

/**
 * Record every local binding of one import statement against its module source.
 * @param sources Mutable map that receives one `local` to `source` entry per named, default or
 *  namespace specifier.
 * @param statement `ImportDeclaration` whose specifier list is read; non-node entries are skipped.
 * @param sourceValue Module specifier string shared by every local binding declared in the
 *  statement.
 */
const addSpecifierSources = (
  sources: Map<string, string>,
  statement: Node,
  sourceValue: string,
): void => {
  const specifiers = asArray(statement.specifiers)
  for (const specifier of specifiers) {
    if (!isNode(specifier)) continue
    const local = (specifier.local as Node | undefined)?.name
    const isLocalString = isString(local)
    if (!isLocalString) continue
    sources.set(local, sourceValue)
  }
}

/**
 * Read the module specifier of an import statement, or `undefined` for other statements.
 * @param statement Module statement inspected by the collector; only `ImportDeclaration` nodes
 *  expose a string source.
 * @returns Literal module path of the import, or `undefined` when the statement is not an import
 *  with a string source.
 */
const sourceOf = (statement: Node): string | undefined => {
  const isImport = statement.type === 'ImportDeclaration'
  if (!isImport) return undefined
  const source = statement.source as Node | undefined
  const sourceValue = source?.value
  const isSourceString = isString(sourceValue)
  if (!isSourceString) return undefined

  return sourceValue
}

/**
 * Build the local-to-source map for every import in a parsed `.tsx` program.
 * @param program Parsed `Program` node whose body statements are scanned for import declarations.
 * @returns Read-only map from local binding names to their module sources, empty when the program
 *  has no imports.
 */
export function collectImportSources(program: unknown): ImportSources {
  const sources = new Map<string, string>()
  if (!isNode(program)) return sources
  const body = asArray(program.body)
  for (const statement of body) {
    if (!isNode(statement)) continue
    const sourceValue = sourceOf(statement)
    if (!sourceValue) continue
    addSpecifierSources(
      sources,
      statement,
      sourceValue,
    )
  }

  return sources
}
