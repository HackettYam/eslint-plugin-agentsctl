/**
 * Shapes of nodes carrying type annotations — helper family of the `rules/no-inline-types.ts`
 *  rule: `TSTypeAnnotation` holder, nodes with a param list and nodes with an annotated return;
 *  the minimal form that the rule walk confirms. The subtree predicate lives in
 *  `utils/ast/traversal.ts` (hasInlineType).
 * @file inline-types.ts
 */

/**
 * Annotation holder: declarators, params and fields carry the
 *  `TSTypeAnnotation` node in `typeAnnotation`, and the real type lives
 *  inside it.
 */
export type TypeAnnotated = { typeAnnotation?: { typeAnnotation?: unknown } | undefined }

/** Node with a params list (any function signature). */
export type ParametrizedNode = { params: readonly unknown[] }

/** Node with an annotated return type (any function signature). */
export type ReturnTypedNode = { returnType?: { typeAnnotation?: unknown } | undefined }
