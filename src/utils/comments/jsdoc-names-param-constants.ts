/**
 * Scoped constants of the `agentsctl/jsdoc-names` parameter family: the option gates, the
 *  option-regex match groups, the zero-based source-line offset and the node allowlist the
 *  check visitor reads.
 * @file jsdoc-names-param-constants.ts
 */

/** Capture group of the regex body inside the vendor option regex string. */
export const MATCH_PATTERN_GROUP = 1

/** Capture group of the regex flags inside the vendor option regex string. */
export const MATCH_FLAGS_GROUP = 2

/**
 * Offset the vendor applies to a tag source line to reach the report line: the vendor
 *  `tag.source[0].number - 1` of the missing-property placement.
 */
export const ZERO_BASED_SOURCE_OFFSET = -1

/** Allowed node list of the vendor rule (the visitor selector defaults). */
export const ALLOWED_PARAM_NODE_TYPES = [
  'ArrowFunctionExpression',
  'FunctionDeclaration',
  'FunctionExpression',
  'TSDeclareFunction',
  'TSMethodSignature',
  'TSPropertySignature',
] as const
