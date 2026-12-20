/**
 * Exposes the `no-import-extensions` mechanics: relative specifier classification, `vi.mock`
 *  detection, the shared walk shape and the source checks the rule binds.
 * @file extensions.ts
 */

export {
  checkFirstArgument,
  checkStaticSource,
  checkViMockSource,
} from './extensions-checks.js'

export { isViMockCall } from './extensions-mock.js'

export type { ValueNode } from './extensions-shape.js'

export { hasScriptExtension } from './extensions-specifier.js'
