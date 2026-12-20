/**
 * Exercise `effect-cleanup` on `useEffect` calls that register a listener, timer or observer: each
 *  effect must return its cleanup function,
 *  while effects with no subscription and registrations performed outside an effect remain out of
 *  scope.
 */

import { RuleTester } from 'eslint'

import { effectCleanup } from '../../src/rules/effect-cleanup.js'

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })

const hookFile = '/repo/src/features/demo/useDemo.ts'

ruleTester.run('effect-cleanup', effectCleanup, {
  invalid: [
    {
      code: `
function useDemo(onResize) {
  useEffect(() => {
    window.addEventListener('resize', onResize)
  }, [onResize])
}
`,
      errors: [{ messageId: 'cleanup' }],
      filename: hookFile,
    },
    {
      code: `
function useDemo(tick) {
  useEffect(() => {
    const id = setInterval(tick, 10)
  }, [tick])
}
`,
      errors: [{ messageId: 'cleanup' }],
      filename: hookFile,
    },
    {
      code: `
function useDemo(tick) {
  useEffect(() => {
    setTimeout(tick, 10)
  }, [tick])
}
`,
      errors: [{ messageId: 'cleanup' }],
      filename: hookFile,
    },
    {
      code: `
function useDemo(onKey) {
  useEffect(() => {
    document.addEventListener('keydown', onKey)
  }, [onKey])
}
`,
      errors: [{ messageId: 'cleanup' }],
      filename: hookFile,
    },
    {
      code: `
function useDemo() {
  useEffect(() => {
    const source = new EventSource('/events')
  }, [])
}
`,
      errors: [{ messageId: 'cleanup' }],
      filename: hookFile,
    },
    {
      code: `
function useDemo(onChange) {
  useEffect(() => {
    list.subscribe(onChange)
  }, [onChange])
}
`,
      errors: [{ messageId: 'cleanup' }],
      filename: hookFile,
    },
  ],
  valid: [
    {
      code: `
function useDemo(onResize) {
  useEffect(() => {
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [onResize])
}
`,
      filename: hookFile,
    },
    {
      code: `
function useDemo(tick) {
  useEffect(() => {
    const id = setInterval(tick, 10)
    return () => clearInterval(id)
  }, [tick])
}
`,
      filename: hookFile,
    },
    {
      code: `
function useDemo(tick) {
  useEffect(() => {
    const id = setTimeout(tick, 10)
    return () => clearTimeout(id)
  }, [tick])
}
`,
      filename: hookFile,
    },
    {
      code: `
function useDemo(open, tick) {
  useEffect(() => {
    if (!open) return undefined
    const id = setTimeout(tick, 10)
    return () => clearTimeout(id)
  }, [open, tick])
}
`,
      filename: hookFile,
    },
    {
      code: `
function useDemo(value) {
  useEffect(() => {
    document.title = value
  }, [value])
}
`,
      filename: hookFile,
    },
    {
      code: `
function useDemo(onResize) {
  const subscribe = () => window.addEventListener('resize', onResize)
  return subscribe
}
`,
      filename: hookFile,
    },
    {
      code: `
function useDemo() {
  useEffect(() => () => window.removeEventListener('resize', onResize), [])
}
`,
      filename: hookFile,
    },
  ],
})
