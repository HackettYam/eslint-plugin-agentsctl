/**
 * Layer checks of the `no-direct-api-access` rule: the native `fetch` ban that reaches every
 *  feature slice and the shared-transport import ban that reaches every non-hook file. The
 *  per-layer exemptions live in `api-constants.ts`, the fetch and source detection in
 *  `api.ts`.
 * @file api-checks.ts
 */

import type { Rule } from 'eslint'

import { globToRegExp } from '../glob-to-regexp.js'

import { HOOK_LAYER_ALLOW } from './api-constants.js'
import type { ImportSourceHolder, NativeFetchCall } from './api-types.js'
import { isNativeFetch, isStringSource } from './api.js'

/**
 * Tells whether the feature file belongs to the hook layer (the transport-consuming layer).
 * @param filename Slash-normalized file path of the visited source file.
 * @returns True when the file matches a hook layer pattern.
 */
export const isHookLayerFile = (filename: string): boolean => (
  HOOK_LAYER_ALLOW.some((pattern) => globToRegExp(pattern).test(filename))
)

/**
 * Checks one call: the native `fetch()` transport reports for every feature slice.
 * @param context Rule context that reports the finding.
 * @param slice Feature slice name carried by the report data.
 * @param node Call-expression node whose callee is inspected.
 */
export const checkNativeFetch = (
  context: Rule.RuleContext,
  slice: string,
  node: Rule.Node,
): void => {
  if (!isNativeFetch(node as NativeFetchCall)) return
  context.report({
    data: { slice, what: 'fetch()' },
    messageId: 'useFeatureLayers',
    node,
  })
}

/**
 * Checks one import: the shared transport and `react-query` report outside the hook layer.
 * @param context Rule context that reports the finding.
 * @param slice Feature slice name carried by the report data.
 * @param node Import declaration node whose source is inspected.
 */
export const checkSharedTransportImport = (
  context: Rule.RuleContext,
  slice: string,
  node: Rule.Node,
): void => {
  const declaration = node as ImportSourceHolder
  const source = declaration.source?.value
  if (!isStringSource(source)) return
  const importsSharedTransport = (
    source.includes('shared/api')
    || source.includes('@tanstack/react-query')
  )
  if (!importsSharedTransport) return
  context.report({
    data: { slice, what: `import '${source}'` },
    messageId: 'useFeatureLayers',
    node,
  })
}
