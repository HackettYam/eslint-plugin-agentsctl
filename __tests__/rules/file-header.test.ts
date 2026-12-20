/**
 * Exercise `file-header`: the derived docblock scaffold, the `@file`
 *  naming, the separation after the header, the uniqueness of the
 *  header claim, the docblock conversion and the directive and shebang
 *  skips; the generic role archive drives the scaffold, and the
 *  consumer options (`roleKeywords`, `fallbackRole`) replace it.
 */

import { RuleTester } from 'eslint'

import { fileHeader } from '../../src/rules/file-header.js'

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })
const ignoreOptions = [{ ignoreFilePatterns: ['**/__tests__/**', '**/*.stories.*'] }]
const archiveOptions = [{
  fallbackRole: 'Module of the demo',
  roleKeywords: [{ keyword: 'features/', role: 'Feature surface' }],
}]

ruleTester.run('file-header', fileHeader, {
  invalid: [
    {
      code: 'const value = 1\n',
      errors: [{ messageId: 'missingHeader' }],
      filename: '/repo/src/domain/paths/paths.ts',
      output: '/**\n * Pure domain module for the paths.\n * @file paths.ts\n */\n\nconst value = 1\n',
    },
    {
      code: '#!/usr/bin/env node\n/* v8 ignore next 2 */\nconst value = 1\n',
      errors: [{ messageId: 'missingHeader' }],
      filename: '/repo/src/main.ts',
      output: '#!/usr/bin/env node\n/* v8 ignore next 2 */\n/**\n * Composition root for the main.\n * @file main.ts\n */\n\nconst value = 1\n',
    },
    {
      code: '/* v8 ignore next 2 */\nconst value = 1\n',
      errors: [{ messageId: 'missingHeader' }],
      filename: '/repo/src/modules/side.ts',
      output: '/* v8 ignore next 2 */\n/**\n * Module of the project for the side.\n * @file side.ts\n */\n\nconst value = 1\n',
    },
    {
      code: '/**\n * The whole test suite compilation check:\n * extra prose stays.\n */\nconst value = 1\n',
      errors: [{ messageId: 'missingFileTag' }, { messageId: 'missingSeparation' }],
      filename: '/repo/src/utils/nullish.ts',
      output: '/**\n * The whole test suite compilation check: extra prose stays.\n * @file nullish.ts\n */\n\nconst value = 1\n',
    },
    {
      code: '/**\n * The registry rules family.\n * @file wrong-name.ts\n */\nconst value = 1\n',
      errors: [{ messageId: 'wrongFileTag' }, { messageId: 'missingSeparation' }],
      filename: '/repo/src/domain/registry-rules/rules.ts',
      output: '/**\n * The registry rules family.\n * @file rules.ts\n */\n\nconst value = 1\n',
    },
    {
      code: '/**\n * One separation check for the console.\n * @file page.ts\n */\nimport { foo } from "bar"\nexport const x = 1\n',
      errors: [{ messageId: 'missingSeparation' }],
      filename: '/repo/src/app/page.ts',
      output: '/**\n * One separation check for the console.\n * @file page.ts\n */\n\nimport { foo } from "bar"\nexport const x = 1\n',
    },
    {
      code: '/* Plain block comment with prose. */\nconst value = 1\n',
      errors: [{ messageId: 'notDocblock' }],
      filename: '/repo/src/harness/service.ts',
      output: '/** Plain block comment with prose. */\nconst value = 1\n',
    },
    {
      code: '// Prose of a line comment.\nconst value = 1\n',
      errors: [{ messageId: 'notDocblock' }],
      filename: '/repo/src/rules/sample.ts',
    },
    {
      code: '// @vitest-environment jsdom\nimport { setup } from "./setup"\n',
      errors: [{ messageId: 'missingHeader' }],
      filename: '/repo/src/shared/lib/status-flex.ts',
      output: '// @vitest-environment jsdom\n/**\n * Shared module for the status flex.\n * @file status-flex.ts\n */\n\nimport { setup } from "./setup"\n',
    },
    {
      code: '/**\n * Splits the rows of the grid.\n * @file rows-pair.ts\n */\n/**\n * Module of the project for the rows pair.\n * @file rows-pair.ts\n */\nconst FIRST = 1\n',
      errors: [{ messageId: 'missingSeparation' }, { messageId: 'duplicateHeader' }],
      filename: '/repo/src/utils/rows-pair.ts',
      output: '/**\n * Splits the rows of the grid.\n * @file rows-pair.ts\n */\n\n/**\n * Module of the project for the rows pair.\n * @file rows-pair.ts\n */\nconst FIRST = 1\n',
    },
    {
      code: '/**\n * Splits the rows of the grid.\n * @file kept-rows.ts\n */\n\n/**\n * Module of the project for the kept rows.\n * @file kept-rows.ts\n */\nconst FIRST = 1\n',
      errors: [{ messageId: 'duplicateHeader' }],
      filename: '/repo/src/utils/kept-rows.ts',
    },
    {
      code: 'const value = 1\n',
      errors: [{ messageId: 'missingHeader' }],
      filename: '/repo/src/service/adapter-runtime-and-their-harness-worker-tails-waiting-in-the-queue-for-a-second.ts',
      output: '/**\n * Module of the project for the adapter runtime and their harness worker tails waiting in the\n *  queue for a second.\n * @file adapter-runtime-and-their-harness-worker-tails-waiting-in-the-queue-for-a-second.ts\n */\n\nconst value = 1\n',
    },
    {
      code: 'const value = 1\n',
      errors: [{ messageId: 'missingHeader' }],
      filename: '/repo/features/demo/view.ts',
      options: archiveOptions,
      output: '/**\n * Feature surface for the view.\n * @file view.ts\n */\n\nconst value = 1\n',
    },
    {
      code: 'const value = 1\n',
      errors: [{ messageId: 'missingHeader' }],
      filename: '/repo/anything/else.ts',
      options: archiveOptions,
      output: '/**\n * Module of the demo for the else.\n * @file else.ts\n */\n\nconst value = 1\n',
    },
  ],
  valid: [
    {
      code: '/**\n * Anchors the stage of the slide.\n * @file stage-anchor.ts\n */\n\nconst FIRST = 1\n// @file stage-anchor.ts anchor note\n/**\n * Inner prose of the stage.\n * @file other-stage.ts\n */\nconst SECOND = 2\n',
      filename: '/repo/src/utils/stage-anchor.ts',
    },
    {
      code: '/**\n * Pure domain module for the paths.\n * @file paths.ts\n */\n\nconst value = 1\n',
      filename: '/repo/src/domain/paths/paths.ts',
    },
    {
      code: '#!/usr/bin/env node\n/**\n * Composition root for the main.\n * @file main.ts\n */\n\nconst value = 1\n',
      filename: '/repo/src/main.ts',
    },
    {
      code: '// @vitest-environment jsdom\n/**\n * Shared module for the status flex.\n * @file status-flex.ts\n */\n\nconst value = 1\n',
      filename: '/repo/src/shared/lib/status-flex.ts',
    },
    {
      code: 'const value = 1\n',
      filename: '/repo/src/shared/ui/storybook/catalog.stories.tsx',
      options: ignoreOptions,
    },
    {
      code: 'const value = 1\n',
      filename: '/repo/src/x/__tests__/tool-utils.ts',
      options: ignoreOptions,
    },
  ],
})
