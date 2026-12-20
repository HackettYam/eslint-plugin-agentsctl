/**
 * Publish the component detection walk that `one-component-per-file` uses across statements,
 *  exports and wrappers.
 * @file one-per-file.ts
 */

export { fnName } from './one-per-file-name.js'

export { isComponent } from './one-per-file-component.js'

export { isFnLike } from './one-per-file-types.js'

export { statementComponents } from './one-per-file-statement.js'

export { unwrapExport } from './one-per-file-unwrap.js'
