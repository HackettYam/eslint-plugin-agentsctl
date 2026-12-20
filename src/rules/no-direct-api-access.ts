/**
 * Feature api-layer patterns: total exemption, because that layer defines transport. Hook and
 *  context patterns (api consumers): the import bans are exempt, but the native `fetch()`
 *  prohibition still applies, since hooks call endpoints and never fetch. Test patterns: total
 *  exemption. The mechanics live in the layers family: the per-layer patterns in
 *  `utils/layers/api-constants.ts`, the detection in `utils/layers/api.ts` and the checks in
 *  `utils/layers/api-checks.ts`.
 * @file no-direct-api-access.ts
 */

import type { Rule } from 'eslint'

import { globToRegExp } from '../utils/glob-to-regexp.js'
import {
  checkNativeFetch,
  checkSharedTransportImport,
  isHookLayerFile,
} from '../utils/layers/api-checks.js'
import {
  API_LAYER_ALLOW,
  TEST_LAYER_ALLOW,
} from '../utils/layers/api-constants.js'
import type { NoDirectApiAccessOptions } from '../utils/layers/api-options.js'

/**
 * STATE convention (data and requests): features consume their local layer
 *  (`api.ts`, hooks, `<domain>-context.tsx`) and DELEGATE the requests.
 *  The transport (`shared/api`), native `fetch` and
 *  `@tanstack/react-query` live ONLY in the feature api layer and in hooks
 *  prefixed `use*`; view and dialog components never import or call them.
 *  `allowFilePatterns` escapes legacy features pending migration (the
 *  consumer composition declares the layer patterns and the allowances).
 */
export const noDirectApiAccess: Rule.RuleModule = {
  create(context) {
    const filename = context.filename.replaceAll('\\', '/')
    const featureMatch = (/\/src\/features\/([^/]+)\//).exec(filename)
    if (!featureMatch) return {}
    const slice = featureMatch[1] ?? ''
    const options = (context.options[0] ?? {}) as NoDirectApiAccessOptions
    const allow = [
      ...API_LAYER_ALLOW,
      ...TEST_LAYER_ALLOW,
      ...(options.allowFilePatterns ?? []),
    ].map((pattern) => globToRegExp(pattern))
    if (allow.some((rx) => rx.test(filename))) return {}
    if (isHookLayerFile(filename)) {
      /*
       * Hooks may use the api layer (`react-query`/`shared`); direct `fetch` is
       *  never allowed.
       */
      return {
        CallExpression: (node) => checkNativeFetch(
          context,
          slice,
          node,
        ),
      }
    }

    return {
      CallExpression: (node) => checkNativeFetch(
        context,
        slice,
        node,
      ),
      ImportDeclaration: (node) => checkSharedTransportImport(
        context,
        slice,
        node,
      ),
    }
  },
  meta: {
    docs: {
      description: 'Feature views reach API data only via feature hooks/context.',
    },
    messages: {
      useFeatureLayers: '"{{ what }}" lives only in the feature api/hooks layer: consume the <{{ slice }}>Api hooks (api/collection/actions/context).',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          allowFilePatterns: { items: { type: 'string' }, type: 'array' },
        },
        type: 'object',
      },
    ],
    type: 'problem',
  },
}
