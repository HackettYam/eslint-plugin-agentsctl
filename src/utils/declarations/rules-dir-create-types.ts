/**
 * Types of the create-body walk of the rules-directory purity guard
 *  (`rules/rules-dir-purity`): the loose node shapes the walk reads off the rule module,
 *  its `create` body and the listener returns.
 * @file rules-dir-create-types.ts
 */

/** Loose view of an AST node the create-body walk reads. */
export type LooseBodyNode = {
  /** Alternate branch of an `if` gate (absent branches are `null`). */
  alternate?: unknown,

  /** Return argument of a return or the block body of a function node. */
  argument?: unknown,

  /** Block body of a function or block statement. */
  body?: unknown,

  /** Consequent branch of an `if` gate. */
  consequent?: unknown,

  /** Declarators of a variable statement. */
  declarations?: unknown,

  /** Initializer expression of one variable declarator. */
  init?: unknown,

  /** Property key of a listener (its rule-visitor event name). */
  key?: { name?: string },

  /** Listener properties of a returned object. */
  properties?: unknown,

  /** Value of one listener property. */
  value?: unknown,
}
