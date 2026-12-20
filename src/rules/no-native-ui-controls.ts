/**
 * Product layers consume shared UI controls instead of styling native controls inline (local
 *  plugin rule for the frontend). The control set and the name guard live in
 *  `utils/jsx/native-controls.ts`, and the layer decision in `utils/layers/product.ts`.
 * @file no-native-ui-controls.ts
 */

import type { Rule } from 'eslint'

import type {
  JSXOpeningElementNode,
  NativeUiControlsListener,
} from '../utils/jsx/native-controls-types.js'
import {
  isNativeControlName,
} from '../utils/jsx/native-controls.js'
import { PRODUCT_LAYER_PATTERN } from '../utils/layers/product-constants.js'

export const noNativeUiControls: Rule.RuleModule = {
  create(context) {
    const { uiLabel } = (context.options[0] ?? {}) as { uiLabel?: string }
    const filename = context.filename.replaceAll('\\', '/')
    if (!PRODUCT_LAYER_PATTERN.test(filename)) return {}
    const listeners: NativeUiControlsListener = {
      JSXOpeningElement(node: JSXOpeningElementNode) {
        const { name } = node
        if (!isNativeControlName(name)) return
        context.report({
          data: { name: name.name, ui: uiLabel ?? 'the shared UI layer' },
          messageId: 'useDesignSystem',
          node,
        })
      },
    }

    return listeners
  },
  meta: {
    docs: { description: 'Product layers use shared design-system controls.' },
    messages: { useDesignSystem: 'Use a Design System component from {{ ui }} instead of native <{{name}}> in product UI.' },
    schema: [
      {
        additionalProperties: false,
        properties: { uiLabel: { type: 'string' } },
        type: 'object',
      },
    ],
    type: 'problem',
  },
}
