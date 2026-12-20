/**
 * Relocation moves of the property relocation fixer of the tag-name check of
 *  `agentsctl/jsdoc-names`, ported from the `eslint-plugin-jsdoc` `check-tag-names` rule:
 *  the strip line sets and the move scan over the object properties.
 * @file jsdoc-names-tag-relocate-moves.ts
 */

import type { JsdocTagWithInline } from '@es-joy/jsdoccomment'
import { stringify } from 'comment-parser'

import { isDefined, isRecord } from '../predicates.js'

import type { JsdocEntry } from './jsdoc-model-types.js'
import {
  commentHasText,
  getPropertyTagDescription,
} from './jsdoc-names-tag-relocate-read.js'
import type {
  PropertyTagMove,
  RelocationMoveScanInput,
  RelocationOutcome,
  StripLineSets,
} from './jsdoc-names-tag-relocate-types.js'
import { propertyHasJsdoc } from './jsdoc-names-tag-relocation.js'

/**
 * Builds the line sets of the tag strip (the vendor `stripPropertyTags` sets: described
 *  tags clear their first line, undescribed tags drop every line before the next tag or
 *  end token).
 * @param tags Property tags of the block.
 * @returns The cleared and dropped line sets.
 */
const buildStripLineSets = (tags: JsdocTagWithInline[]): StripLineSets => {
  const clearTagLine = new Set<number>()
  const dropLines = new Set<number>()
  for (const tag of tags) {
    if (tag.description.trim()) {
      clearTagLine.add(tag.source.at(0)?.number ?? 0)

      continue
    }

    for (const src of tag.source) {
      if (src.tokens.end && !src.tokens.tag) {
        break
      }

      dropLines.add(src.number)
    }
  }

  return {
    clearTagLine,
    dropLines,
  }
}

/**
 * Scans one property tag for its description move (the vendor per-tag body: the tag must
 *  carry a description, match an object property without its own JSDoc and a fresh name).
 * @param input Move scan input bundle.
 * @param moves Moves collected so far.
 * @param seenNames Property names already moved onto.
 * @returns True when the tag can move (the move appended), `false` when the scan fails.
 */
const scanOneRelocationMove = (
  input: RelocationMoveScanInput,
  moves: PropertyTagMove[],
  seenNames: Set<string>,
): boolean => {
  const tag = input.tags.at(moves.length)
  const hasTag = isDefined(tag)
  if (!hasTag) {
    return false
  }

  const description = getPropertyTagDescription(tag)
  const prop = input.properties.get(tag.name)
  const isBlocked = (
    !description
    || !isRecord(prop)
    || propertyHasJsdoc(input.sourceCode, prop)
    || seenNames.has(tag.name)
  )
  if (isBlocked) {
    return false
  }

  seenNames.add(tag.name)
  moves.push({
    description,
    prop,
    tag,
  })

  return true
}

/**
 * Scans the property tags for the description moves (the vendor move scan: every tag must
 *  carry a description, match an object property without its own JSDoc and a fresh name,
 *  otherwise the relocation fails to the strip fallback).
 * @param input Move scan input bundle.
 * @returns The relocation outcome with the moves or the failed state.
 */
export const buildRelocationMoves = (
  input: RelocationMoveScanInput,
): RelocationOutcome => {
  const moves: PropertyTagMove[] = []
  const seenNames = new Set<string>()
  const scanNext = (): boolean => {
    return scanOneRelocationMove(
      input,
      moves,
      seenNames,
    )
  }
  const canRelocate = input.tags.every(scanNext)

  return {
    canRelocate,
    moves,
  }
}

/**
 * Builds the stripped comment text of the tag strip (the vendor `stripPropertyTags`: the
 *  line sets are applied over a block clone and the rebuilt text is probed for content).
 * @param entry Parsed entry the tags strip from.
 * @param tags Property tags of the block.
 * @returns The rebuilt comment text, empty when nothing remains.
 */
export const stripPropertyTags = (entry: JsdocEntry, tags: JsdocTagWithInline[]): string => {
  const sets = buildStripLineSets(tags)
  const { clearTagLine, dropLines } = sets
  const clone = structuredClone(entry.block)
  clone.source = clone.source.flatMap((line) => {
    if (dropLines.has(line.number)) {
      return []
    }

    if (!clearTagLine.has(line.number)) {
      return [line]
    }

    return [
      {
        ...line,
        tokens: {
          ...line.tokens,
          postTag: '',
          postType: '',
          tag: '',
          type: '',
        },
      },
    ]
  })

  const stripped = stringify(clone)

  return commentHasText(stripped) ? stripped : ''
}
