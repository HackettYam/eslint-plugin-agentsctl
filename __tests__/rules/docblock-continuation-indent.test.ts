/**
 * Tests for `docblock-continuation-indent`: prose wraps inside a comment
 *  report flush continuation lines while the star-aligned extra blank,
 *  deeper wraps, tags and blanket directives stay valid.
 */

import { RuleTester } from 'eslint'

import { docblockContinuationIndent } from '../../src/rules/docblock-continuation-indent.js'

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })

ruleTester.run('docblock-continuation-indent', docblockContinuationIndent, {
  invalid: [
    {
      code: '/**\n * Shared constants for the family — the rule requires consuming the\n * imported ones.\n */\nconst value = 1\n',
      errors: [{ messageId: 'shallowWrap' }],
    },
    {
      code: '/**\n * @param plan The plan record the use case\n * finishes before returning.\n */\nfunction handler(plan) {}\n',
      errors: [{ messageId: 'shallowWrap' }],
    },
    {
      code: '/* Plain block comment whose sentence wraps\nwithout a marker keeps the run flush. */\nconst value = 1\n',
      errors: [{ messageId: 'shallowWrap' }],
    },
  ],
  valid: [
    { code: '/**\n * Single-line docblock never reports.\n */\nconst value = 1\n' },
    {
      code: '/**\n * Tag paragraphs continue under their parent line:\n *  the extra blank marks the wrap inside the comment.\n * @param plan The plan record the use case\n *  finishes before returning.\n */\nfunction handler(plan) {}\n',
    },
    {
      code: '/**\n * Two runs separated by a blank line restart\n *  the parent column per run.\n *\n * The second paragraph wraps its lines\n *  under its own parent.\n */\nconst value = 1\n',
    },
    { code: '/* eslint-disable no-console */\nconst value = 1\n' },
    { code: '/* v8 ignore next 2 */\nconst value = 1\n' },
    { code: '// Line comments stay out of the docblock contract.\nconst value = 1\n' },
  ],
})
