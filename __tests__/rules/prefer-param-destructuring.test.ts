/**
 * Exercise `prefer-param-destructuring`: parameter properties read twice inside a declared function
 *  must be destructured once at the top of the body, with the reads switched to the local name;
 *  arrows, methods, writes, optional chaining and computed access stay out, while collisions and
 *  keywords derive a safe local name.
 */

import { RuleTester } from 'eslint'
import { parser } from 'typescript-eslint'

import { preferParamDestructuring } from '../../src/rules/prefer-param-destructuring.js'

const ruleTester = new RuleTester({
  languageOptions: {
    parser,
    parserOptions: { ecmaFeatures: { jsx: true } },
    sourceType: 'module',
  },
})

ruleTester.run('prefer-param-destructuring', preferParamDestructuring, {
  invalid: [
    {
      code: 'function finishPlan(planDraft) {\n  return planDraft.contents + planDraft.contents\n}\n',
      errors: [{ messageId: 'repeated' }],
      output: 'function finishPlan(planDraft) {\n  const { contents } = planDraft\n  return contents + contents\n}\n',
    },
    {
      code: 'function run(plan) {\n  const a = plan.contents\n  const b = plan.target\n  return [a, b, plan.contents, plan.target]\n}\n',
      errors: [{ messageId: 'repeated' }],
      output: 'function run(plan) {\n  const { contents, target } = plan\n  const a = contents\n  const b = target\n  return [a, b, contents, target]\n}\n',
    },
    {
      code: 'function run(plan) {\n  const contents = 1\n  return plan.contents + plan.contents + contents\n}\n',
      errors: [{ messageId: 'repeated' }],
      output: 'function run(plan) {\n  const { contents: planContents } = plan\n  const contents = 1\n  return planContents + planContents + contents\n}\n',
    },
    {
      code: "function run(plan) {\n  'use strict'\n  return plan.contents + plan.contents\n}\n",
      errors: [{ messageId: 'repeated' }],
      output: "function run(plan) {\n  'use strict'\n  const { contents } = plan\n  return contents + contents\n}\n",
    },
    {
      code: 'function run(plan) {\n  return plan.default + plan.default\n}\n',
      errors: [{ messageId: 'repeated' }],
      output: 'function run(plan) {\n  const { default: planDefault } = plan\n  return planDefault + planDefault\n}\n',
    },
    {
      code: 'function run(plan) {\n  plan.target = 1\n  return plan.contents + plan.contents\n}\n',
      errors: [{ messageId: 'repeated' }],
      output: 'function run(plan) {\n  const { contents } = plan\n  plan.target = 1\n  return contents + contents\n}\n',
    },
    {
      code: 'const handlers = {\n  run(plan) {\n    return plan.id + plan.id\n  },\n}\n',
      errors: [{ messageId: 'repeated' }],
      output: 'const handlers = {\n  run(plan) {\n    const { id } = plan\n    return id + id\n  },\n}\n',
    },
    {
      code: 'function pair(first, second) {\n  return first.id + second.id + first.id + second.id\n}\n',
      errors: [{ messageId: 'repeated' }],
      output: 'function pair(first, second) {\n  const { id } = first\n  const { id: secondId } = second\n  return id + secondId + id + secondId\n}\n',
    },
    {
      code: 'function run(plan: Plan | Extra) {\n  return plan.contents + plan.contents\n}\n',
      errors: [{ messageId: 'repeated' }],
      output: 'function run(plan: Plan | Extra) {\n  const { contents } = plan\n  return contents + contents\n}\n',
    },
    {
      code: 'function run(plan: Plan & Extra) {\n  return plan.contents + plan.contents\n}\n',
      errors: [{ messageId: 'repeated' }],
      output: 'function run(plan: Plan & Extra) {\n  const { contents } = plan\n  return contents + contents\n}\n',
    },
    {
      code: 'function run(plan) {\n  return plan /* keep */ .contents + plan.contents\n}\n',
      errors: [{ messageId: 'repeated' }],
      output: null,
    },
  ],
  valid: [
    { code: 'function run(plan) {\n  return plan.contents + plan.target\n}\n' },
    { code: 'const run = (plan) => plan.contents + plan.contents\n' },
    {
      code: 'function outer(job) {\n  const inner = (job) => job.id + job.id\n  return job.id\n}\n',
    },
    { code: 'function run(plan) {\n  plan.save()\n  return plan.contents\n}\n' },
    { code: 'function run(plan) {\n  plan.contents = 1\n  return plan.contents + plan.contents\n}\n' },
    { code: 'function run(plan) {\n  plan = next\n  return plan.contents + plan.contents\n}\n' },
    { code: 'function run(plan) {\n  return plan?.contents ?? plan?.contents\n}\n' },
    { code: "function run(plan) {\n  return plan['contents'] + plan['contents']\n}\n" },
    { code: 'function run(plan: unknown) {\n  return plan.contents + plan.contents\n}\n' },
    { code: 'function run(plan: Plan | null) {\n  return plan.contents + plan.contents\n}\n' },
    { code: 'function run(plan?: Plan) {\n  return plan.contents + plan.contents\n}\n' },
    { code: 'function run([contents]) {\n  return contents + contents\n}\n' },
    { code: 'function run({ contents }) {\n  return contents + contents\n}\n' },
    { code: 'function ping() {}\n' },
  ],
})
