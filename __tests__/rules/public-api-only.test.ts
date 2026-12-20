/**
 * Exercise `public-api-only`: a relative import that reaches below a declared zone member is
 *  reported, while the member barrel, a light barrel one subfolder deep, unrelated directories
 *  and absolute specifiers stay allowed.
 */

import { RuleTester } from 'eslint'

import { publicApiOnly } from '../../src/rules/public-api-only.js'

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })
const options = [{ zones: ['features', 'modules'] }]

ruleTester.run('public-api-only', publicApiOnly, {
  invalid: [
    {
      code: "import { x } from '../features/auth/model/session.js'\n",
      errors: [{ messageId: 'deep' }],
      options,
    },
    {
      code: "export { y } from './modules/billing/internal/ledger.js'\n",
      errors: [{ messageId: 'deep' }],
      options,
    },
    {
      code: "import { z } from '../../features/auth/ui/Button.js'\n",
      errors: [{ messageId: 'deep' }],
      options,
    },
    {
      code: "import { z } from '../features/auth/ui/sub/index.js'\n",
      errors: [{ messageId: 'deep' }],
      options,
    },
    {
      code: "import { z } from '../features/auth/ui/Button'\n",
      errors: [{ messageId: 'deep' }],
      options,
    },
  ],
  valid: [
    {
      code: "import { x } from '../features/auth/index.js'\n",
      options,
    },
    {
      code: "import { x } from '../features/auth'\n",
      options,
    },
    {
      code: "import { x } from '../features/auth/ui/index.js'\n",
      options,
    },
    {
      code: "export { x } from '../features/auth/hooks/index.ts'\n",
      options,
    },
    {
      code: "import { x } from '../shared/ui/Button.js'\n",
      options,
    },
    {
      code: "import { x } from 'features/auth/model/session'\n",
      options,
    },
    {
      code: "import { x } from './features.js'\n",
      options,
    },
    {
      code: "import { x } from 'react'\n",
      options,
    },
    {
      code: "import { x } from '../features/auth/index.js'\n",
      options: [{ zones: [] }],
    },
    {
      code: "import { x } from '../features/auth/index.js'\n",
      options: [],
    },
  ],
})
