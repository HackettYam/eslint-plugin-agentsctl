/**
 * Derivation of the route composition contract from the declared directories: the inclusion
 *  mark of the routes directory, the pages label the messages display and the import
 *  allowlist of the definition file. The directories come from the consumer options
 *  (`definition-options.ts`).
 * @file definition-derive.ts
 */

import type { Rule } from 'eslint'
import path from 'node:path'

import { escapeRegExp } from '../escape-regexp.js'
import { posixOf } from '../repo-paths.js'

import { pagesDirOf, routesDirOf } from './definition-options.js'

/**
 * Reads the routes-directory inclusion mark for one run.
 * @param context Rule context whose options declare the routes directory.
 * @returns Filename inclusion mark (`/src/routes/`).
 */
const routesDirMarkOf = (context: Rule.RuleContext): string => `/${routesDirOf(context)}/`

/**
 * Reads the pages-directory label the messages display.
 * @param context Rule context whose options declare the pages directory.
 * @returns Label form (`src/pages/<route>`).
 */
const pagesLabelOf = (context: Rule.RuleContext): string => `${pagesDirOf(context)}/<route>`

/**
 * Builds the import allowlist of a route definition file: the router runtime plus the relative
 *  reach into the declared pages directory.
 * @param context Rule context whose options declare both directories.
 * @returns Allowlist pattern for import sources.
 */
const pagesImportMarkOf = (context: Rule.RuleContext): RegExp => {
  const rel = posixOf(path.relative(routesDirOf(context), pagesDirOf(context)))
  const base = escapeRegExp(rel.startsWith('.') ? rel : `./${rel}`)

  return new RegExp(`^(?:@tanstack/react-router|${base}/)`)
}

export {
  pagesImportMarkOf,
  pagesLabelOf,
  routesDirMarkOf,
}
