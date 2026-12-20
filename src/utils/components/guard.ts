/**
 * Publish the render-only component guard surface: statement dispatch, block dispatch and JSX
 *  callback checks.
 * @file guard.ts
 */

export {
  checkBlock,
  checkJsxCallback,
  checkStatement,
} from './guard-flow.js'

export { collectImportSources } from './guard-imports.js'

export { checkHookContract } from './guard-hooks.js'

export { checkJsxPropLogic } from './guard-prop-logic.js'

export { functionIsComponent } from './guard-name.js'

export type { FunctionLike } from './guard-types.js'
