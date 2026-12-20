/**
 * Constants of the component module boundary: the exempt file matchers and the module
 *  statement kinds that pass the `no-component-logic` guard without inspection.
 * @file module-boundary-constants.ts
 */

/** Match TanStack route definition files under `src/routes` that the module guard leaves alone. */
export const ROUTE_FILE = /\/src\/routes\/[^/]+\.tsx$/

/** Match component files whose PascalCase basename marks them as the guard's target. */
export const PASCAL_FILE = /\/([A-Z][A-Za-z0-9]*)\.tsx$/

/** List the module statement types that pass the guard without inspection. */
export const BOUNDARY_KINDS = new Set([
  'ExportAllDeclaration',
  'ExportDefaultDeclaration',
  'ImportDeclaration',
])
