/**
 * Types of the object member indexing of the property relocation inputs of the tag-name
 *  check of `agentsctl/jsdoc-names` (the `eslint-plugin-jsdoc` `check-tag-names` port):
 *  the loose property shape the name reader casts.
 * @file jsdoc-names-tag-relocation-index-types.ts
 */

/** Loose view of a property node the relocation reads (the estree Property fields). */
export type LoosePropertyNode = {
  computed?: boolean | undefined,

  key: {
    name?: string | undefined,
    type: string,
    value?: unknown,
  },

  loc: {
    end: { column: number, line: number },
    start: { column: number, line: number },
  },

  type: string,
}
