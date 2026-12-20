# `agentsctl/effect-cleanup`

A `useEffect` that registers a listener, timer, observer or subscription must return
  its cleanup function. Without it the resource outlives the unmount and accumulates
  on every dependency change: handlers stack up, timers keep firing and transports
  stay open.

## How it works

- Visits `CallExpression`; the call is unwrapped and matched against `useEffect` by
  callee name (bare or member, `React.useEffect` included).
- The first argument must be a function; its body subtree is scanned for resource
  registration.
- Subscriptions: calls named `addEventListener`, `observe`, `requestAnimationFrame`,
  `requestIdleCallback`, `setInterval`, `setTimeout` and `subscribe`, plus the
  constructors `BroadcastChannel`, `EventSource`, `IntersectionObserver`,
  `MutationObserver`, `ResizeObserver`, `WebSocket` and `Worker`.
- When a subscription exists and the callback returns no cleanup (a function-valued
  expression body or a `return () => ...` statement), the `useEffect` call reports
  `cleanup`.
- Effects without subscriptions and registrations outside effects stay out.
  Report-only: the rule never edits code.

## Correct

```ts
function useDemo(onResize) {
  useEffect(() => {
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [onResize])
}
```

```ts
function useDemo(tick) {
  useEffect(() => {
    const id = setInterval(tick, 10)
    return () => clearInterval(id)
  }, [tick])
}
```

Both blocks return the cleanup that releases the registration on unmount and on
  every dependency change.

## Incorrect

```ts
function useDemo(onResize) {
  useEffect(() => {
    window.addEventListener('resize', onResize)
  }, [onResize])
}
```

```ts
function useDemo() {
  useEffect(() => {
    const source = new EventSource('/events')
  }, [])
}
```

The first block registers a listener without cleanup; the second opens a transport
  and drops the reference — both report `cleanup` on the `useEffect` call.

## Options

This rule takes no options: the cleanup requirement is fixed. No section of the
  package composes it yet; consumers opt in (this repository enables it on the
  frontend scope).

## When to use it

- Every effect that touches the host or a live resource: the cleanup is the proof of
  ownership.
- Controller hooks (`use*.ts`), where listeners, timers and observers concentrate.

## When not to use it

- Test files, fixtures and Storybook: the composed test overlay (`testOverlayExtras`)
  switches the rule off.
- Effects that mutate nothing live (`document.title = value`): no subscription, no
  report.

## References

- Related: `agentsctl/hook-stability` (the hooks family),
  `agentsctl/no-component-logic` (effects live in the controller hook, never in the
  component).
- Section: none in the package — enabled by the consumer frontend extras
  (`config/eslint/platform-preset.ts`).
- Mechanics: `src/utils/hooks/effects.ts` (with `effect-constants.ts`).
