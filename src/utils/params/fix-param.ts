/**
 * Rewrites a destructured param into a body declaration while keeping the identifier,
 *  annotation and default in the signature.
 * @file fix-param.ts
 */

import type { Rule } from 'eslint'

import {
  asRanged,
  isNode,
  type Node,
} from '../components/node.js'

import type { DestructuredParam } from './destructured-types.js'
import type { ParamRewrite } from './fix-param-types.js'
import { paramNameOf } from './param-name.js'

/**
 * Slices the source text of a node using its range.
 * @param context Rule context providing the source text.
 * @param node Node whose source range is sliced.
 * @returns Exact source text of the node.
 */
const textOf = (context: Rule.RuleContext, node: Node): string => {
  const { sourceCode } = context
  const { range } = asRanged(node)

  return sourceCode.text.slice(range[0], range[1])
}

/**
 * Reads the pattern text without its type annotation, turning `{ a }: P` into `{ a }`.
 * @param context Rule context providing the source text.
 * @param pattern Pattern node whose annotation is trimmed away.
 * @returns Pattern source text without the annotation.
 */
const patternTextOf = (context: Rule.RuleContext, pattern: Node): string => {
  const { typeAnnotation: annotation } = pattern
  const { range } = asRanged(pattern)
  const end = isNode(annotation) ? asRanged(annotation).range[0] : range[1]

  return context.sourceCode.text.slice(range[0], end).trimEnd()
}

/**
 * Builds the new signature text by combining the identifier with the original annotation and
 *  default.
 * @param context Rule context providing the source text.
 * @param entry Destructured param holding the pattern and the original param.
 * @param name Identifier chosen to replace the destructured pattern.
 * @returns Signature text for the param with annotation and default preserved.
 */
const replacementOf = (
  context: Rule.RuleContext,
  entry: DestructuredParam,
  name: string,
): string => {
  const { param, pattern } = entry
  const { typeAnnotation: annotation } = pattern
  const annotationText = isNode(annotation) ? textOf(context, annotation) : ''
  const { right } = param
  const isDefault = param.type === 'AssignmentPattern'
  const defaultText = isDefault && isNode(right) ? ` = ${textOf(context, right)}` : ''

  return `${name}${annotationText}${defaultText}`
}

/**
 * Builds the complete rewrite of one destructured parameter.
 * @param context Rule context that provides the source text slices.
 * @param entry Destructured parameter with its pattern and original node.
 * @param taken Names already bound that the chosen identifier must avoid.
 * @returns Declaration text, replaced signature range and rewritten parameter text.
 */
export const rewriteOf = (
  context: Rule.RuleContext,
  entry: DestructuredParam,
  taken: Set<string>,
): ParamRewrite => {
  const name = paramNameOf(entry.pattern, taken)
  taken.add(name)
  const declaration = `const ${patternTextOf(context, entry.pattern)} = ${name}`
  const { range } = asRanged(entry.param)

  return {
    declaration,
    range: [range[0], range[1]],
    replacement: replacementOf(
      context,
      entry,
      name,
    ),
  }
}

export type { ParamRewrite }
