/**
 * Actual documented-name collectors of the destructured-root validation of
 *  `agentsctl/jsdoc-names`, ported from the `eslint-plugin-jsdoc` `check-param-names` rule:
 *  the documented param names and type expressions in block order.
 * @file jsdoc-names-param-actual.ts
 */

import type { ParamCheckEnv } from './jsdoc-names-param-check-types.js'

/**
 * Collects the documented param names, trimmed, in block order.
 * @param env Check environment of the block.
 * @returns The documented param names.
 */
const collectActualNames = (env: ParamCheckEnv): string[] => {
  return env.paramTags.map(([, paramTag]) => {
    return paramTag.name.trim()
  })
}

/**
 * Collects the documented param type expressions, in block order.
 * @param env Check environment of the block.
 * @returns The documented param types.
 */
const collectActualTypes = (env: ParamCheckEnv): string[] => {
  return env.paramTags.map(([, paramTag]) => {
    return paramTag.type
  })
}

export { collectActualNames, collectActualTypes }
