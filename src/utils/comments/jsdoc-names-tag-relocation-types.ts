/**
 * Types of the property relocation inputs of the tag-name check of `agentsctl/jsdoc-names`
 *  (the `eslint-plugin-jsdoc` `check-tag-names` port): the loose node shapes the walk reads.
 * @file jsdoc-names-tag-relocation-types.ts
 */

/** Loose view of a node carrying only its type tag (the type probes). */
export type LooseNodeTyped = {
  type: string,
}

/** Loose view of a statement node carrying its export or declarations (the probes). */
export type LooseStatementCarrier = {
  declaration?: unknown,

  declarations: unknown[],
}

/** Loose view of one variable declarator (the init and id probes). */
export type LooseDeclarator = {
  id: {
    type: string,

    typeAnnotation?: { typeAnnotation: unknown } | undefined,
  },

  init?: unknown,
}

/** Loose view of an object expression node (the member walk). */
export type LooseObjectCarrier = {
  properties: unknown[],
}

/** Loose view of a TS type literal node (the member walk). */
export type LooseTypeLiteral = {
  members: unknown[],
}
