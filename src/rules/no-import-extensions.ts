/**
 * Extensionless imports and exports in the Bundler graph (frontend): the vite and TS resolvers
 *  load TypeScript without an extension, so relative specifiers carry NO script extension
 *  (`./registry`, never `./registry.js` or `./Tabs.tsx`). An extension appears only when the
 *  runtime demands it (NodeNext graphs: cli/backend/shared) or when the asset NAME needs it
 *  (`.module.css` is part of the name, not a script). Engine parity by construction: the rule
 *  runs as the same jiti source in ESLint and in the Oxlint bridge, deciding ONLY on the
 *  specifier shape and never through a module resolver. It watches ImportDeclaration (including
 *  `import type`), export-from (named and all), dynamic `import()` and test
 *  `vi.mock`/`vi.doMock`. The mechanics live in `utils/imports/extensions.ts`.
 * @file no-import-extensions.ts
 */

import type { Rule } from 'eslint'

import {
  checkFirstArgument,
  checkStaticSource,
  checkViMockSource,
} from '../utils/imports/extensions.js'

export const noImportExtensions: Rule.RuleModule = {
  create(context) {
    return {
      CallExpression: (node) => checkViMockSource(context, node),
      ExportAllDeclaration: (node) => checkStaticSource(context, node),
      ExportNamedDeclaration: (node) => checkStaticSource(context, node),
      ImportDeclaration: (node) => checkStaticSource(context, node),
      ImportExpression: (node) => checkFirstArgument(context, node),
    }
  },
  meta: {
    docs: {
      description: 'Relative script imports are extensionless; extensions only when the runtime demands.',
    },
    messages: {
      extensionless: 'Extensionless import: the relative specifier carries no script extension (the Bundler resolver finds TS). Add the extension only when the runtime needs it (NodeNext graphs) or the asset name does (`.module.css`).',
    },
    schema: [],
    type: 'problem',
  },
}
