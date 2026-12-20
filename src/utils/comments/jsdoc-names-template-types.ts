/**
 * Types of the template-name check of `agentsctl/jsdoc-names` (the
 *  `eslint-plugin-jsdoc` `check-template-names` port): the execution environment of the
 *  template scan and the loose node shapes the walk reads.
 * @file jsdoc-names-template-types.ts
 */

import type { Spec } from 'comment-parser'
import type { Rule } from 'eslint'

import type { JsdocEntry } from './jsdoc-model-types.js'

/** Loose pratt-parser node the used-name walk visits (the pratt `NameResult` fields). */
export type LoosePrattNode = {
  /** Pratt metadata of property nodes (the quoted-index probe reads it). */
  meta?: { quote: string | undefined } | undefined,

  /** Pratt node type (`JsdocTypeName`, `JsdocTypeProperty`, ...). */
  type: string,

  /** Name value the type nodes carry. */
  value: string,
}

/** Name/default parts of one template name entry (the vendor name and default regexes). */
export type TemplateEntryParts = {
  /** Default type of the entry, empty when the entry carries none. */
  defaultType: string,

  /** Entry name with the default clause stripped. */
  name: string,
}

/** Execution environment of the template-name validation over one block. */
export type TemplateCheckEnv = {
  /** Rule context that reports the findings. */
  context: Rule.RuleContext,

  /** Parsed entry the checks run over. */
  entry: JsdocEntry,

  /** Visitor node the comment attached to, `null` for the unclaimed tail. */
  node: unknown,
}

/** Unused-template report input bundle (the vendor report arguments). */
export type UnusedReportInput = {
  /** Check environment of the block. */
  env: TemplateCheckEnv,

  /** Canonical template tag name of the messages. */
  tagName: string,

  /** Template tags of the block. */
  templateTags: Spec[],

  /** Names the connected tags used. */
  usedNames: Set<string>,
}

/** Loose view of a declaration node the dispatch reads (the vendor switch shapes). */
export type TemplateDeclarationNode = {
  /** Body of the class declarations (the class-member scan reads its members). */
  body?: { body: unknown[] } | undefined,

  /** Exported declaration of the export wrappers, `undefined` for bare exports. */
  declaration?: unknown,

  /** Node type of the declaration (`ClassDeclaration`, `FunctionDeclaration`, ...). */
  type: string,

  /** Type parameters of the declaration (their names seed the used-name set). */
  typeParameters?: { params: Array<{ name: { name: string } }> } | undefined,
}
