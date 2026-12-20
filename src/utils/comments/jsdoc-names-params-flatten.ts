/**
 * Flattening of destructured parameter roots for the `agentsctl/jsdoc-names` check, ported
 *  verbatim from the `eslint-plugin-jsdoc` utils: the nested property-name reduction with
 *  rest markers, computed per entry and folded in encounter order (the vendor
 *  `flattenRoots`). The recursion flows through the flatten function itself, so the module
 *  stays free of forward references.
 * @file jsdoc-names-params-flatten.ts
 */

import {
  isNumber,
  isRecord,
  isString,
} from '../predicates.js'

import type {
  FlattenedParam,
  FlattenRootInfo,
  NestedParam,
  ParamCommon,
  ParamNameInfo,
} from './jsdoc-names-param-types.js'

/**
 * Renders the plain name of a rest/property entry: plain names stringify directly and the
 *  destructured-rest element lists join on commas (the vendor `String(cur.name)` over the
 *  union, with the undefined gap rendered empty).
 * @param entry Object entry whose name is rendered.
 * @returns The rendered name of the entry with its list gaps joined on commas.
 */
const renderCommonName = (entry: ParamCommon): string => {
  const { name } = entry
  if (isString(name)) {
    return name
  }

  if (isNumber(name)) {
    return String(name)
  }

  return (
    Array.isArray(name)
      ? name.map((element) => {
        return element ?? ''
      }).join(',')
      : ''
  )
}

/**
 * Flattens one array entry (the vendor `Array.isArray(cur)` branch): the entry name roots
 *  the nested names, which are either the raw nested array or the already flattened info.
 * @param entry Array entry (flattened-root pair or nested-path pair).
 * @param root Root path prefix of the current nesting level.
 * @param flatten Recursion point of the flattening.
 * @returns The flattened info of the entry.
 */
const flattenArrayEntry = (
  entry: FlattenedParam | NestedParam,
  root: string,
  flatten: (params: ParamNameInfo[], nestedRoot: string) => FlattenRootInfo,
): FlattenRootInfo => {
  const [entryName, nested] = entry
  const nestedRoot = root ? `${root}.${entryName}` : (entryName ?? '')
  const nestedNames: ParamNameInfo[] = Array.isArray(nested) ? nested : nested.names
  const nestedHasRestElement = Array.isArray(nested) ? false : nested.hasRestElement
  const nestedHasPropertyRest = Array.isArray(nested) ? false : nested.hasPropertyRest
  const flattened = flatten(nestedNames, nestedRoot)

  return {
    hasPropertyRest: nestedHasPropertyRest || flattened.hasPropertyRest,
    hasRestElement: nestedHasRestElement || flattened.hasRestElement,
    names: [nestedRoot, ...flattened.names].filter(Boolean),
    rests: [false, ...flattened.rests],
  }
}

/**
 * Flattens one rest/property object entry (the vendor object branch): the prefixed name
 *  with its rest-property marker.
 * @param entry Object entry with its name and rest markers.
 * @param root Root path prefix of the current nesting level.
 * @returns The flattened info of the entry.
 */
const flattenObjectEntry = (entry: ParamCommon, root: string): FlattenRootInfo => {
  const isRestProperty = Boolean(entry.isRestProperty)
  const entryName = root ? `${root}.${renderCommonName(entry)}` : renderCommonName(entry)

  return {
    hasPropertyRest: isRestProperty,
    hasRestElement: Boolean(entry.restElement),
    names: [entryName],
    rests: [isRestProperty],
  }
}

/**
 * Flattens one parameter-name entry into its names and rest markers (the vendor reduce
 *  callback, split per entry shape).
 * @param entry Parameter-name entry of the current level.
 * @param root Root path prefix of the current nesting level.
 * @param flatten Recursion point of the flattening.
 * @returns The flattened info of the entry.
 */
const flattenEntry = (
  entry: ParamNameInfo,
  root: string,
  flatten: (params: ParamNameInfo[], nestedRoot: string) => FlattenRootInfo,
): FlattenRootInfo => {
  if (Array.isArray(entry)) {
    return flattenArrayEntry(
      entry,
      root,
      flatten,
    )
  }

  const isObjectEntry = isRecord(entry)
  if (isObjectEntry) {
    return flattenObjectEntry(entry, root)
  }

  const isStringEntry = typeof entry !== 'undefined'
  if (!isStringEntry) {
    return {
      hasPropertyRest: false,
      hasRestElement: false,
      names: [],
      rests: [],
    }
  }

  return {
    hasPropertyRest: false,
    hasRestElement: false,
    names: [root ? `${root}.${entry}` : entry],
    rests: [false],
  }
}

/**
 * Given a nested array of property names, reduces them to a single array, appending the root
 *  element name along the way when present (the vendor `flattenRoots`).
 * @param params Nested parameter-name info array.
 * @param root Root path prefix of the current nesting level.
 * @returns Flattened names with the rest-property markers.
 */
export const flattenRoots = (params: ParamNameInfo[], root = ''): FlattenRootInfo => {
  const entries = params.map((entry) => {
    return flattenEntry(
      entry,
      root,
      flattenRoots,
    )
  })

  return {
    hasPropertyRest: entries.some((entry) => {
      return entry.hasPropertyRest
    }),
    hasRestElement: entries.some((entry) => {
      return entry.hasRestElement
    }),
    names: entries.flatMap((entry) => {
      return entry.names
    }),
    rests: entries.flatMap((entry) => {
      return entry.rests
    }),
  }
}
