/**
 * Exercise `no-param-destructuring`: declared functions must take the whole parameter and
 *  destructure inside the body; a destructured signature is reported with a fix that preserves
 *  annotations and defaults,
 *  derives the local name from the type and suffixes collisions, while inline arrows and body-less
 *  overloads are exempt or reported without a fix.
 */

import { RuleTester } from 'eslint'
import { parser } from 'typescript-eslint'

import { noParamDestructuring } from '../../src/rules/no-param-destructuring.js'

const ruleTester = new RuleTester({
  languageOptions: {
    parser,
    parserOptions: { ecmaFeatures: { jsx: true } },
    sourceType: 'module',
  },
})

ruleTester.run('no-param-destructuring', noParamDestructuring, {
  invalid: [
    {
      code: 'export function View({ open }: ViewProps) {\n  return open\n}\n',
      errors: [{ messageId: 'destructured' }],
      output: 'export function View(props: ViewProps) {\n  const { open } = props\n  return open\n}\n',
    },
    {
      code: 'function helper({ a, b }) {\n  return a + b\n}\n',
      errors: [{ messageId: 'destructured' }],
      output: 'function helper(props) {\n  const { a, b } = props\n  return a + b\n}\n',
    },
    {
      code: 'function helper({ a } = {}) {\n  return a\n}\n',
      errors: [{ messageId: 'destructured' }],
      output: 'function helper(props = {}) {\n  const { a } = props\n  return a\n}\n',
    },
    {
      code: 'function pair([first, second]) {\n  return first\n}\n',
      errors: [{ messageId: 'destructured' }],
      output: 'function pair(args) {\n  const [first, second] = args\n  return first\n}\n',
    },
    {
      code: 'function merge({ a }: Alpha, { b }: Beta) {\n  return [a, b]\n}\n',
      errors: [{ messageId: 'destructured' }],
      output: 'function merge(alpha: Alpha, beta: Beta) {\n  const { a } = alpha\n  const { b } = beta\n  return [a, b]\n}\n',
    },
    {
      code: 'function View({ open }: ViewProps) {\n  const props = 1\n  return open + props\n}\n',
      errors: [{ messageId: 'destructured' }],
      output: 'function View(props2: ViewProps) {\n  const { open } = props2\n  const props = 1\n  return open + props\n}\n',
    },
    {
      code: 'function helper({ a }: Alpha) { /* keep */\n  return a\n}\n',
      errors: [{ messageId: 'destructured' }],
      output: 'function helper(alpha: Alpha) { /* keep */\n  const { a } = alpha\n  return a\n}\n',
    },
    {
      code: 'function noop({ a }: Alpha) {}\n',
      errors: [{ messageId: 'destructured' }],
      output: 'function noop(alpha: Alpha) {\n  const { a } = alpha\n}\n',
    },
    {
      code: 'const handlers = {\n  run({ a }: Alpha) {\n    return a\n  },\n}\n',
      errors: [{ messageId: 'destructured' }],
      output: 'const handlers = {\n  run(alpha: Alpha) {\n    const { a } = alpha\n    return a\n  },\n}\n',
    },
  ],
  valid: [
    { code: 'function View(props: ViewProps) {\n  const { open } = props\n  return open\n}\n' },
    { code: 'const View = ({ open }: ViewProps) => open\n' },
    {
      code: 'function View(props: ViewProps) {\n  return props.items.map(({ id }: Item) => id)\n}\n',
    },
    { code: 'function ping() {}\n' },
    { code: 'function echo(value: string) { return value }\n' },
    { code: 'const handlers = { run(props: Alpha) { return props.a } }\n' },
    { code: 'declare function pick(props: Alpha): void\n' },

    /**
     * Skip an ambient signature with no body (TSDeclareFunction), because there is no body where
     *  the parameter could be destructured.
     */
    { code: 'declare function pick({ a }: Alpha): void\n' },
    { code: "function echo(value: string = '') { return value }\n" },
    { code: 'const pair = ([first]: number[]) => first\n' },
  ],
})
