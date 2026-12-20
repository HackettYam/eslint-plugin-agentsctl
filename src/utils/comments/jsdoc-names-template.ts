/**
 * Template-name check of `agentsctl/jsdoc-names`, ported from the
 *  `eslint-plugin-jsdoc` `check-template-names` rule at the frozen TypeScript parser
 *  mode: the callback/function branch, the single-typedef branch and the declaration
 *  dispatch (the used-name scans and the unused-template report live in the
 *  `jsdoc-names-template-usage` and `jsdoc-names-template-dispatch` modules).
 * @file jsdoc-names-template.ts
 */

import type { Rule } from 'eslint'

import { isEquals, isGreaterThan } from '../predicates.js'

import {
  preferredTagNameFor,
  tagsNamed,
} from './jsdoc-model-tags.js'
import type { JsdocEntry } from './jsdoc-model-types.js'
import { handleTypeAliases } from './jsdoc-names-template-dispatch.js'
import { collectUsedTypeNames } from './jsdoc-names-template-scan.js'
import type { TemplateCheckEnv } from './jsdoc-names-template-types.js'
import {
  checkTemplateTags,
  scanParamsAndReturnsTypes,
} from './jsdoc-names-template-usage.js'

/**
 * Runs the callback and function branch of the check (the vendor entry branch: the
 *  `@callback` and `@function` tags scan the block params and returns and validate the
 *  templates).
 * @param env Check environment of the block.
 * @returns True when the branch handled the block.
 */
const runCallbackFunctionBranch = (env: TemplateCheckEnv): boolean => {
  const hasCallbackOrFunction = (
    isGreaterThan(tagsNamed(env.entry.block, 'callback').length, 0)
    || isGreaterThan(tagsNamed(env.entry.block, 'function').length, 0)
  )
  if (!hasCallbackOrFunction) {
    return false
  }

  const usedNames = new Set<string>()
  scanParamsAndReturnsTypes(env.entry.block, usedNames)
  checkTemplateTags(
    env,
    tagsNamed(env.entry.block, 'template'),
    usedNames,
  )

  return true
}

/**
 * Runs the single-typedef branch of the check (the vendor typedef branch: the typedef and
 *  property tag types seed the used-name set and validate the templates).
 * @param env Check environment of the block.
 * @returns True when the branch handled the block.
 */
const runTypedefBranch = (env: TemplateCheckEnv): boolean => {
  const typedefTags = tagsNamed(env.entry.block, 'typedef')
  if (!isEquals(typedefTags.length, 1)) {
    return false
  }

  const usedNames = new Set<string>()
  const typedefTag = typedefTags.at(0)
  if (typedefTag) {
    collectUsedTypeNames(typedefTag.type, usedNames)
  }
  for (const propertyTag of tagsNamed(env.entry.block, preferredTagNameFor('property'))) {
    collectUsedTypeNames(propertyTag.type, usedNames)
  }

  checkTemplateTags(
    env,
    tagsNamed(env.entry.block, 'template'),
    usedNames,
  )

  return true
}

/**
 * Runs the template-name checks over one parsed entry (the vendor `check-template-names`
 *  body: the callback/function branch, the typedef branch and the type-alias dispatch).
 * @param entry Parsed entry the checks run over.
 * @param node Visitor node the comment attached to, `null` for the unclaimed tail.
 * @param context Rule context that reports the findings.
 */
export const runTemplateCheck = (
  entry: JsdocEntry,
  node: unknown,
  context: Rule.RuleContext,
): void => {
  const env: TemplateCheckEnv = {
    context,
    entry,
    node,
  }

  const handledByCallback = runCallbackFunctionBranch(env)
  if (handledByCallback) {
    return
  }

  const handledByTypedef = runTypedefBranch(env)
  if (handledByTypedef) {
    return
  }

  handleTypeAliases(env)
}
