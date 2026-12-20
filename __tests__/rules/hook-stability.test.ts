/**
 * Exercise `hook-stability`: callbacks and derived collections built without
 *  `useCallback`/`useMemo`, plus inline conditions inside the returned expression, are reported;
 *  stable values, named conditions and plain functions that are not hooks stay clean.
 */

import { RuleTester } from 'eslint'

import { hookStability } from '../../src/rules/hook-stability.js'

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })

const hookFile = '/repo/src/features/demo/useDemo.ts'

ruleTester.run('hook-stability', hookStability, {
  invalid: [
    {
      code: `
function useDemo(items) {
  const rows = items.map((item) => ({ id: item.id }))
  return { rows }
}
`,
      errors: [{ messageId: 'derived' }],
      filename: hookFile,
    },
    {
      code: `
function useDemo(items) {
  return { rows: items.map((item) => item.id) }
}
`,
      errors: [{ messageId: 'derived' }],
      filename: hookFile,
    },
    {
      code: `
function useDemo(items) {
  return { chips: [items] }
}
`,
      errors: [{ messageId: 'derived' }],
      filename: hookFile,
    },
    {
      code: `
function useDemo() {
  return { config: { retries: 1 } }
}
`,
      errors: [{ messageId: 'derived' }],
      filename: hookFile,
    },
    {
      code: `
function useDemo(onSelect) {
  const handleClick = () => onSelect()
  return { handleClick }
}
`,
      errors: [{ messageId: 'callback' }],
      filename: hookFile,
    },
    {
      code: `
function useDemo() {
  return { onClick: () => undefined }
}
`,
      errors: [{ messageId: 'callback' }],
      filename: hookFile,
    },
    {
      code: `
function useDemo(onSelect, id) {
  return { onClick: bindArg(onSelect, id) }
}
`,
      errors: [{ messageId: 'callback' }],
      filename: hookFile,
    },
    {
      code: `
function useDemo() {
  function handle() {}
  return { handle }
}
`,
      errors: [{ messageId: 'callback' }],
      filename: hookFile,
    },
    {
      code: `
function useDemo(active) {
  return { current: active ? 'page' : undefined }
}
`,
      errors: [{ messageId: 'condition' }],
      filename: hookFile,
    },
    {
      code: `
function useDemo(error) {
  return { title: error ?? 'fallback' }
}
`,
      errors: [{ messageId: 'condition' }],
      filename: hookFile,
    },
    {
      code: `
function useDemo(flag) {
  return flag ? { view: 'a' } : { view: 'b' }
}
`,
      errors: [{ messageId: 'condition' }],
      filename: hookFile,
    },
    {
      code: `
function useDemo(items) {
  return items.map((item) => item.id)
}
`,
      errors: [{ messageId: 'derived' }],
      filename: hookFile,
    },
    {
      code: 'const useDemo = (items) => ({ rows: items.map((item) => item) })\n',
      errors: [{ messageId: 'derived' }],
      filename: hookFile,
    },
    {
      code: `
function useDemo(data) {
  const rows = data ?? []
  return { rows }
}
`,
      errors: [{ messageId: 'derived' }],
      filename: hookFile,
    },
    {
      code: `
function useDemo(data) {
  const config = data ?? { retries: 1 }
  return { config }
}
`,
      errors: [{ messageId: 'derived' }],
      filename: hookFile,
    },
  ],
  valid: [
    {
      code: `
function useDemo(items) {
  const rows = useMemo(() => items.map((item) => item.id), [items])
  return { rows }
}
`,
      filename: hookFile,
    },
    {
      code: `
function useDemo(onSelect) {
  const handleClick = useCallback(() => onSelect(), [onSelect])
  return { handleClick }
}
`,
      filename: hookFile,
    },
    {
      code: `
function useDemo(t) {
  return { t }
}
`,
      filename: hookFile,
    },
    {
      code: `
function useDemo(active) {
  const className = cx('button', active && 'active')
  return { className }
}
`,
      filename: hookFile,
    },
    {
      code: `
function useDemo(a, b) {
  const active = a === b
  return { active }
}
`,
      filename: hookFile,
    },
    {
      code: `
function useDemo(props) {
  return { ...props }
}
`,
      filename: hookFile,
    },
    {
      code: `
function useDemo(rows) {
  return { rows }
}
`,
      filename: hookFile,
    },
    {
      code: `
function useDemo(items) {
  return { first: items[0] }
}
`,
      filename: hookFile,
    },
    {
      code: `
function build(items) {
  const rows = items.map((item) => item.id)
  return { rows }
}
`,
      filename: hookFile,
    },
    {
      code: `
function useDemo(t) {
  return { title: t('demo:title') }
}
`,
      filename: hookFile,
    },
    {
      code: 'const useDemo = (data) => {\n  const rows = useMemo(() => data ?? [], [data])\n  return { rows }\n}\n',
      filename: hookFile,
    },
    {
      code: 'const useDemo = (data) => {\n  const nonce = data ?? 0\n  return { nonce }\n}\n',
      filename: hookFile,
    },
    {
      code: 'const useDemo = (data, fallback) => {\n  const rows = data ?? fallback\n  return { rows }\n}\n',
      filename: hookFile,
    },
  ],
})
