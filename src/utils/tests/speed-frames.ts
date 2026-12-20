/**
 * Handles the test frame family of the speed contract (`vitest-speed-budget`): callee
 *  declaring a vitest frame (`it`/`test`/`bench`/`describe`..., including chained calls such as
 *  `test.each(rows)(...)`) and the EXPLICIT per-case budget - numeric third argument, `{
 *  timeout }` object or `vi.setConfig`. The budget primitives live in `speed-values.ts`.
 * @file speed-frames.ts
 */

import type { Rule } from 'eslint'

import { isNull } from '../predicates.js'

import type { CoverageFinding } from './coverage-object-types.js'
import { SKIP_RECEIVERS } from './skip-ban-constants.js'
import { chainScan } from './skip-ban.js'
import { fromTimeoutProps, numberArgFindings } from './speed-values.js'

/**
 * Collects budget findings from the arguments of a test frame call.
 * @param args Argument nodes examined as options object or numeric timeout.
 * @param max Maximum millisecond budget allowed for one case.
 * @returns Findings for every argument that declares an over-budget timeout.
 */
export const frameCallFindings = (
  args: readonly Rule.Node[],
  max: number,
): CoverageFinding[] => {
  return args.flatMap((arg, index) => {
    const isOptionsObject = arg.type === 'ObjectExpression'
    const argFindings = (
      isOptionsObject
        ? fromTimeoutProps(arg, max)
        : numberArgFindings(
          arg,
          index,
          max,
        )
    )

    return argFindings
  })
}

/**
 * Checks whether the callee declares a test frame of the framework.
 * @param callee Callee node resolved one level for chained calls.
 * @returns `true` when the chain base is a known test receiver.
 */
export const isFrameCallee = (callee: Rule.Node): boolean => {
  /*
   * Chained call (`test.each(rows)(...)`): the inner callee is the SAME
   *  vitest frame; only one level is unwrapped, reusing the resolution from
   *  `skip-ban.ts`.
   */
  const isWrappedCall = callee.type === 'CallExpression'
  const direct = isWrappedCall ? (callee.callee as Rule.Node) : callee
  const { base } = chainScan(direct)
  const isFrame = !isNull(base) && SKIP_RECEIVERS.has(base)

  return isFrame
}

/**
 * Collects budget findings from a `vi.setConfig({ testTimeout... })` call.
 * @param callee Callee node inspected for the `vi.setConfig` chain.
 * @param args Call arguments whose first object may declare timeouts.
 * @param max Maximum millisecond budget allowed by the contract.
 * @returns Findings for timeout properties that exceed the allowed budget.
 */
export const setConfigFindings = (
  callee: Rule.Node,
  args: readonly unknown[],
  max: number,
): CoverageFinding[] => {
  const { base, props } = chainScan(callee)
  const isSetConfig = base === 'vi' && props.join('.') === 'setConfig'
  if (!isSetConfig) return []
  const [first] = args
  const config = first as Rule.Node | undefined
  const isOptions = config?.type === 'ObjectExpression'
  if (!isOptions) return []

  return fromTimeoutProps(config, max)
}
