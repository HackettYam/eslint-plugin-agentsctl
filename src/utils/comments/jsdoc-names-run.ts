/**
 * Check runner of the `agentsctl/jsdoc-names` family: the node-independent ported
 *  `eslint-plugin-jsdoc` checks in their composed order over one parsed entry (the check
 *  order keeps the escape check last: its per-tag loop mutates the parsed tag descriptions
 *  live, exactly as the vendor rule does inside its own pass). The parameter-name check is
 *  NOT here: it is node-gated (the vendor flat-visitor contexts) and the rule runs it from
 *  its own claim (`claimParamEntry`), so a wrapper claim never suppresses the check the
 *  declaration node runs later. The duplicate/extra reports live in
 *  `jsdoc-names-param-duplicates.ts`, the branch ladder in `jsdoc-names-param-branches.ts`,
 *  the destructured-root validation in `jsdoc-names-param-destructure.ts`, the mismatch
 *  tail in `jsdoc-names-param-mismatch.ts` and the deep path validation in
 *  `jsdoc-names-param-paths.ts`.
 * @file jsdoc-names-run.ts
 */

import type { Rule } from 'eslint'

import type { JsdocEntry } from './jsdoc-model-types.js'
import {
  claimAttachedEntry,
  createJsdocVisitState,
  unclaimedJsdocEntries,
} from './jsdoc-model-visit.js'
import { runEmptyCheck } from './jsdoc-names-empty.js'
import { runEscapeCheck } from './jsdoc-names-escape.js'
import { runParamCheck } from './jsdoc-names-param-check.js'
import type { LooseParamNode } from './jsdoc-names-param-node-types.js'
import { claimParamEntry } from './jsdoc-names-param-nodes.js'
import { runPropertyCheck } from './jsdoc-names-property.js'
import type { NamesRunner } from './jsdoc-names-run-types.js'
import { runTagCheck } from './jsdoc-names-tag.js'
import { runTemplateCheck } from './jsdoc-names-template.js'

/**
 * Runs the node-independent checks over one parsed entry.
 * @param entry Parsed entry the checks run over.
 * @param node Visitor node the comment attached to, `null` for the unclaimed tail.
 * @param context Rule context that reports the findings.
 */
export const runNamesChecks = (
  entry: JsdocEntry,
  node: unknown,
  context: Rule.RuleContext,
): void => {
  runPropertyCheck(entry, context)
  runTagCheck(
    entry,
    node,
    context,
  )
  runTemplateCheck(
    entry,
    node,
    context,
  )
  runEmptyCheck(entry, context)
  runEscapeCheck(entry, context)
}

/**
 * Creates the runner of the rule module: the visit state and the two claims of one visited
 *  node live here (the parameter claim first — the vendor flat-visitor wiring — then the
 *  comment claim), and the rule composes the two visitors as thin one-expression calls.
 * @param context Rule context that reports the findings.
 * @returns The runner with the `visit` and `tail` operations.
 */
export const createNamesRunner = (context: Rule.RuleContext): NamesRunner => {
  const { sourceCode } = context
  const visitState = createJsdocVisitState()

  return {
    tail: () => {
      for (const entry of unclaimedJsdocEntries(sourceCode, visitState)) {
        runNamesChecks(
          entry,
          null,
          context,
        )
      }
    },
    visit: (node) => {
      const paramEntry = claimParamEntry(
        sourceCode,
        node as LooseParamNode,
        visitState,
      )
      if (paramEntry) {
        runParamCheck(
          paramEntry,
          node as LooseParamNode,
          context,
        )
      }

      const entry = claimAttachedEntry(
        sourceCode,
        node,
        visitState,
      )
      if (entry) {
        runNamesChecks(
          entry,
          node,
          context,
        )
      }
    },
  }
}
