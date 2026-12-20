/**
 * Constants of the suite-trimming ban family (`no-skipped-tests`): the test framework
 *  receivers, the banned chain properties and the bare banned aliases.
 * @file skip-ban-constants.ts
 */

/** Lists the known receivers of the test framework (vitest). */
export const SKIP_RECEIVERS = new Set([
  'bench',
  'context',
  'ctx',
  'describe',
  'it',
  'suite',
  't',
  'task',
  'test',
])

/** Collects the properties banned in ANY link of the test chain. */
export const SKIP_PROPERTIES = new Set([
  'only',
  'runIf',
  'skip',
  'skipIf',
  'todo',
])

/** Lists the bare aliases (standalone identifier callee) that are banned. */
export const BARE_SKIP_CALLEES = new Set([
  'xdescribe',
  'xit',
  'xtest',
])
