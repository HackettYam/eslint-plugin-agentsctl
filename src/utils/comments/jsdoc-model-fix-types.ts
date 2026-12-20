/**
 * Types of the comment mutation fixers of the ported `eslint-plugin-jsdoc` rules: the
 *  vendor anchor shape, the finding descriptor (`reportJSDoc` argument surface ported to
 *  rule message ids) and the mutation-fix input bundle the reporter builds.
 * @file jsdoc-model-fix-types.ts
 */

import type { JsdocBlockWithInline } from '@es-joy/jsdoccomment'
import type { Spec } from 'comment-parser'
import type { Rule } from 'eslint'

import type { JsdocEntry } from './jsdoc-model-types.js'

/** Vendor `jsdocLoc` anchor: a tag (its first source line) or a relative line number. */
export type JsdocLocAnchor = Spec | { column?: number, line: number }

/** Inline location shape the anchor resolves into (the estree `SourceLocation`). */
export type AnchorLoc = {
  end: { column: number, line: number },
  start: { column: number, line: number },
}

/** Suggestion descriptor: vendor shape ported with a mutation applied to the block clone. */
export type SuggestionMutation = {
  /** Suggestion description ESLint shows in the editor. */
  desc: string,

  /** Token mutation applied to the block clone when the suggestion applies. */
  mutate: (block: JsdocBlockWithInline) => void,
}

/** One ported finding: the vendor `reportJSDoc` argument surface with a rule message id. */
export type JsdocFinding = {
  /** Placeholder values interpolated into the rule message. */
  data?: Record<string, string> | undefined,

  /** Custom fixer replacing the mutation fixer (the relocation and preference fixers). */
  fixer?: Rule.ReportFixer | undefined,

  /** Vendor anchor: tag line, relative line, or the comment itself when omitted. */
  jsdocLoc?: JsdocLocAnchor | undefined,

  /** Message id declared in the rule metadata. */
  messageId: string,

  /** Token mutation of the main fixer (applied to the block clone). */
  mutate?: ((block: JsdocBlockWithInline) => void) | undefined,

  /** Whether the tag line copies rewire the block source before stringify. */
  specRewire?: boolean | undefined,

  /** Suggestion descriptors (the vendor suggestions array). */
  suggestions?: SuggestionMutation[] | undefined,
}

/** Input bundle of the mutation fix application (the vendor `makeFix` arguments). */
export type MutationFixInput = {
  /** Parsed entry the fixer operates over. */
  entry: JsdocEntry,

  /** ESLint fixer of the applied fix. */
  fixer: Rule.RuleFixer,

  /** Token mutation applied to the block clone (mutates in place). */
  mutate: (block: JsdocBlockWithInline) => void,

  /** Whether the tag line copies rewire the block source before stringify. */
  specRewire: boolean,
}
