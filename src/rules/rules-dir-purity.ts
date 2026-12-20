/**
 * Rules directory purity (`rules-dir-purity`): each file inside the package `src/rules/**`
 *  defines ONLY the module of its rule (`export const <name> = { meta, create }`), and the
 *  interior of `create` only COMPOSES — option/scope gates (early `if` returns), thin
 *  single-expression aliases and one-expression listeners that delegate to the family.
 *  Helper functions, consts, classes, enums, namespaces, inline walkers, loops and
 *  block-bodied listeners AND THE TYPES (options and shapes as type aliases) live in
 *  `src/utils/**`, a permanent obligation: helpers and domain contracts are anchored there,
 *  by family, and the rule module only composes listeners with that family. This rule is
 *  the structural enforcement: any other definition inside rules/ — at module level
 *  (`helper`) or inside create (`logic`/`statement`/`listener`) — is an immediate gate
 *  error. The body walk lives as a family in `utils/declarations/rules-dir-walk.ts` and
 *  the create-body walk in `utils/declarations/rules-dir-create.ts`.
 * @file rules-dir-purity.ts
 */

import type { Rule } from 'eslint'

import { walkRulesDirAll } from '../utils/declarations/rules-dir-create.js'

export const rulesDirPurity: Rule.RuleModule = {
  create(context) {
    return {
      Program: (program) => walkRulesDirAll(context, program),
    }
  },
  meta: {
    docs: {
      description: 'Rule directory files define only their rule module (meta+create); helpers and types live in src/utils/, and the create body only composes gates, thin aliases and one-expression listeners.',
    },
    messages: {
      helper: 'Non-rule definition ({{kind}}) in the rules directory: family helpers and types live in src/utils/** (mandatory); the rules/ file only defines the rule module ({meta, create}).',
      listener: 'Listener "{{listener}}" carries a body: extract the logic to the family in src/utils/** and keep the listener as a one-expression call.',
      logic: 'Logic definition inside the rule create ({{kind}}): helpers and walkers live in src/utils/**; the create body only composes gates, thin aliases and listeners.',
      statement: 'Create statement is not a gate or the listener return ({{kind}}): loops and dispatches live in the src/utils/** family.',
    },
    schema: [],
    type: 'problem',
  },
}
