/**
 * Native date APIs (`no-native-date`): `new Date`, the `Date` statics and `Intl.DateTimeFormat`
 *  never appear in platform code — every timestamp, parse/format and zone query goes through
 *  the platform date module (`apps/shared/date`, the Temporal API home), so the date handling
 *  stays centralized, typed and locale-aware. The constructor and the legacy call share the
 *  `Date` finding, member access on `Date` covers the statics (`Date.now`, `Date.UTC`), the
 *  `TSTypeReference` visitor covers the type positions (`const x: Date`), and the `Intl`
 *  member chain covers the formatter. The checks live in `utils/dates/native-date.ts`.
 * @file no-native-date.ts
 */

import type { Rule } from 'eslint'

import {
  checkDateCallee,
  checkDateMember,
  checkDateType,
} from '../utils/dates/native-date.js'

export const noNativeDate: Rule.RuleModule = {
  create(context) {
    return {
      CallExpression: (node) => checkDateCallee(context, node),
      MemberExpression: (node) => checkDateMember(context, node),
      NewExpression: (node) => checkDateCallee(context, node),
      TSTypeReference: (node: Rule.Node) => checkDateType(context, node),
    }
  },
  meta: {
    docs: {
      description: 'Native date APIs are forbidden: dates go through the platform date module (Temporal).',
    },
    messages: {
      dateUsage: 'Native `Date` is forbidden: use the platform date module (`apps/shared/date`, Temporal API) — `nowIso`, `nowEpochMs`, `instantFromIso`, `instantToIso` and family.',
      intlUsage: 'Native `Intl.DateTimeFormat` is forbidden: format through the platform date module (`apps/shared/date` — `formatInstantTime`, `formatInstantDate`, `formatInstantDateTime`).',
    },
    schema: [],
    type: 'problem',
  },
}
