/**
 * Parameter-name types of the `agentsctl/jsdoc-names` check: the flattened destructured-root
 *  shape and the parameter-name info union the vendor `jsdocUtils` machinery produces for
 *  every function parameter (plain names, rest markers, destructured roots and nested
 *  property paths).
 * @file jsdoc-names-param-types.ts
 */

/** Flattened destructured-root info (the vendor `FlattendRootInfo`). */
export type FlattenRootInfo = {
  /** Whether any nested property is a rest property (`...props`). */
  hasPropertyRest: boolean,

  /** Whether any nested element is a rest element. */
  hasRestElement: boolean,

  /** Flattened property names with the root path prefixes. */
  names: string[],

  /** Per-name rest-property markers, in flattened order. */
  rests: boolean[],
}

/** Common parameter-name info: a plain name with its rest markers (vendor `ParamCommon`). */
export type ParamCommon = {
  /** Whether the name is a rest property (documented via `...name`). */
  isRestProperty?: boolean | undefined,

  /** Parameter name, or the array index for destructured array elements. */
  name?: string | number | Array<string | undefined> | undefined,

  /** Whether the parameter is a rest element (`...name`). */
  restElement?: boolean | undefined,
}

/** Destructured-root parameter info (the vendor flattening result plus the annotation). */
export type FlattenedParam = [
  string | undefined,
  FlattenRootInfo & {
    /** Parameter name from a type annotation (`@param name {Object}`). */
    annotationParamName?: string | undefined,
  },
]

/** Nested property-path parameter info (the vendor `NestedParamInfo`). */
export type NestedParam = [string | undefined, string[] | ParamNameInfo[]]

/** One parameter-name entry the extraction produces (the vendor `ParamNameInfo`). */
export type ParamNameInfo = string | ParamCommon | FlattenedParam | NestedParam | undefined
