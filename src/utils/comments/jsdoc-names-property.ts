/**
 * Duplicate-property and deep-path validation of the `agentsctl/jsdoc-names` check, ported
 *  from the `eslint-plugin-jsdoc` `check-property-names` rule: the property tag groups
 *  delimited by `@typedef` blocks, the duplicate detection (the removal fixer is omitted at
 *  the frozen `enableFixer: false`) and the deep dotted-path walk.
 * @file jsdoc-names-property.ts
 */

import type { Rule } from 'eslint'

import { isEquals, isGreaterThan } from '../predicates.js'

import { reportJsdocFinding } from './jsdoc-model-fix-report.js'
import type { JsdocEntry } from './jsdoc-model-types.js'
import { MESSAGE_IDS } from './jsdoc-names-constants.js'
import type { DeepPathWalkInput } from './jsdoc-names-deep-types.js'
import { walkDeepPaths } from './jsdoc-names-deep-walk.js'
import { getJsdocTagsDeep } from './jsdoc-names-deep.js'
import type {
  DuplicateReportInput,
  DuplicateScanInput,
  PropertyTagGroup,
} from './jsdoc-names-property-types.js'

/**
 * Builds the property tag groups of a block (the vendor group split: one group when fewer
 *  than two `@typedef` tags carry properties, otherwise the entries between consecutive
 *  typedef blocks).
 * @param entry Parsed entry whose tag entries are grouped.
 * @returns Tag-entry groups in block order.
 */
const buildPropertyTagGroups = (entry: JsdocEntry): PropertyTagGroup[] => {
  const tagEntries: PropertyTagGroup = entry.block.tags.map((tag, idx) => {
    return [idx, tag]
  })
  const typedefEntries = getJsdocTagsDeep(entry.block, 'typedef')
  const hasMultipleTypedefs = isGreaterThan(typedefEntries.length, 1)
  if (!hasMultipleTypedefs) {
    return [tagEntries]
  }

  return typedefEntries.map((typedefEntry, index) => {
    const nextIdx = typedefEntries.at(index + 1)?.idx
    const endIdx = nextIdx ?? tagEntries.length

    return tagEntries.slice(typedefEntry.idx, endIdx)
  })
}

/**
 * Reports the duplicate property tag of one group when a later-or-earlier tag carries the
 *  same name (the vendor duplicate branch; the removal fixer is omitted at the frozen
 *  `enableFixer: false`, so the finding reports without a fixer).
 * @param input Duplicate report input bundle.
 * @returns True when a duplicate was reported.
 */
const reportDuplicateProperty = (input: DuplicateReportInput): boolean => {
  const {
    context,
    entry,
    group,
    tagName,
  } = input
  const propertyTags = group.filter(([, tag]) => {
    return isEquals(tag.tag, tagName)
  })

  return propertyTags.some(([, tag], index) => {
    const dupeEntry = propertyTags.find(([, dupeTag], dupeIdx) => {
      return isEquals(dupeTag.name, tag.name) && !isEquals(dupeIdx, index)
    })

    if (!dupeEntry) {
      return false
    }

    reportJsdocFinding(context, entry, {
      data: {
        name: tag.name,
        tagName,
      },
      jsdocLoc: dupeEntry[1],
      messageId: MESSAGE_IDS.duplicate,
    })

    return true
  })
}

/**
 * Runs the duplicate-property validation over the tag groups (the vendor
 *  `validatePropertyNames`, which stops at the first duplicate).
 * @param input Duplicate scan input bundle.
 * @returns True when a duplicate stopped the validation.
 */
const validatePropertyTags = (input: DuplicateScanInput): boolean => {
  const groups = buildPropertyTagGroups(input.entry)

  return groups.some((group) => {
    return reportDuplicateProperty({
      ...input,
      group,
    })
  })
}

/**
 * Runs the property-name checks over one parsed entry (the vendor `check-property-names`
 *  body: the duplicate scan first and the deep dotted-path walk when it passed).
 * @param entry Parsed entry the checks run over.
 * @param context Rule context that reports the findings.
 */
export const runPropertyCheck = (entry: JsdocEntry, context: Rule.RuleContext): void => {
  const deepTags = getJsdocTagsDeep(entry.block, 'property')
  const hasDeepTags = isGreaterThan(deepTags.length, 0)
  if (!hasDeepTags) {
    return
  }

  const tagName = 'property'
  const hasDuplicate = validatePropertyTags({
    context,
    entry,
    tagName,
  })
  if (hasDuplicate) {
    return
  }

  const walkInput: DeepPathWalkInput = {
    context,
    deepTags,
    entry,
    messageIdBeforeReal: MESSAGE_IDS.propertyPathBeforeReal,
    messageIdRootMismatch: MESSAGE_IDS.propertyPathRootMismatch,
    tagName,
  }

  walkDeepPaths(walkInput)
}
