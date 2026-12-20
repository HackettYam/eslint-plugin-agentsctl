/**
 * Report helpers for the ported `eslint-plugin-jsdoc` rules, porting the vendor `makeReport`
 *  loc semantics: a finding with a tag anchors at the tag line (the comment start line plus
 *  the zero-based source line of the tag, column zero) and a finding without a tag anchors at
 *  the comment node itself.
 * @file jsdoc-model-report.ts
 */

import type { Rule } from 'eslint'

import { asReportNode } from '../components/node.js'

import type { JsdocCommentNode, TagLineReport } from './jsdoc-model-types.js'

/**
 * Reports a finding anchored at the comment node (the vendor report without a JSDoc location).
 * @param context Rule context that reports the finding.
 * @param comment Comment node that anchors the finding.
 * @param messageId Message id declared in the rule metadata.
 */
export const reportAtComment = (
  context: Rule.RuleContext,
  comment: JsdocCommentNode,
  messageId: string,
): void => {
  context.report({
    messageId,
    node: asReportNode(comment),
  })
}

/**
 * Reports a finding anchored at the line of a tag inside the comment (the vendor report with
 *  a tag location: the comment start line plus the zero-based source line, column zero).
 * @param context Rule context that reports the finding.
 * @param report Finding bundle: the comment anchor, the tag whose line offsets the anchor and
 *  the message id declared in the rule metadata.
 */
export const reportAtTagLine = (
  context: Rule.RuleContext,
  report: TagLineReport,
): void => {
  const {
    comment,
    messageId,
    tag,
  } = report
  const anchorLine = tag.source.at(0)?.number ?? 0
  const lineNumber = comment.loc.start.line + anchorLine

  context.report({
    loc: {
      end: {
        column: 0,
        line: lineNumber,
      },
      start: {
        column: 0,
        line: lineNumber,
      },
    },
    messageId,
    node: asReportNode(comment),
  })
}
