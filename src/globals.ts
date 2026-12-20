/**
 * Dedupes globals per runtime context (spreads across blocks).
 * @file globals.ts
 */

import globalsPackage from 'globals'

/** Types the config value of one global (accepted by flat config). */
type GlobalValue = boolean | 'off' | 'readable' | 'readonly' | 'writable'

/** Maps the globals registered for each context. */
export type ContextGlobals = Record<string, GlobalValue>

export const globalsByContext: Record<'node' | 'shared', ContextGlobals> = {
  /** Backend/CLI/tests: solo node. */
  node: { ...globalsPackage.node },

  /**
   * Combines frontend/shared globals: code seen by the browser AND by
   *  node-side bundlers.
   */
  shared: { ...globalsPackage.browser, ...globalsPackage.node },
}
