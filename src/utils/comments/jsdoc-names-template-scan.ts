/**
 * Type scanning of the template-name check of `agentsctl/jsdoc-names`, ported from the
 *  `eslint-plugin-jsdoc` `check-template-names` rule: the used-name collection over a
 *  parsed type (the vendor `checkForUsedTypes` traverse with the computed-property
 *  parser). The GCC template-name parsing lives in `jsdoc-names-template-paths.ts`.
 * @file jsdoc-names-template-scan.ts
 */

import {
  parse as parseType,
  traverse,
} from '@es-joy/jsdoccomment'
import { parse } from 'espree'

import { isEquals, isRecord } from '../predicates.js'

import type { LoosePrattNode } from './jsdoc-names-template-types.js'

/**
 * Adds one traversed pratt node into the used-name set (the vendor traverse callback: the
 *  name nodes add their value and the unquoted property-bracket indexes add theirs).
 * @param nde Pratt node the traversal visits.
 * @param parentNode Parent pratt node of the visit.
 * @param usedNames Used-name set the scan adds into.
 */
const collectNameNode = (
  nde: unknown,
  parentNode: unknown,
  usedNames: Set<string>,
): void => {
  const looseNode = nde as LoosePrattNode
  if (isEquals(looseNode.type, 'JsdocTypeName')) {
    usedNames.add(looseNode.value)

    return
  }

  const parentNodeShape = (
    isRecord(parentNode)
      ? (parentNode as { pathType: string, type: string })
      : undefined
  )
  const isBracketIndex = (
    isEquals(looseNode.type, 'JsdocTypeProperty')
    && isEquals(parentNodeShape?.type, 'JsdocTypeNamePath')
    && isEquals(parentNodeShape?.pathType, 'property-brackets')
    && !looseNode.meta?.quote
  )
  if (isBracketIndex) {
    usedNames.add(looseNode.value)
  }
}

/**
 * Collects the names a potential type uses (the vendor `checkForUsedTypes` body: the
 *  TypeScript-mode type parse and the traverse over the name nodes and the unquoted
 *  property-bracket indexes, parse failures skipped).
 * @param potentialType Type text of a tag.
 * @param usedNames Used-name set the scan adds into.
 */
export const collectUsedTypeNames = (
  potentialType: string,
  usedNames: Set<string>,
): void => {
  let parsedType: unknown
  try {
    parsedType = parseType(potentialType, 'typescript', {
      computedPropertyParser: parse,
    })
  } catch {
    return
  }

  traverse(
    parsedType as never,
    (nde: unknown, parentNode: unknown) => {
      collectNameNode(
        nde,
        parentNode,
        usedNames,
      )
    },
  )
}
