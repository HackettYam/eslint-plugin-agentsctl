/**
 * Template-tag validation of the template-name check of `agentsctl/jsdoc-names`, ported
 *  from the `eslint-plugin-jsdoc` `check-template-names` rule: the used-name scans over
 *  the connected tags and the unused-template report.
 * @file jsdoc-names-template-usage.ts
 */

import {
  getJSDocComment,
  parseComment,
  type JsdocBlockWithInline,
} from '@es-joy/jsdoccomment'
import type { Spec } from 'comment-parser'

import { JSDOC_PARSER_SETTINGS } from './jsdoc-model-constants.js'
import { reportJsdocFinding } from './jsdoc-model-fix-report.js'
import { preferredTagNameFor, tagsNamed } from './jsdoc-model-tags.js'
import { MESSAGE_IDS } from './jsdoc-names-constants.js'
import { HERITAGE_TAG_NAMES } from './jsdoc-names-template-constants.js'
import {
  getClosureTemplateTagDefaults,
  parseClosureTemplateTag,
} from './jsdoc-names-template-paths.js'
import { collectUsedTypeNames } from './jsdoc-names-template-scan.js'
import type {
  TemplateCheckEnv,
  UnusedReportInput,
} from './jsdoc-names-template-types.js'

/**
 * Reports the template names no connected tag used (the vendor `checkTemplateTags`
 *  report: one finding per unused name, anchored at the template tag).
 * @param input Unused report input bundle.
 */
const reportUnusedTemplateNames = (input: UnusedReportInput): void => {
  const {
    env,
    tagName,
    templateTags,
    usedNames,
  } = input
  for (const tag of templateTags) {
    const names = parseClosureTemplateTag(tag)
    for (const name of names) {
      if (usedNames.has(name)) {
        continue
      }

      reportJsdocFinding(env.context, env.entry, {
        data: {
          name,
          tagName,
        },
        jsdocLoc: tag,
        messageId: MESSAGE_IDS.templateNotInUse,
      })
    }
  }
}

/**
 * Runs the template-in-use validation (the vendor `checkTemplateTags`: the constraint and
 *  default types of the templates may use other template names, then the unused names
 *  report).
 * @param env Check environment of the block.
 * @param templateTags Template tags of the block.
 * @param usedNames Names the connected tags used.
 */
const checkTemplateTags = (
  env: TemplateCheckEnv,
  templateTags: Spec[],
  usedNames: Set<string>,
): void => {
  for (const tag of templateTags) {
    collectUsedTypeNames(tag.type, usedNames)
    for (const defaultType of getClosureTemplateTagDefaults(tag)) {
      collectUsedTypeNames(defaultType, usedNames)
    }
  }

  reportUnusedTemplateNames({
    env,
    tagName: 'template',
    templateTags,
    usedNames,
  })
}

/**
 * Adds the parameter and returns types of a block into the used-name set (the vendor
 *  `checkParamsAndReturnsTags` body over the given block).
 * @param block Parsed block whose param and returns types are scanned.
 * @param usedNames Names the connected tags used.
 */
const scanParamsAndReturnsTypes = (
  block: JsdocBlockWithInline,
  usedNames: Set<string>,
): void => {
  for (const tagName of [
    'param',
    'returns',
  ]) {
    for (const tag of tagsNamed(block, preferredTagNameFor(tagName))) {
      collectUsedTypeNames(tag.type, usedNames)
    }
  }
}

/**
 * Scans the heritage tag types of the outer block (the vendor heritage loop: the class and
 *  interface heritage clauses may consume template names).
 * @param block Parsed block whose heritage tags are scanned.
 * @param usedNames Names the connected tags used.
 */
const scanHeritageTypes = (block: JsdocBlockWithInline, usedNames: Set<string>): void => {
  for (const heritageTagName of HERITAGE_TAG_NAMES) {
    for (const heritageTag of tagsNamed(block, heritageTagName)) {
      collectUsedTypeNames(heritageTag.type, usedNames)
    }
  }
}

/**
 * Scans the class members' inner comments into the used-name set (the vendor
 *  ClassDeclaration branch: each member's JSDoc contributes param, returns and type tags).
 * @param env Check environment of the block.
 * @param members Class body member nodes.
 * @param usedNames Names the connected tags used.
 */
const scanClassMemberComments = (
  env: TemplateCheckEnv,
  members: unknown[],
  usedNames: Set<string>,
): void => {
  for (const member of members) {
    const comment = getJSDocComment(
      env.context.sourceCode as never,
      member as never,
      JSDOC_PARSER_SETTINGS,
    )
    if (!comment) {
      continue
    }

    const innerBlock = parseComment(comment, '')
    scanParamsAndReturnsTypes(innerBlock, usedNames)
  }
}

export {
  checkTemplateTags,
  scanClassMemberComments,
  scanHeritageTypes,
  scanParamsAndReturnsTypes,
}
