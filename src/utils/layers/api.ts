/**
 * Detects native `fetch` calls and string import sources for the `no-direct-api-access` rule.
 * @file api.ts
 */

import { isString } from '../predicates.js'

import type { NativeFetchCall } from './api-types.js'

export {
  API_LAYER_ALLOW,
  HOOK_LAYER_ALLOW,
  TEST_LAYER_ALLOW,
} from './api-constants.js'

/**
 * Checks whether a call invokes the native `fetch` identifier, the transport banned outside the api
 *  layer.
 * @param node Call node whose callee type and name are inspected.
 * @returns True when the callee is the `fetch` identifier.
 */
export const isNativeFetch = (node: NativeFetchCall): boolean => node.callee.type === 'Identifier' && node.callee.name === 'fetch'

/**
 * Checks whether an import source is a static string rather than a dynamic expression.
 * @param value Import source value tested with a `typeof` string check.
 * @returns True when the value is a string.
 */
export const isStringSource = (value: unknown): value is string => isString(value)
