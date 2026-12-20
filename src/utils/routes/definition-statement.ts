/**
 * Checks the statements of the route DEFINITION file in the `route-composition-only` contract:
 *  the `export const Route = createXRoute(...)` declarator (router factory plus checked
 *  config), the import allowlist (router runtime plus the declared pages reach), and the
 *  listener statement dispatch. Path guards live in `definition-paths.ts`, the option
 *  derivation in `definition-options.ts` + `definition-derive.ts` and the config object in
 *  `definition-component.ts`.
 * @file definition-statement.ts
 */

import type { Rule } from 'eslint'

import { isNode, type Node } from '../components/node.js'
import {
  asArray,
  isString,
  isUndefined,
} from '../predicates.js'

import { checkRouteConfig } from './definition-component.js'
import { ROUTE_EXPORT, ROUTE_FACTORY } from './definition-constants.js'
import { pagesImportMarkOf, pagesLabelOf } from './definition-derive.js'

/**
 * Returns the declarator of an exported `const Route = createXRoute(...)`
 *  statement.
 * @param statement Top-level statement inspected for the named `Route` export.
 * @returns The `Route` declarator node, or `undefined` when the statement is not
 *  that export.
 */
const routeDeclaratorOf = (statement: Node): Node | undefined => {
  const isNamedExport = statement.type === 'ExportNamedDeclaration'
  if (!isNamedExport) return undefined
  const { declaration } = statement
  const isConstExport = isNode(declaration) && declaration.type === 'VariableDeclaration'
  if (!isConstExport) return undefined
  const [declarator] = asArray(declaration.declarations)
  if (!isNode(declarator)) return undefined
  const { id } = declarator
  const isRouteBinding = isNode(id) && id.type === 'Identifier' && id.name === ROUTE_EXPORT

  return isRouteBinding ? declarator : undefined
}

/**
 * Reads the factory name from the callee chain of a route creation call.
 * @param call Call expression whose callee chain is walked to the factory
 *  identifier.
 * @returns Factory name found in the callee chain, or `null` when no identifier
 *  names it.
 */
const factoryNameOf = (call: Node): string | null => {
  const { callee } = call
  const isFactoryId = isNode(callee) && callee.type === 'Identifier'
  if (isFactoryId) {
    const { name } = callee
    const isNamedFactory = isString(name)

    return isNamedFactory ? name : null
  }
  const isNestedCall = isNode(callee) && callee.type === 'CallExpression'
  if (!isNestedCall) return null

  return factoryNameOf(callee)
}

/**
 * Checks that the `Route` declarator calls a router factory with an inspected
 *  config object.
 * @param context Rule context used to report non-factory initializers and config
 *  entries.
 * @param declarator Variable declarator initialized by the route factory call.
 */
function checkRouteDeclarator(context: Rule.RuleContext, declarator: Node): void {
  const { init } = declarator
  const isCallInit = isNode(init) && init.type === 'CallExpression'
  const isFactoryCall = isCallInit && ROUTE_FACTORY.test(factoryNameOf(init) ?? '')
  if (!isFactoryCall) {
    context.report({
      data: { pages: pagesLabelOf(context) },
      messageId: 'statement',
      node: declarator,
    })

    return
  }
  const args = asArray(init.arguments)
  const config = args.at(-1)
  const isObjectConfig = isNode(config) && config.type === 'ObjectExpression'
  if (!isObjectConfig) return
  checkRouteConfig(context, config)
}

/**
 * Requires the import source to match the router-or-pages allowlist derived
 *  from the declared directories.
 * @param context Rule context used to report imports outside the allowlist and
 *  to read the directory options.
 * @param statement Import declaration whose source literal is inspected.
 */
function checkRouteImport(context: Rule.RuleContext, statement: Node): void {
  const { source } = statement
  const isPlainSource = isNode(source) && source.type === 'Literal'
  if (!isPlainSource) {
    context.report({
      data: { pages: pagesLabelOf(context) },
      messageId: 'routeImport',
      node: statement,
    })

    return
  }
  const { value } = source
  const isAllowedImport = isString(value) && pagesImportMarkOf(context).test(value)
  if (isAllowedImport) return
  context.report({
    data: { pages: pagesLabelOf(context) },
    messageId: 'routeImport',
    node: source,
  })
}

/**
 * Dispatches each top-level statement as an allowed import or a `Route` export.
 * @param context Rule context used to report statements outside the route
 *  contract.
 * @param statement Program statement classified as import, declarator or
 *  violation.
 */
export function checkRouteFileStatement(context: Rule.RuleContext, statement: Node): void {
  const isImport = statement.type === 'ImportDeclaration'
  if (isImport) {
    checkRouteImport(context, statement)

    return
  }
  const declarator = routeDeclaratorOf(statement)
  const isOutOfContract = isUndefined(declarator)
  if (isOutOfContract) {
    context.report({
      data: { pages: pagesLabelOf(context) },
      messageId: 'statement',
      node: statement,
    })

    return
  }
  checkRouteDeclarator(context, declarator)
}
