/**
 * Constants of the native controls family: the native control set the
 *  `no-native-ui-controls` rule bans from product layers.
 * @file native-controls-constants.ts
 */

/** The native control tag names banned from product layers. */
export const NATIVE_CONTROLS = new Set([
  'button',
  'details',
  'input',
  'select',
  'summary',
  'textarea',
])
