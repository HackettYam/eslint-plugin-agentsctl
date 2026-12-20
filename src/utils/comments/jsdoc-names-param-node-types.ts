/**
 * AST node types of the `agentsctl/jsdoc-names` parameter family: the loose parameter-node
 *  shape the extraction reads (estree plus TS extensions) and the nested-resolver signature
 *  the recursive extraction passes down.
 * @file jsdoc-names-param-node-types.ts
 */

import type { ParamNameInfo } from './jsdoc-names-param-types.js'

/** Loose AST parameter node shape the extraction reads (estree plus TS extensions). */
export type LooseParamNode = {
  argument?: LooseParamNode | undefined,
  computed?: boolean | undefined,
  declare?: boolean | undefined,
  elements?: Array<LooseParamNode | null> | undefined,
  key?: LooseParamNode | undefined,
  left?: LooseParamNode | undefined,

  /** Literal key value (estree `Literal.value`, the raw fallback of the key switch). */
  literalValue?: string | number | bigint | boolean | null | RegExp | undefined,
  members?: LooseParamNode[] | undefined,
  name?: string | undefined,
  optional?: boolean | undefined,
  parameter?: LooseParamNode | undefined,
  params?: LooseParamNode[] | undefined,
  properties?: LooseParamNode[] | undefined,
  raw?: string | undefined,
  right?: LooseParamNode | undefined,
  type: string,
  typeAnnotation?: { typeAnnotation?: LooseParamNode | undefined } | undefined,
  value?: LooseParamNode | undefined,
}

/**
 * Nested resolver of the parameter-name extraction: the recursive `getParamName` the shape
 *  resolvers receive, so the family stays cycle-free.
 */
export type NestedResolver = (
  param: LooseParamNode,
  isProperty: boolean,
) => ParamNameInfo
