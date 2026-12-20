/**
 * Type shapes of the native controls family: the JSX identifier the guard narrows to, the
 *  opening element node and the listener the rule registers.
 * @file native-controls-types.ts
 */

import type { Rule } from 'eslint'

/**
 * Models a native control JSX identifier with its name and node type.
 */
export type NativeControlName = {
  name: string,
  type: 'JSXIdentifier',
}

export type JSXOpeningElementNode = Rule.Node & {
  name: {
    name?: string | undefined,
    type: string,
  },
}

/** Types the `JSXOpeningElement` listener that the native controls rule registers. */
export type NativeUiControlsListener = { JSXOpeningElement: (node: JSXOpeningElementNode) => void }
