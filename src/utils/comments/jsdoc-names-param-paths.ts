/**
 * Deep path validation for the `@param` family of `agentsctl/jsdoc-names`, ported from the
 *  `eslint-plugin-jsdoc` `check-param-names` rule (`validateParameterNamesDeep`): each
 *  dotted `@param` path must follow a real parameter whose root name matches the path root.
 * @file jsdoc-names-param-paths.ts
 */

import { MESSAGE_IDS } from './jsdoc-names-constants.js'
import type { DeepPathWalkInput } from './jsdoc-names-deep-types.js'
import { walkDeepPaths } from './jsdoc-names-deep-walk.js'
import { getJsdocTagsDeep } from './jsdoc-names-deep.js'
import type { ParamCheckEnv } from './jsdoc-names-param-check-types.js'

/**
 * Reports the deep findings over the `@param` tags whose names are nested paths: each
 *  dotted path must follow a real parameter with the matching root (the vendor
 *  `validateParameterNamesDeep`, which the tag loop calls when it passed and the house
 *  default `checkDestructured: true` keeps live).
 * @param env Check environment of the block.
 */
export const validateParamPathsDeep = (env: ParamCheckEnv): void => {
  const walkInput: DeepPathWalkInput = {
    context: env.context,
    deepTags: getJsdocTagsDeep(env.entry.block, 'param'),
    entry: env.entry,
    messageIdBeforeReal: MESSAGE_IDS.paramPathBeforeReal,
    messageIdRootMismatch: MESSAGE_IDS.paramPathRootMismatch,
    tagName: 'param',
  }

  walkDeepPaths(walkInput)
}
