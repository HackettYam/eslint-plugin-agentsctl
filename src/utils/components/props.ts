/**
 * Apply the props typing guard across `.tsx` module bodies, one component binding at a time.
 * @file props.ts
 */

import type { Rule } from 'eslint'

import { asArray } from '../predicates.js'

import { isNode } from './node.js'
import { checkPropsAnnotation } from './props-annotation.js'
import type { ComponentBinding } from './props-binding-types.js'
import {
  componentBindings,
  isComponentBinding,
} from './props-binding.js'

/**
 * Check the first props parameter of a binding when the binding is a component.
 * @param context Rule context forwarded to the annotation check for reporting.
 * @param binding Function and declared name pair; non-component bindings and functions without
 *  parameters are skipped.
 */
const checkPropsParam = (context: Rule.RuleContext, binding: ComponentBinding): void => {
  const isPropsComponent = isComponentBinding(binding)
  if (!isPropsComponent) return
  const [param] = asArray(binding.fn.params)
  if (!isNode(param)) return
  checkPropsAnnotation(
    context,
    binding.name,
    param,
  )
}

/**
 * Run the props typing guard over every component binding declared in a module body.
 * @param context Rule context used for reporting and forwarded to each parameter check.
 * @param body Raw `Program` body; non-array input walks nothing and non-node statements are
 *  skipped.
 */
export function checkComponentProps(context: Rule.RuleContext, body: unknown): void {
  const statements = asArray(body)
  for (const statement of statements) {
    if (!isNode(statement)) continue
    for (const binding of componentBindings(statement)) {
      checkPropsParam(context, binding)
    }
  }
}

/**
 * Applies the props guard over one module source: only `.tsx` files hold components, so any
 *  other filename stays out before the binding walk runs.
 * @param context Rule context read for the filename and forwarded to the binding walk.
 * @param body Program body statements the rule visitor hands over.
 */
export function checkComponentPropsFile(context: Rule.RuleContext, body: unknown): void {
  const filename = context.filename.replaceAll('\\', '/')
  const isComponentSource = filename.endsWith('.tsx')
  if (!isComponentSource) return
  checkComponentProps(context, body)
}
