/**
 * Constants of the component hook family: the `use*` prefix shape that marks a hook name.
 * @file hooks-constants.ts
 */

/**
 * Match the `use` prefix followed by an uppercase letter, digit or underscore that marks a hook
 *  name.
 */
export const HOOK_NAME = /^use[A-Z0-9_]/
