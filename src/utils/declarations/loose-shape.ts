/**
 * Shapes of the `no-loose-declarations` mechanics: const declarator (id plus init),
 *  VariableDeclaration (`declarations` plus kind) and declaration statement (minimal shape over
 *  the TS parser AST). Consumers: `loose-predicates`, `loose-report` and `loose-check`; the
 *  rule-facing surface lives on the original path `utils/declarations/loose.ts`.
 * @file loose-shape.ts
 */

type VarDeclarator = {
  id: { type: string },
  init?: { type: string } | null | undefined,
}

type VarDeclarationNode = {
  declarations: VarDeclarator[],
  kind: string,
}

/** Declaration statement (minimal shape over the TS parser AST). */
type DeclarationNode = {
  declaration?: { type: string } | undefined,
  type: string,
}

export type {
  DeclarationNode,
  VarDeclarationNode,
  VarDeclarator,
}
