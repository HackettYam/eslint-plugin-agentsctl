/**
 * Constants of the rules-directory purity walk: the label of each non-rule def by node type,
 *  used in the report message.
 * @file rules-dir-constants.ts
 */

/** Label of the non-rule def by shape (used in the report message). */
export const KIND_LABEL_BY_NODE_TYPE: Record<string, string> = {
  ClassDeclaration: 'class',
  FunctionDeclaration: 'function',
  TSDeclareFunction: 'function',
  TSEnumDeclaration: 'enum',
  TSInterfaceDeclaration: 'interface',
  TSModuleDeclaration: 'namespace',
  TSTypeAliasDeclaration: 'type',
}
