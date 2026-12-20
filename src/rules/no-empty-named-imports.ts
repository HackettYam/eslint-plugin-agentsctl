/**
 * Empty named imports and re-exports are forbidden: an `import {} from '...'` or an
 *  `export {} from '...'` binds nothing and hides dead wiring (the shape appears when a
 *  mechanical rewrite moves every member out of a grouped import and leaves the empty shell
 *  behind). A bare side-effect import is spelled `import '...'`; an empty local `export {}`
 *  (the ESM module marker without a source) stays allowed. The checks live in
 *  `utils/imports/wiring.ts`.
 * @file no-empty-named-imports.ts
 */

import type { Rule } from 'eslint'

import { checkEmptyWiring } from '../utils/imports/wiring.js'

export const noEmptyNamedImports: Rule.RuleModule = {
  create(context) {
    return {
      ExportNamedDeclaration: (node) => checkEmptyWiring(
        context,
        node,
        'emptyExport',
      ),
      ImportDeclaration: (node) => checkEmptyWiring(
        context,
        node,
        'emptyImport',
      ),
    }
  },
  meta: {
    docs: {
      description: 'Imports and re-exports with an empty braces clause bind nothing and are dead wiring.',
    },
    messages: {
      emptyExport: 'Empty named re-export: the statement binds nothing — remove it or name the members actually re-exported.',
      emptyImport: 'Empty named import: the statement binds nothing — remove it, or spell the side-effect import as `import \'...\'`.',
    },
    schema: [],
    type: 'problem',
  },
}
