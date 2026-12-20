/**
 * Collects the constants of the `route-composition-only` contract: canonical export binding,
 *  TanStack router factories, and the config slots that carry render. The guards consuming
 *  them live in the modules of their family (statement/component); the import allowlist is
 *  derived from the consumer options (`definition-options.ts`, marks in `definition-derive.ts`).
 * @file definition-constants.ts
 */

/** Requires the canonical export binding of the route file (`Route`). */
export const ROUTE_EXPORT = 'Route'

/**
 * Matches the TanStack router factory names (`createFileRoute`,
 *  `createRootRoute`).
 */
export const ROUTE_FACTORY = /^create[A-Za-z]*Route$/

/**
 * Defines the config slots that carry a render component (`component`,
 *  `notFoundComponent`).
 */
export const COMPONENT_KEYS = new Set(['component', 'notFoundComponent'])
