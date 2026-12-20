/**
 * Constants of the hook identity family: the `use*` prefix shape matched on hook
 *  declarations and bindings.
 * @file names-constants.ts
 */

/**
 * Hook prefix matched by names such as `useState`, `useWorktrees` and
 *  `useTabsKeyDown`.
 */
export const HOOK_NAME = /^use[A-Z0-9_]/
