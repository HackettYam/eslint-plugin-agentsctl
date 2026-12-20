/**
 * Type shapes of the unary operand accessors: the bounded shapes read off unary expression
 *  nodes in the condition rules.
 * @file operand-unary-types.ts
 */

import type { Rule } from 'eslint'

/** Describe the optional `operator` field read from a unary expression node. */
export type OperatorShape = { operator?: string }

/** Describe a negation node with both its operator and its accessible argument. */
export type UnaryShape = { argument?: Rule.Node | null | undefined, operator?: string }
