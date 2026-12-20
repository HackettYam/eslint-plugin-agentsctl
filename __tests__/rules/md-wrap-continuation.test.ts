/**
 * Tests for `md-wrap-continuation`: a wrapped paragraph reports its
 *  flush continuation lines while list-content alignment, blockquote
 *  markers and deeper indents stay valid. The markdown dialect runs
 *  through the `markdown/gfm` language and the `markdown` plugin.
 */

import markdown from '@eslint/markdown'
import { RuleTester } from 'eslint'

import { mdWrapContinuation } from '../../src/rules/md-wrap-continuation.js'

const ruleTester = new RuleTester({
  language: 'markdown/gfm',
  languageOptions: { frontmatter: 'yaml' },
  plugins: { markdown },
})

ruleTester.run('md-wrap-continuation', mdWrapContinuation, {
  invalid: [
    {
      code: '- "Local control-plane UI served by Vite on host in development and as static\nassets\nby the backend in production. All state comes from the backend API\n(`/api`, term) and never the filesystem.',
      errors: [
        { messageId: 'brokenWrap' },
        { messageId: 'brokenWrap' },
        { messageId: 'brokenWrap' },
      ],
    },
    {
      code: 'Wrapped paragraph opens with a sentence piece\nflush another line keeps the sentence broken.',
      errors: [{ messageId: 'brokenWrap' }],
    },
    {
      code: '- First list item wraps its sentence\nand the continuation stays flush at the marker column.',
      errors: [{ messageId: 'brokenWrap' }],
    },
  ],
  valid: [
    { code: 'Single-line paragraph never triggers the wrap contract.' },
    {
      code: '- "Local control-plane UI served by Vite on host in development and as static\n  assets by the backend in production. Views: runs, workspaces, worktrees and configuration\n  the SPA never accesses directly."',
    },
    {
      code: 'Plain paragraph wraps its continuation lines\n  two blanks deeper than the parent line start.',
    },
    {
      code: '> Blockquote paragraph wraps its continuation lines\n> aligned with the quote content column.',
    },
    {
      code: '```sh\npnpm dev:web # fence content is not a paragraph\n```',
    },
  ],
})
