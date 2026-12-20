/**
 * Shapes of the route paths contract (`route-path-constants`): the option surface, the
 *  message data type and the contract-label resolution the checks consume. The literal
 *  detection and the JSX/Property walk live in `route-path-constants-checks.ts`.
 * @file route-path-constants-shapes.ts
 */

import type { Rule } from 'eslint'

/** Option surface of the route paths rule. */
type RoutePathConstantsOptions = {
  /** Label the message shows for the route paths contract (`contractLabel` option). */
  contractLabel?: string,
}

/** Message data naming the contract the navigation paths must consume. */
type RouteContractData = {
  /** Label of the route paths contract the message interpolates. */
  contract: string,
}

/** Label the message shows for the route paths contract when the consumer declares none. */
const DEFAULT_CONTRACT_LABEL = 'the route paths contract'

/**
 * Reads the contract label the messages display.
 * @param context Rule context whose options declare the contract label.
 * @returns Message data carrying the contract label.
 */
const contractDataOf = (context: Rule.RuleContext): RouteContractData => {
  const options = (context.options[0] ?? {}) as RoutePathConstantsOptions

  return { contract: options.contractLabel ?? DEFAULT_CONTRACT_LABEL }
}

export { contractDataOf }
