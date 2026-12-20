/**
 * Module body guard of the entry (mechanics of `no-entry-inline-logic`): module-level contract
 *  constant name (UPPER_SNAKE), loose variable declarator check, and the guard of each
 *  declaration (non-exported functions and classes with `inlineLogic`, inline types with
 *  `inlineType`) plus the guard of the statement (module boundary, named export with an inline
 *  declaration, or loose declaration). Consumer: the `rules/no-entry-inline-logic.ts` rule
 *  through the original path `utils/declarations/entry.ts`.
 * @file entry-guard.ts
 */

import type { AST, Rule } from 'eslint'

import { isDefined } from '../predicates.js'

import { UPPER_SNAKE } from './entry-constants.js'
import type { ModuleDeclaration, ModuleDeclarator } from './entry-shape.js'

/**
 * Is the declarator a loose variable (not UPPER_SNAKE)?
 * @param declarator Variable declarator whose id name is checked.
 * @returns True when the id is not an UPPER_SNAKE contract name.
 */
const isLooseDeclarator = (declarator: ModuleDeclarator): boolean => (
  declarator.id.type !== 'Identifier'
  || declarator.id.name === undefined
  || !UPPER_SNAKE.test(declarator.id.name)
)

/**
 * Applies the guard to one declaration of the entry module body.
 * @param context ESLint rule context used to report findings.
 * @param declaration Declaration node inspected by the guard.
 * @param exported Whether the symbol is exported from the entry.
 */
const checkEntryDeclaration = (
  context: Rule.RuleContext,
  declaration: ModuleDeclaration,
  exported: boolean,
): void => {
  switch (declaration.type) {
    case 'ClassDeclaration':
    case 'FunctionDeclaration':
      if (!exported) {
        context.report({ messageId: 'inlineLogic', node: declaration })
      }

      return
    case 'TSInterfaceDeclaration':
    case 'TSTypeAliasDeclaration':
      context.report({ messageId: 'inlineType', node: declaration })

      return
    case 'VariableDeclaration':
      for (const declarator of declaration.declarations ?? []) {
        if (isLooseDeclarator(declarator)) {
          context.report({
            messageId: 'looseVariable',
            node: declarator as Rule.Node,
          })
        }
      }

      return
    default:
      return
  }
}

/**
 * Guard of one statement of the entry body: module boundary, named export
 *  with an inline declaration, or loose declaration.
 * @param context ESLint rule context used to report findings.
 * @param statement Top-level statement inspected by the guard.
 */
const checkEntryStatement = (
  context: Rule.RuleContext,
  statement: Rule.Node,
): void => {
  const isModuleBoundary = (
    statement.type === 'ImportDeclaration'
    || statement.type === 'ExportAllDeclaration'
    || statement.type === 'ExportDefaultDeclaration'
  )
  if (isModuleBoundary) {
    return
  }
  const declaration = statement as ModuleDeclaration
  const isNamedExport = statement.type === 'ExportNamedDeclaration'
  if (isNamedExport) {
    const { declaration: inlineDeclaration } = declaration
    const hasInlineDeclaration = (
      isDefined(inlineDeclaration)
    )
    if (hasInlineDeclaration) {
      checkEntryDeclaration(
        context,
        inlineDeclaration,
        true,
      )
    }

    return
  }
  checkEntryDeclaration(
    context,
    declaration,
    false,
  )
}

/**
 * Guard of the whole entry program: every module body statement is checked one by one.
 * @param context ESLint rule context used to report findings.
 * @param program Program node of the visited entry file.
 */
const checkEntryProgram = (context: Rule.RuleContext, program: AST.Program): void => {
  for (const statement of program.body) {
    checkEntryStatement(context, statement as Rule.Node)
  }
}

export { checkEntryProgram, checkEntryStatement }
