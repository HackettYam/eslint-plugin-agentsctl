/**
 * Describes the report types of `prefer-param-destructuring` (params family): payload for the
 *  first read and the message ready for `report`.
 * @file repeated-report-types.ts
 */

import type { Rule } from 'eslint'

/**
 * Carries the minimal report payload for a repeated-read finding: node and
 *  access label.
 */
export type RepeatedPayload = {
  data: { access: string },
  node: Rule.Node,
}

/**
 * Extends the payload with `messageId` so the report is ready for
 *  `context.report`.
 */
export type RepeatedReport = RepeatedPayload & { messageId: 'repeated' }
