/**
 * Cover the `no-component-logic` contracts: an inline JSX callback prop is reported while a handler
 *  reference passes, and a component may call exactly one controller hook of its family
 *  (React or library hooks and multiple hooks report). The body-guard and module-guard families are
 *  verified in their own suites.
 */

import { RuleTester } from 'eslint'

import { noComponentLogic } from '../../src/rules/no-component-logic.js'

const ruleTester = new RuleTester({
  languageOptions: {
    parserOptions: { ecmaFeatures: { jsx: true } },
    sourceType: 'module',
  },
})

const componentFile = '/repo/src/features/demo/View.tsx'

const constantsFile = '/repo/src/shared/ui/primitives/demo/constants.ts'

ruleTester.run('no-component-logic', noComponentLogic, {
  invalid: [
    {
      code: 'export function View() { return <TextField onChange={(event) => onChange(event)} /> }\n',
      errors: [{ messageId: 'callback' }],
      filename: componentFile,
    },
    {
      code: 'export function View() { return <Button onClick={function () { go() }} /> }\n',
      errors: [{ messageId: 'callback' }],
      filename: componentFile,
    },
    {
      /**
       * Report an inline callback on an intrinsic `<button>` element, proving the prop contract
       *  covers every JSX prop and not only design-system components.
       */
      code: 'export function View() { return <button onClick={() => go()} type="button" /> }\n',
      errors: [{ messageId: 'callback' }],
      filename: componentFile,
    },
    {
      code: "import { useState } from 'react'\nexport function View() { const [value] = useState(0); return <div>{value}</div> }\n",
      errors: [{ messageId: 'hook' }],
      filename: componentFile,
    },
    {
      code: "import { useEffect } from 'react'\nexport function View() { useEffect(() => {}, []); return <div /> }\n",
      errors: [{ messageId: 'hook' }],
      filename: componentFile,
    },
    {
      code: "import { useCallback } from 'react'\nexport function View() { const go = useCallback(() => {}, []); return <button onClick={go} type=\"button\" /> }\n",
      errors: [{ messageId: 'hook' }],
      filename: componentFile,
    },
    {
      code: "import { useTranslation } from 'react-i18next'\nexport function View() { const { t } = useTranslation(); return <div>{t('x')}</div> }\n",
      errors: [{ messageId: 'hook' }],
      filename: componentFile,
    },
    {
      /**
       * Report two family hooks invoked from one component, since the component must call only its
       *  single controller hook.
       */
      code: "import { useA } from './useA'\nimport { useB } from './useB'\nexport function View() { const a = useA(); const b = useB(); return <div>{a}{b}</div> }\n",
      errors: [
        { messageId: 'hook' },
        { messageId: 'hook' },
      ],
      filename: componentFile,
    },
    {
      code: "import { useView } from './useView'\nimport { useTranslation } from 'react-i18next'\nexport function View() { const { t } = useTranslation(); const value = useView(); return <div>{t('x')}{value}</div> }\n",
      errors: [
        { messageId: 'hook' },
        { messageId: 'hook' },
      ],
      filename: componentFile,
    },
    {
      /**
       * Report a member hook such as `React.useState`, which belongs to the library rather than to
       *  the component controller.
       */
      code: "import * as React from 'react'\nexport function View() { React.useState(0); return <div /> }\n",
      errors: [{ messageId: 'hook' }],
      filename: componentFile,
    },
    {
      /**
       * Report the hook of a component that returns `null` and exists only for its side effect,
       *  because the component contract still applies to it.
       */
      code: "import { useEffect } from 'react'\nexport function View() { useEffect(() => {}, []); return null }\n",
      errors: [{ messageId: 'hook' }],
      filename: componentFile,
    },
    {
      /**
       * Report a locally defined hook with no import, because it cannot be the controller of the
       *  component family.
       */
      code: 'export function View() { const value = useLocal(); return <div>{value}</div> }\n',
      errors: [{ messageId: 'hook' }],
      filename: componentFile,
    },
    {
      /**
       * Confirm the walker does not descend into nested functions: the hook inside the render prop
       *  only triggers the inline-callback report and adds no separate hook finding.
       */
      code: 'export function View() { return <Table render={() => useRow()} /> }\n',
      errors: [{ messageId: 'callback' }],
      filename: componentFile,
    },
    {
      /**
       * Report an inline ternary used as a prop value, which the controller hook should derive
       *  instead.
       */
      code: "import { useView } from './useView'\nexport function View() { const { selected } = useView(); return <Card title={selected ? selected.name : 'x'} /> }\n",
      errors: [{ messageId: 'propLogic' }],
      filename: componentFile,
    },
    {
      /**
       * Report a compound condition joining `!==` and `&&` exactly once, at the outermost
       *  expression, so a single finding covers the whole prop value.
       */
      code: "import { useView } from './useView'\nexport function View() { const { selected } = useView(); return <Card validatable={selected !== undefined && isValidatable(selected.kind)} /> }\n",
      errors: [{ messageId: 'propLogic' }],
      filename: componentFile,
    },
    {
      /** `??` con optional chaining. */
      code: "import { useView } from './useView'\nexport function View() { const { selected } = useView(); return <Card description={selected?.path ?? 'hint'} /> }\n",
      errors: [{ messageId: 'propLogic' }],
      filename: componentFile,
    },
    {
      /**
       * Report a conditional nested in the arguments of a call used as the prop value, such as the
       *  `active && styles.on` argument passed to `cx`.
       */
      code: "import { cx } from './cx'\nimport styles from './x.module.css'\nexport function View({ active }) { return <div className={cx(styles.base, active && styles.on)} /> }\n",
      errors: [{ messageId: 'propLogic' }],
      filename: componentFile,
    },
    {
      /**
       * Report an inline `!` negation as boolean derivation, which also
       *  belongs in the controller.
       */
      code: 'export function View({ open }) { return <Panel hidden={!open} /> }\n',
      errors: [{ messageId: 'propLogic' }],
      filename: componentFile,
    },
    {
      /**
       * Report a bare comparison used as a prop value, because computing that boolean is the
       *  controller's job.
       */
      code: 'export function View({ count }) { return <List open={count > 0} /> }\n',
      errors: [{ messageId: 'propLogic' }],
      filename: componentFile,
    },
  ],
  valid: [
    {
      code: 'export function View({ onChange }) { return <TextField onChange={onChange} /> }\n',
      filename: componentFile,
    },
    {
      code: 'export function View() { return <TextField onChange={form.change} /> }\n',
      filename: componentFile,
    },
    {
      code: 'export function View({ handler }) { return <button onClick={handler} type="button" /> }\n',
      filename: componentFile,
    },
    {
      /**
       * Accept non-function prop values such as the boolean `disabled` and the string `label`,
       *  since only callbacks fall under the prop contract.
       */
      code: 'export function View() { return <TextField disabled label="x" /> }\n',
      filename: componentFile,
    },
    {
      /**
       * Accept a component whose single hook is imported by relative path from its own family,
       *  making that hook the controller.
       */
      code: "import { useView } from './useView'\nexport function View() { const { title } = useView(); return <div>{title}</div> }\n",
      filename: componentFile,
    },
    {
      code: "import { useView } from '../hooks'\nexport function View() { const state = useView(); return <div>{state.title}</div> }\n",
      filename: componentFile,
    },
    {
      /** Component without hooks: pure view. */
      code: 'export function View({ title }) { return <div>{title}</div> }\n',
      filename: componentFile,
    },
    {
      /**
       * Accept a `null`-returning component that calls its relative-path controller, which
       *  satisfies the hook contract.
       */
      code: "import { useView } from './useView'\nexport function View() { useView(); return null }\n",
      filename: componentFile,
    },
    {
      /**
       * Accept a renamed import (`useView as useController`) because the local binding still
       *  resolves to the family controller.
       */
      code: "import { useView as useController } from './useView'\nexport function View() { const value = useController(); return <div>{value}</div> }\n",
      filename: componentFile,
    },
    {
      /**
       * Leave a PascalCase helper with a hook in a `.ts` module (key actions, factories) outside
       *  the component contract, since a `.ts` file is not a component module.
       */
      code: "import { useState } from 'react'\nexport const keyActions = { ArrowDown: () => { useState(0) } }\n",
      filename: constantsFile,
    },
    {
      /**
       * Accept a prop that already carries a derived value or a simple projection such as
       *  `selected?.name`, because no conditional is written inline.
       */
      code: 'export function View({ hint, selected }) { return <Card description={hint} title={selected?.name} /> }\n',
      filename: componentFile,
    },
    {
      /**
       * Accept a copy call such as `t('x')` used as a prop value, because a translation lookup is
       *  not a conditional expression.
       */
      code: "export function View({ t }) { return <Card title={t('x')} /> }\n",
      filename: componentFile,
    },
  ],
})
