/**
 * Walker state for `no-raw-predicates`: rule options, the state shape (context plus shadow
 *  check plus texter plus the declared predicate barrel) and its assembly from the
 *  RuleContext (ignored files yield `null`).
 * @file walk-state.ts
 */

import type { Rule } from 'eslint'

import { globToRegExp } from '../glob-to-regexp.js'
import { isIgnoredFile } from '../repo-paths.js'

import { needsParens, type TextOf } from './operands.js'
import { collectLocalNames } from './shadowing.js'
import type {
  NoRawPredicatesOptions,
  WalkerState,
} from './walk-state-types.js'

const textOf = (context: Rule.RuleContext): TextOf => (node: Rule.Node) => {
  const source = context.sourceCode.getText(node)
  if (!needsParens(node)) return source

  return `(${source})`
}

/**
 * Builds the walker state the rule uses from the current rule context.
 * @param context Rule context that supplies options, filename and source text.
 * @returns Walker state for active files, or `null` when the file is ignored.
 */
export const stateOf = (context: Rule.RuleContext): WalkerState | null => {
  const options = (context.options[0] ?? {}) as NoRawPredicatesOptions
  const patterns = (options.ignoreFilePatterns ?? []).map(globToRegExp)
  if (isIgnoredFile(context.filename, patterns)) return null
  const localNames = collectLocalNames(context)

  return {
    barrel: options.predicateBarrel ?? null,
    context,
    isShadowed: (suggestion) => localNames.has(suggestion.util),
    text: textOf(context),
  }
}

export type { WalkerState }
