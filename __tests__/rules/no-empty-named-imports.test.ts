/**
 * Exercise `no-empty-named-imports`: the empty braces shell of an import or a re-export is
 *  reported, while the bare side-effect import, the empty local module marker and named
 *  statements stay allowed.
 */

import { RuleTester } from 'eslint'

import { noEmptyNamedImports } from '../../src/rules/no-empty-named-imports.js'

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })

ruleTester.run('no-empty-named-imports', noEmptyNamedImports, {
  invalid: [
    {
      code: "import {} from './module.js'\n",
      errors: [{ messageId: 'emptyImport' }],
    },
    {
      code: "import {\n} from './module.js'\n",
      errors: [{ messageId: 'emptyImport' }],
    },
    {
      code: "import { } from './module.js'\n",
      errors: [{ messageId: 'emptyImport' }],
    },
    {
      code: "export {} from './module.js'\n",
      errors: [{ messageId: 'emptyExport' }],
    },
    {
      code: "export {\n} from './module.js'\n",
      errors: [{ messageId: 'emptyExport' }],
    },
    {
      code: "import {} from 'react'\nimport { named } from './module.js'\n",
      errors: [{ messageId: 'emptyImport', line: 1 }],
    },
    {
      code: "export {} from './module.js'\nexport { named } from './other.js'\n",
      errors: [{ messageId: 'emptyExport', line: 1 }],
    },
  ],
  valid: [
    "import { named } from './module.js'\n",
    "import './module.js'\n",
    'export {}\n',
    "export { named } from './module.js'\n",
    "export * from './module.js'\n",
    "import { a, b } from './module.js'\n",
  ],
})
