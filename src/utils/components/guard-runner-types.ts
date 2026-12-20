/**
 * Types of the `no-component-logic` check runner: the composition face the rule module binds
 *  (the five guards as one-expression calls over the per-file state).
 * @file guard-runner-types.ts
 */

import type { Rule } from 'eslint'

/**
 * Runner the rule module composes: the component, prop and module guards as one-expression
 *  calls over the per-file state (module classification and import sources).
 */
export type ComponentRunner = {
  /** Checks one function-like node as a component candidate (the body and hook guards). */
  checkComponent: (node: Rule.Node) => void,

  /** Checks one JSX attribute for an inline conditional prop. */
  checkJsxAttribute: (node: Rule.Node) => void,

  /** Checks one inline callback used as a JSX prop value. */
  checkJsxCallback: (node: Rule.Node) => void,

  /** Collects the import sources and applies the module-only guard. */
  checkProgram: (program: unknown) => void,
}
