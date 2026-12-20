/**
 * Exercise the `no-native-date` rule over every native date surface: the `Date` constructor and
 *  legacy call, the `Date` statics, the `Date` type positions and the `Intl.DateTimeFormat`
 *  chain — while the date-module calls and unrelated identifiers stay free.
 */

import { RuleTester } from 'eslint'
import { parser } from 'typescript-eslint'

import { noNativeDate } from '../../src/rules/no-native-date.js'

const ruleTester = new RuleTester({
  languageOptions: {
    parser,
    parserOptions: { ecmaFeatures: { jsx: true } },
    sourceType: 'module',
  },
})

ruleTester.run('no-native-date', noNativeDate, {
  invalid: [
    {
      code: 'const stamp = new Date().toISOString()\n',
      errors: [{ messageId: 'dateUsage' }],
    },
    {
      code: 'const stamp = new Date(iso)\n',
      errors: [{ messageId: 'dateUsage' }],
    },
    {
      code: 'const legacy = Date(iso)\n',
      errors: [{ messageId: 'dateUsage' }],
    },
    {
      code: 'const ms = Date.now()\n',
      errors: [{ messageId: 'dateUsage' }],
    },
    {
      code: 'const parsed = Date.parse(iso)\n',
      errors: [{ messageId: 'dateUsage' }],
    },
    {
      code: 'const base = Date.UTC(2026, 0, 1)\n',
      errors: [{ messageId: 'dateUsage' }],
    },
    {
      code: 'const time = new Intl.DateTimeFormat("es").format(stamp)\n',
      errors: [{ messageId: 'intlUsage' }],
    },
    {
      code: 'const zones = Intl.DateTimeFormat.supportedLocalesOf(["es"])\n',
      errors: [{ messageId: 'intlUsage' }],
    },
    {
      code: 'const stamp: Date = read()\n',
      errors: [{ messageId: 'dateUsage' }],
    },
    {
      code: 'function stamp(): Date {\n  return read()\n}\n',
      errors: [{ messageId: 'dateUsage' }],
    },
    {
      code: 'const stamps: Date[] = read()\n',
      errors: [{ messageId: 'dateUsage' }],
    },
    {
      code: 'const stamp = read() as Date\n',
      errors: [{ messageId: 'dateUsage' }],
    },
  ],
  valid: [
    'const stamp = nowIso()\n',
    'const ms = nowEpochMs()\n',
    'const instant = instantFromIso(iso)\n',
    'const label = formatInstantTime(instant, { locale: "es" })\n',
    'const parsed = Temporal.Instant.from(iso)\n',

    // An identifier that only contains the name (`updatedAt`, `lastDate`) is not the global.
    'const updatedAt = read()\n',
    'const lastDate = read()\n',
    'const record = { Date: "field name", updatedAt: 1 }\n',
  ],
})
