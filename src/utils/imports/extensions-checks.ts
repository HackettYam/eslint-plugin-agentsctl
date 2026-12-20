/**
 * Source checks of the `no-import-extensions` rule: the specifier value of static
 *  declarations, the first argument of dynamic imports and test mocks, and the `vi.mock`
 *  gate — every value node carrying a relative script extension reports `extensionless`.
 * @file extensions-checks.ts
 */

import type { Rule } from 'eslint'

import { asLooseNode } from '../components/node.js'
import { asArray, isString } from '../predicates.js'

import { isViMockCall } from './extensions-mock.js'
import type { ValueNode } from './extensions-shape.js'
import { hasScriptExtension } from './extensions-specifier.js'

/**
 * Reports one `extensionless` finding on the value node that carried the script extension.
 * @param context Rule context that reports the finding.
 * @param node Import, export or mock node whose specifier carries the extension.
 */
const reportAt = (context: Rule.RuleContext, node: Rule.Node): void => {
  context.report({ messageId: 'extensionless', node })
}

/**
 * Checks the first argument of a value call (dynamic `import()` and test mocks): a relative
 *  script extension in the specifier reports.
 * @param context Rule context that reports the finding.
 * @param node Call-shaped node whose first argument carries the specifier.
 */
export const checkFirstArgument = (context: Rule.RuleContext, node: Rule.Node): void => {
  const { arguments: args } = asLooseNode(node)
  const [first] = asArray(args)
  const value = (first as ValueNode | undefined)?.value
  if (!isString(value)) return
  if (hasScriptExtension(value)) reportAt(context, node)
}

/**
 * Checks the source of a static declaration (import and export-from): a relative script
 *  extension in the specifier reports.
 * @param context Rule context that reports the finding.
 * @param node Import or export declaration node whose source carries the specifier.
 */
export const checkStaticSource = (context: Rule.RuleContext, node: Rule.Node): void => {
  const { source } = node as { source?: ValueNode | undefined }
  const value = source?.value
  if (!isString(value)) return
  if (hasScriptExtension(value)) reportAt(context, node)
}

/**
 * Checks a call that may be a test mock (`vi.mock`/`vi.doMock`): only mock calls reach the
 *  first-argument check, other calls stay out.
 * @param context Rule context that reports the finding.
 * @param node Call-expression node tested for the mock callee shape.
 */
export const checkViMockSource = (context: Rule.RuleContext, node: Rule.Node): void => {
  if (!isViMockCall(node)) return
  checkFirstArgument(context, node)
}
