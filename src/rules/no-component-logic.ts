/**
 * `.tsx` components are pure views: ONE controller hook plus JSX. Logic (state, effects, memo,
 *  refs, handlers, copy, navigation, derivation) lives in the controller hook of its
 *  family/scope (`use*.ts`). Five guards: 1. Component body — declarations rooted in hooks,
 *  member, alias, literal and JSX projections, atom literals (context or config data), render
 *  guards with a simple condition and render returns (including `createPortal(<jsx/>, mount)`).
 *  2. Hook contract — a component invokes at most ONE hook: the family controller (an
 *  identifier imported from a relative module). React and library hooks (`useState`,
 *  `useEffect`, `useTranslation`, `useNavigate`, ...) and multiple hooks are reported;
 *  sub-hooks compose INSIDE the controller. 3. JSX props — no inline callback (arrow or
 *  anonymous function as the attribute value): the prop receives a stable handler REFERENCE
 *  (`onChange={handleChange}`; the handler lives in the model or hook of the family). The
 *  inline literal is reported as is and its body is not inspected. 4. JSX props — no inline
 *  conditional (`?:`, `&&`, `||`, `??`, comparisons, `!`): the prop receives a value ALREADY
 *  derived by the controller hook (`description={hint}`), never the expression. 5. `.tsx`
 *  module (`Program` check) — the file declares components ONLY: module-level helpers,
 *  constants, types and hooks (`use*`) are reported (they belong in the `.ts` of their
 *  family/scope); non-Pascal TanStack route definitions under `src/routes/` are exempt. The
 *  mechanics (walk/hooks/atoms/returns of guards 1-2, the callback and conditional report of
 *  guards 3-4, and the module classification of guard 5) live in `utils/components/**` — the
 *  per-file runner state (module classification and import sources) lives in
 *  `utils/components/guard-runner.ts`, and this module only binds the guards.
 * @file no-component-logic.ts
 */

import type { Rule } from 'eslint'

import { createComponentRunner } from '../utils/components/guard-runner.js'

export const noComponentLogic: Rule.RuleModule = {
  create(context) {
    const runner = createComponentRunner(context)

    return {
      'ArrowFunctionExpression': (node: Rule.Node) => runner.checkComponent(node),
      'FunctionDeclaration': (node: Rule.Node) => runner.checkComponent(node),
      'FunctionExpression': (node: Rule.Node) => runner.checkComponent(node),
      'JSXAttribute': (node: Rule.Node) => runner.checkJsxAttribute(node),
      'JSXAttribute > JSXExpressionContainer > ArrowFunctionExpression': (node: Rule.Node) => runner.checkJsxCallback(node),
      'JSXAttribute > JSXExpressionContainer > FunctionExpression': (node: Rule.Node) => runner.checkJsxCallback(node),
      'Program': (program) => runner.checkProgram(program),
    }
  },
  meta: {
    docs: {
      description: 'Component files are component-only and components are render-only: a single family controller hook + JSX with pre-computed prop values, and JSX props take handler references (never inline callbacks or conditionals); definitions live in family .ts modules.',
    },
    messages: {
      callback: 'Inline callback in a JSX prop: the prop receives a stable handler reference (`onChange={handleChange}`) — define the handler in the family controller hook; never an inline arrow/function literal in the attribute.',
      condition: 'Guard condition with computation: derive it in the family hook/controller and consume the result.',
      derived: 'Inline derived constant in the component: compute it in the family hook/controller (useMemo/use custom hook) and consume it.',
      hook: 'Logic hook in the component (`{{name}}`): extract state/effects/memos/refs/handlers/copy/navigation into the family controller hook (`use*.ts`) and consume ONLY that hook — a component never invokes React/library hooks or more than one hook.',
      logic: 'Inline logic in the component: move it to the family state/controller hook (use*.ts / *.model.ts) — the component only composes the controller hook and JSX.',
      moduleLogic: 'Inline module-level definition in .tsx: the file only declares component(s) — helpers/constants/hooks live in .ts modules of the family/scope (*.model.ts, use*.ts, constants.ts, utils).',
      moduleType: 'Inline declared type in .tsx: it lives in the types.ts of its family/scope; the component consumes it imported.',
      propLogic: 'Inline conditional in a JSX prop (`{{prop}}`): derive the value in the family controller hook (`use*.ts`) and consume the result — never `?:`, `&&`, `||`, `??`, comparisons or `!` inside the attribute.',
    },
    schema: [],
    type: 'problem',
  },
}
