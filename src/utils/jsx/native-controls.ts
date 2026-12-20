/**
 * Holds the narrowing guard for JSX identifier names used by `no-native-ui-controls`; the
 *  control set lives in `native-controls-constants.ts` and the shapes in
 *  `native-controls-types.ts`.
 * @file native-controls.ts
 */

import { NATIVE_CONTROLS } from './native-controls-constants.js'
import type {
  JSXOpeningElementNode,
  NativeControlName,
} from './native-controls-types.js'

/**
 * Checks whether a JSX opening name is a native control, narrowing to the identifier shape with a
 *  string name.
 * @param value JSX opening element name inspected for its identifier type and set membership.
 * @returns True when the name is a native control identifier, narrowing the type.
 */
export const isNativeControlName = (
  value: JSXOpeningElementNode['name'],
): value is NativeControlName => (
  value.type === 'JSXIdentifier'
  && typeof value.name === 'string'
  && NATIVE_CONTROLS.has(value.name)
)
