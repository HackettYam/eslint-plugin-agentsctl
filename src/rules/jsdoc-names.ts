/**
 * JSDoc tag-name family contract: one rule owns the six remaining `eslint-plugin-jsdoc`
 *  checks at the composed house defaults — `check-param-names`, `check-property-names`,
 *  `check-tag-names`, `check-template-names`, `empty-tags` and `escape-inline-tags`. The
 *  comment attachment reproduces the vendor iteration in its TWO shapes: the
 *  comment-level checks claim the attached block at every node (first claim wins, and the
 *  unclaimed remainder runs with a `null` node at program exit — the vendor
 *  `iterateAllJsdocs` flow) while the parameter check claims on its own node-gated set
 *  (the vendor flat-visitor contexts, so an export wrapper visited first never suppresses
 *  the check its declaration node runs later). The checks live in the
 *  `utils/comments/jsdoc-names` family over the shared `jsdoc-model` cache.
 * @file jsdoc-names.ts
 */

import type { Rule } from 'eslint'

import { createNamesRunner } from '../utils/comments/jsdoc-names-run.js'

export const jsdocNames: Rule.RuleModule = {
  create(context) {
    const runner = createNamesRunner(context)

    return {
      '*:not(Program)': (node: Rule.Node) => runner.visit(node),
      'Program:exit': () => runner.tail(),
    }
  },
  meta: {
    docs: {
      description: 'Tag and parameter documentation stays consistent: `@param` names match the signature, dotted paths follow real entries, tag names are valid and preferred, `@template` names are used, empty-expected tags stay empty and inline tags are escaped.',
    },
    fixable: 'code',
    hasSuggestions: true,
    messages: {
      duplicate: 'Duplicate @{{tagName}} "{{name}}"',
      inlineTagEscape: 'Unexpected inline JSDoc tag. Did you mean to use {@{{tagName}}}, \\@{{tagName}}, or `@{{tagName}}`?',
      inlineTagInvalidName: 'Invalid JSDoc inline tag name "{{inlineTagName}}"',
      paramAnnotationMismatch: '@{{tagName}} "{{name}}" does not match parameter name "{{expected}}"',
      paramExtra: '@{{tagName}} "{{name}}" does not match an existing function parameter.',
      paramExtraProperty: '@{{tagName}} "{{name}}" does not exist on {{root}}',
      paramMissingProperty: 'Missing @{{tagName}} "{{name}}"',
      paramNameExpected: 'Expected @{{tagName}} name to be "{{expected}}". Got "{{actual}}".',
      paramNamesExpected: 'Expected @{{tagName}} names to be "{{expected}}". Got "{{actual}}".',
      paramPathBeforeReal: '@{{tagName}} path declaration ("{{name}}") appears before any real parameter.',
      paramPathRootMismatch: '@{{tagName}} path declaration ("{{name}}") root node name ("{{root}}") does not match previous real parameter name ("{{previous}}").',
      propertyPathBeforeReal: '@{{tagName}} path declaration ("{{name}}") appears before any real property.',
      propertyPathRootMismatch: '@{{tagName}} path declaration ("{{name}}") root node name ("{{root}}") does not match previous real property name ("{{previous}}").',
      tagInvalidName: 'Invalid JSDoc tag name "{{tagName}}".',
      tagPreferenceReplace: 'Invalid JSDoc tag (preference). Replace "{{tagName}}" JSDoc tag with "{{preferred}}".',
      tagRedundantOutsideDeclare: '\'@{{tag}}\' is redundant outside of ambient (`declare`/`.d.ts`) contexts when using a type system.',
      tagRedundantTyped: '\'@{{tag}}\' is redundant when using a type system.',
      tagRedundantWithoutName: '\'@{{tag}}\' without a name is redundant when using a type system.',
      tagShouldBeEmpty: '@{{tagName}} should be empty.',
      templateNotInUse: '@{{tagName}} {{name}} not in use',
    },
    schema: [],
    type: 'suggestion',
  },
}
