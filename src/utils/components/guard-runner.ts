/**
 * Check runner of the `no-component-logic` rule: the per-file state (the `.tsx` module
 *  classification and the collected import sources) lives here, and the rule composes the
 *  five guards as thin one-expression calls. The guard mechanics live in `guard.ts` (body,
 *  hook contract, callback and conditional) and `module.ts` (module statements).
 * @file guard-runner.ts
 */

import type { Rule } from 'eslint'

import type { ImportSources } from './guard-import-types.js'
import type { ComponentRunner } from './guard-runner-types.js'
import {
  checkBlock,
  checkHookContract,
  checkJsxCallback,
  checkJsxPropLogic,
  checkStatement,
  collectImportSources,
  functionIsComponent,
  type FunctionLike,
} from './guard.js'
import { isJsxPropCallbackValue } from './jsx.js'
import { checkModuleStatements, isRouteDefinition } from './module.js'
import { asLooseNode } from './node.js'

/**
 * Creates the runner of the rule module: the module classification and the import sources
 *  of one visited file live here, and the rule binds the guards as thin one-expression
 *  calls.
 * @param context Rule context that reports the findings.
 * @returns The runner with the component, prop and program operations.
 */
export const createComponentRunner = (context: Rule.RuleContext): ComponentRunner => {
  const filename = context.filename.replaceAll('\\', '/')
  const isComponentModule = filename.endsWith('.tsx')
  let importSources: ImportSources = new Map()

  return {
    checkComponent: (node) => {
      if (!isComponentModule) return
      if (isJsxPropCallbackValue(node)) return
      const component = node as FunctionLike
      const isComponent = functionIsComponent(component)
      if (!isComponent) return
      checkBlock({
        body: component.body,
        checkStatement,
        context,
      })
      checkHookContract(
        context,
        component.body,
        importSources,
      )
    },
    checkJsxAttribute: (node) => checkJsxPropLogic(context, node),
    checkJsxCallback: (node) => checkJsxCallback(context, node),
    checkProgram: (program) => {
      const parsed = asLooseNode(program)
      importSources = new Map(collectImportSources(program))
      if (!isComponentModule) return
      if (isRouteDefinition(filename)) return
      checkModuleStatements(context, parsed.body)
    },
  }
}
