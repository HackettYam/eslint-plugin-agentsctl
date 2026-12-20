/**
 * Object member indexing of the property relocation inputs of the tag-name check of
 *  `agentsctl/jsdoc-names`, ported from the `eslint-plugin-jsdoc` `check-tag-names` rule:
 *  the member name reader and the first-name-wins index of the attached object.
 * @file jsdoc-names-tag-relocation-index.ts
 */

import type { Rule } from 'eslint'

import { isEquals, isString } from '../predicates.js'

import type { LoosePropertyNode } from './jsdoc-names-tag-relocation-index-types.js'

/**
 * Reads the member name of an object member (the vendor `getObjectMemberName`: identifier
 *  keys and string literals, with the computed non-literal keys exempt).
 * @param member Loose member node of the object.
 * @returns The member name, `undefined` when the member carries none.
 */
const getObjectMemberName = (member: LoosePropertyNode): string | undefined => {
  const isPropertyMember = (
    isEquals(member.type, 'Property')
    || isEquals(member.type, 'TSPropertySignature')
  )
  if (!isPropertyMember) {
    return undefined
  }

  const isComputedNonLiteral = Boolean(member.computed) && !isEquals(member.key.type, 'Literal')
  if (isComputedNonLiteral) {
    return undefined
  }

  if (isEquals(member.key.type, 'Identifier')) {
    return member.key.name
  }

  return (
    isEquals(member.key.type, 'Literal') && isString(member.key.value)
      ? member.key.value
      : undefined
  )
}

/**
 * Indexes the members of an object (the vendor `indexObjectMembers`: first name wins).
 * @param members Loose member nodes of the object.
 * @returns Name-to-member map of the object.
 */
export const indexObjectMembers = (members: unknown[]): Map<string, Rule.Node> => {
  const properties = new Map<string, Rule.Node>()
  for (const member of members) {
    const name = getObjectMemberName(member as LoosePropertyNode)
    if (!name || properties.has(name)) {
      continue
    }

    properties.set(name, member as Rule.Node)
  }

  return properties
}
