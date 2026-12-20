/**
 * Visit state of the all-jsdocs iteration of the ported rules (the vendor
 *  `iterateAllJsdocs` machinery: the claimed comment nodes and the rule instance state).
 * @file jsdoc-model-visit-types.ts
 */

/** Visit state of one rule instance over one lint pass. */
export type JsdocVisitState = {
  /**
   * Comment nodes whose parameter check already ran (the vendor flat-visitor tracking:
   *    the parameter claim is node-gated and independent of the comment claim above, so a
   *    wrapper claim — an `ExportNamedDeclaration` visited before its declaration — never
   *    suppresses the check the declaration node runs later).
   */
  paramTracked: WeakSet<object>,

  /** Comment nodes already claimed by a visited node (first claim wins). */
  tracked: WeakSet<object>,
}
