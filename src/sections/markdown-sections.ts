/**
 * Adopts the Markdown content contract: the `recommended` surface of `@eslint/markdown` (17
 *  rules), applied to the rule-adjacent documentation scope (every markdown file under the
 *  platform tree, plus the root-level markdown files). The surface guards the md content
 *  itself: heading structure (increment, single H1, ATX space), literal integrity (links,
 *  images, label references, definitions, emphasis) and GFM table shape. Language: the block
 *  pins `markdown/gfm` — the repo writes GitHub-Flavored Markdown (tables) and
 *  `table-column-count` needs the GFM grammar — plus `languageOptions.frontmatter: 'yaml'` so
 *  YAML frontmatter parses as data instead of prose. Wrap contract
 *  (`agentsctl/md-wrap-continuation`, local rule): every continuation line of one paragraph
 *  carries extra indent beyond the parent — plain paragraphs two blanks deeper, list items
 *  aligned at the content column — so a wrapped sentence is visibly a wrap and not a broken
 *  line; blockquote `>` markers never count as indent. Whole-file budget
 *  (`agentsctl/max-file-lines`, local rule): every markdown file in the scope stays at 300
 *  physical lines — the surplus story is EXTRACTED into additional markdown files (a section
 *  split), never trimmed. The root `AGENTS.md` carries the STRICTER tier (`agentsMdRules`):
 *  it is the OpenCode agent-context hub loaded whole by every session, so it is an INDEX —
 *  core rules plus references to the dedicated topic docs — capped at 180 lines by its own
 *  hosting block (the later flat-config entry wins over the general markdown block). NO
 *  PROCESSOR: code blocks are NOT linted (an ESLint run may apply `markdown/markdown` OR the
 *  content rules, never both). Code stays governed by the TS scopes; prose by this section. No
 *  conflict with the other authorities on markdown: `agentsctl validate` (registry frontmatter,
 *  body budget), `agentsctl skill audit` (portability) and the resource templates own their
 *  contracts; this section only guards prose structure. The reference material (`docs/**`) and
 *  the resource corpus (`skills/`, `templates/`) stay outside the scope by decision.
 * @file markdown-sections.ts
 */

import type { Linter } from 'eslint'

export const markdownRules: Linter.RulesRecord = {
  'agentsctl/max-file-lines': ['error', { max: 300 }],
  'agentsctl/md-wrap-continuation': 'error',
  'markdown/fenced-code-language': 'error',
  'markdown/heading-increment': 'error',
  'markdown/no-duplicate-definitions': 'error',
  'markdown/no-empty-definitions': 'error',
  'markdown/no-empty-images': 'error',
  'markdown/no-empty-links': 'error',
  'markdown/no-invalid-label-refs': 'error',
  'markdown/no-missing-atx-heading-space': 'error',
  'markdown/no-missing-label-refs': 'error',
  'markdown/no-missing-link-fragments': 'error',
  'markdown/no-multiple-h1': 'error',
  'markdown/no-reference-like-urls': 'error',
  'markdown/no-reversed-media-syntax': 'error',
  'markdown/no-space-in-emphasis': 'error',
  'markdown/no-unused-definitions': 'error',
  'markdown/require-alt-text': 'error',
  'markdown/table-column-count': 'error',
}

/*
 * The ROOT AGENTS.md tier of the file budget: the agent-context hub is an INDEX (core
 *  rules plus references to the dedicated topic docs), so its cap is stricter than the
 *  general markdown 300 — the hub hosting block applies this record (the later
 *  flat-config entry wins over the general markdown block). Same rules, lower budget.
 */
export const agentsMdRules: Linter.RulesRecord = {
  ...markdownRules,
  'agentsctl/max-file-lines': ['error', { max: 180 }],
}
