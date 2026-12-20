/**
 * Rule runner of the definition cap (`rules/max-definitions-per-file`): the module census
 *  runs over the program body and the FIRST definition beyond the cap reports with the file
 *  total. The census lives in `census.ts`.
 * @file census-check.ts
 */

import type { Rule } from 'eslint'

import { asLooseNode } from '../components/node.js'
import { asArray, isUndefined } from '../predicates.js'

import { DEFAULT_MAX_DEFINITIONS } from './census-constants.js'
import { countModuleDefinitions } from './census.js'
import type { MaxDefinitionsPerFileOptions } from './max-definitions-options.js'

/**
 * Reports the first definition beyond the cap with the file total: the surplus definitions
 *  spread to the dedicated family files instead of trimming content.
 * @param context Rule context that reports the findings.
 * @param program Program node whose module body is censused.
 */
export const reportDefinitionExcess = (
  context: Rule.RuleContext,
  program: unknown,
): void => {
  const options = (context.options[0] ?? {}) as MaxDefinitionsPerFileOptions
  const max = options.max ?? DEFAULT_MAX_DEFINITIONS
  const definitions = countModuleDefinitions(asArray(asLooseNode(program).body))
  const surplus = definitions.slice(max)
  const [first] = surplus
  const isUnderLimit = isUndefined(first)
  if (isUnderLimit) return
  context.report({
    data: { count: definitions.length, max },
    messageId: 'excess',
    node: first,
  })
}
