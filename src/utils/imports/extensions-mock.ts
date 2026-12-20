/**
 * Recognises `vi.mock` and `vi.doMock` callees by shape alone, without a module resolver, so
 *  both lint engines agree.
 * @file extensions-mock.ts
 */

import { typeOf } from '../ast/guards.js'
import { asLooseNode, isNode } from '../components/node.js'

const isCallExpression = (value: unknown): boolean => (typeOf(value) === 'CallExpression')

const isMemberExpression = (value: unknown): boolean => (typeOf(value) === 'MemberExpression')

/**
 * Checks whether a value is a `vi.mock` or `vi.doMock` call by inspecting the callee shape.
 * @param value Candidate node examined as a call expression with a member callee.
 * @returns True when the callee is a member expression owned by `vi` with a mock property.
 */
const isViMockCall = (value: unknown): boolean => {
  if (!isCallExpression(value)) return false
  const { callee } = asLooseNode(value)
  if (!isMemberExpression(callee)) return false
  const { expression, property } = asLooseNode(callee)
  const isViOwner = isNode(expression) && expression.type === 'Identifier' && expression.name === 'vi'
  const isMockProperty = (
    isNode(property) && (property.name === 'mock' || property.name === 'doMock')
  )

  return isViOwner && isMockProperty
}

export { isViMockCall }
