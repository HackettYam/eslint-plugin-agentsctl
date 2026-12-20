/**
 * Visitor dispatch of the template-name check of `agentsctl/jsdoc-names`, ported from the
 *  `eslint-plugin-jsdoc` `check-template-names` rule (`handleTypeAliases`): the
 *  declaration kinds and the export wrappers reduce to the used-name scan over one
 *  declaration.
 * @file jsdoc-names-template-dispatch.ts
 */

import { isEquals, isRecord } from '../predicates.js'

import { tagsNamed } from './jsdoc-model-tags.js'
import type {
  TemplateCheckEnv,
  TemplateDeclarationNode,
} from './jsdoc-names-template-types.js'
import {
  checkTemplateTags,
  scanClassMemberComments,
  scanHeritageTypes,
  scanParamsAndReturnsTypes,
} from './jsdoc-names-template-usage.js'

/**
 * Scans the used names of one declaration (the vendor `checkParameters`: the type
 *  parameters seed the set, then the params-and-returns scan or the class-member scan and
 *  the heritage types).
 * @param env Check environment of the block.
 * @param declaration Declaration node the comment attached to.
 * @param checkParamsAndReturns Whether the params and returns tags are scanned.
 */
const checkParameters = (
  env: TemplateCheckEnv,
  declaration: unknown,
  checkParamsAndReturns: boolean,
): void => {
  const usedNames = new Set<string>()
  const looseDeclaration = declaration as TemplateDeclarationNode
  for (const typeParam of looseDeclaration.typeParameters?.params ?? []) {
    usedNames.add(typeParam.name.name)
  }

  const isClassMemberScan = !checkParamsAndReturns && isEquals(looseDeclaration.type, 'ClassDeclaration')
  if (checkParamsAndReturns) {
    scanParamsAndReturnsTypes(env.entry.block, usedNames)
  } else if (isClassMemberScan) {
    scanClassMemberComments(
      env,
      looseDeclaration.body?.body ?? [],
      usedNames,
    )
  }

  scanHeritageTypes(env.entry.block, usedNames)
  checkTemplateTags(
    env,
    tagsNamed(env.entry.block, 'template'),
    usedNames,
  )
}

/**
 * Dispatches the exported declaration of an export wrapper (the vendor inner switch).
 * @param env Check environment of the block.
 * @param declaration Exported declaration node, `undefined` for bare exports.
 */
const dispatchExportedDeclaration = (env: TemplateCheckEnv, declaration: unknown): void => {
  const declarationType = (
    isRecord(declaration)
      ? (declaration as TemplateDeclarationNode).type
      : undefined
  )
  const isTypeAlias = (
    isEquals(declarationType, 'ClassDeclaration')
    || isEquals(declarationType, 'TSInterfaceDeclaration')
    || isEquals(declarationType, 'TSTypeAliasDeclaration')
  )
  if (isTypeAlias) {
    checkParameters(
      env,
      declaration,
      false,
    )

    return
  }

  const isFunctionDeclaration = isEquals(declarationType, 'FunctionDeclaration')
  if (isFunctionDeclaration) {
    checkParameters(
      env,
      declaration,
      true,
    )
  }
}

/**
 * Dispatches the declaration-shaped visitor nodes (the vendor `handleTypeAliases` switch:
 *  the declaration kinds and the export wrappers reduce to `checkParameters`).
 * @param env Check environment of the block.
 */
const handleTypeAliases = (env: TemplateCheckEnv): void => {
  if (!isRecord(env.node)) {
    return
  }

  const { type: nodeType } = env.node as TemplateDeclarationNode
  const isExportWrapper = (
    isEquals(nodeType, 'ExportDefaultDeclaration')
    || isEquals(nodeType, 'ExportNamedDeclaration')
  )
  if (isExportWrapper) {
    dispatchExportedDeclaration(env, (env.node as TemplateDeclarationNode).declaration)

    return
  }

  const isHandledDeclaration = (
    isEquals(nodeType, 'ClassDeclaration')
    || isEquals(nodeType, 'TSInterfaceDeclaration')
    || isEquals(nodeType, 'TSTypeAliasDeclaration')
    || isEquals(nodeType, 'FunctionDeclaration')
  )
  if (isHandledDeclaration) {
    const checkParamsAndReturns = isEquals(nodeType, 'FunctionDeclaration')
    checkParameters(
      env,
      env.node,
      checkParamsAndReturns,
    )
  }
}

export { handleTypeAliases }
