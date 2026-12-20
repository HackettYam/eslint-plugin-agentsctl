/**
 * Shapes of the `no-entry-inline-logic` mechanics: module declaration (statement with an
 *  inline declaration, declarators or id), minimal statement shape and declarator with id
 *  (minimal shape over the TS parser AST). Consumer: `entry-guard`, while the rule-facing
 *  surface lives on the original path `utils/declarations/entry.ts`.
 * @file entry-shape.ts
 */

/** Module declaration (minimal shape over the TS parser AST). */
type ModuleDeclaration = {
  declaration?: ModuleStatement | null | undefined,
  declarations?: ModuleDeclarator[],
  id?: {
    name?: string | undefined,
    type?: string | undefined,
  } | undefined,
  type: string,
}

/** Entry body statement (minimal shape of the type). */
type ModuleStatement = { type: string }

/** Module-level contract or constant name of the entry. */
type ModuleDeclarator = {
  id: {
    name?: string | undefined,
    type?: string | undefined,
  },
}

export type {
  ModuleDeclaration,
  ModuleDeclarator,
  ModuleStatement,
}
