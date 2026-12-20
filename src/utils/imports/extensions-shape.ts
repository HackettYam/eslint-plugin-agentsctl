/**
 * Declares the minimal specifier and import value shape that the extension mechanics cast onto
 *  loose AST nodes.
 * @file extensions-shape.ts
 */

/** Describes a loose-walk import specifier with its optional name, type and value fields. */
type ValueNode = {
  name?: unknown,
  type?: string | undefined,
  value?: unknown,
}

export type { ValueNode }
