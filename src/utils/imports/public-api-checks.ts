/**
 * Deep-import checks of the `public-api-only` rule: an import whose relative source climbs
 *  into a declared zone directory (e.g. `features/`, `modules/`) must stop at the zone member
 *  name, so the consumer enters through the member barrel and never reaches an internal file.
 * @file public-api-checks.ts
 */

import type { Rule } from 'eslint'

import { isLessThanOrEquals } from '../order.js'
import { isString } from '../string.js'

import {
  BARREL_FILES,
  LIGHT_BARREL_DEPTH,
  MEMBER_OFFSET,
} from './public-api-constants.js'
import { asModuleWiring } from './wiring-shape.js'

/**
 * Tells whether a path segment names a directory or file (not a `.` or `..` climb).
 * @param segment One segment of an import specifier.
 * @returns True when the segment is neither empty nor a relative climb.
 */
const isNamedSegment = (segment: string): boolean => segment !== '' && segment !== '.' && segment !== '..'

/**
 * Splits a relative import source into its segments, dropping the `./` and `../` climbs.
 * @param source Import specifier as written in the source file.
 * @returns Named segments of the specifier in order.
 */
const segmentsOf = (source: string): string[] => source.split('/').filter(isNamedSegment)

/**
 * Tells whether a path below a zone member is a permitted barrel entry: the member itself,
 *  its `index` file, or the `index` of one subfolder (a light barrel).
 * @param below Segments that follow the zone member name.
 * @returns True when the remainder is empty, or a barrel file at most one folder deep.
 */
const isBarrelRemainder = (below: readonly string[]): boolean => {
  const isMemberRoot = below.length === 0
  const isShallow = isLessThanOrEquals(below.length, LIGHT_BARREL_DEPTH)
  const endsInBarrel = BARREL_FILES.has(below.at(-1) ?? '')

  return isMemberRoot || (isShallow && endsInBarrel)
}

/**
 * Tells whether a relative source enters a zone member below its barrel.
 * @param source Import specifier as written in the source file.
 * @param zones Directory names whose members must be imported through their barrel.
 * @returns True when the source reaches an internal file of a zone member.
 */
export const isDeepZoneImport = (source: string, zones: readonly string[]): boolean => {
  if (!source.startsWith('.')) return false
  const segments = segmentsOf(source)
  const zoneAt = segments.findIndex((segment) => zones.includes(segment))
  const isInZone = zoneAt !== -1

  return isInZone && !isBarrelRemainder(segments.slice(zoneAt + MEMBER_OFFSET))
}

/**
 * Reports one `deep` finding when a static import or re-export enters a zone below its barrel.
 * @param context Rule context that reports the finding.
 * @param node Import or export declaration node to check.
 * @param zones Directory names whose members must be imported through their barrel.
 */
export const checkPublicApi = (
  context: Rule.RuleContext,
  node: Rule.Node,
  zones: readonly string[],
): void => {
  const { source } = asModuleWiring(node)
  if (!isString(source?.value)) return
  if (!isDeepZoneImport(source.value, zones)) return

  context.report({ messageId: 'deep', node })
}
