/**
 * Type shapes of the composition guard (`no-inline-rules`): the object property read off the
 *  ESLint composition file.
 * @file inline-rules-types.ts
 */

/**
 * Property with a `rules` key (identifier, not computed): shape of the
 *  inline block that the guard detects in the composition file.
 */
export type RulesKeyProperty = {
  computed?: boolean | undefined,
  key?: {
    name?: string | undefined,
    type?: string | undefined,
  } | undefined,
  type?: string | undefined,
}
