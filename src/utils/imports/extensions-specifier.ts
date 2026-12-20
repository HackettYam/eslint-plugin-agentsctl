/**
 * Separates a script extension (`./a.ts`) from an asset name or query (`./a.model`,
 *  `./a.ts?raw`) inside relative specifiers.
 * @file extensions-specifier.ts
 */

import { isLessThan } from '../predicates.js'

import {
  MIN_EXTENSION_INDEX,
  SCRIPT_EXTENSIONS,
} from './extensions-constants.js'

/**
 * Checks whether a specifier starts with `./` or `../`, marking it as a relative import.
 * @param value Import specifier string inspected for a relative prefix.
 * @returns True when the specifier begins with `./` or `../`.
 */
const isRelativePath = (value: string): boolean => (
  value.startsWith('./') || value.startsWith('../')
)

/**
 * Checks whether a specifier carries a query or hash suffix such as `?raw`.
 * @param value Import specifier string scanned for `?` or `#` markers.
 * @returns True when the specifier includes a query or hash marker.
 */
const isAssetQuery = (value: string): boolean => (
  value.includes('?') || value.includes('#')
)

/**
 * Checks whether a specifier has no file name before its dot, as in `./.js`.
 * @param value Import specifier string whose last dot position is compared with index 2.
 * @returns True when the dot sits too early to leave a file name.
 */
const isExtensionOnly = (value: string): boolean => (isLessThan(value.lastIndexOf('.'), MIN_EXTENSION_INDEX))

/**
 * Checks whether a relative specifier ends with a script extension such as `.ts` or `.tsx`.
 * @param value Import specifier string already accepted as relative, without query or bare
 *  extension.
 * @returns True when the lowercased extension belongs to the script extension set.
 */
const hasScriptExtension = (value: string): boolean => {
  if (!isRelativePath(value)) return false
  if (isAssetQuery(value)) return false
  if (isExtensionOnly(value)) return false
  const dot = value.lastIndexOf('.')
  const extension = value.slice(dot + 1).toLowerCase()

  return SCRIPT_EXTENSIONS.has(extension)
}

export { hasScriptExtension }
