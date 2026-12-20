/**
 * Defaults of the `no-entry-inline-logic` mechanics: composition entries by default (under
 *  each app's `src/`, exempting tooling configs such as `.storybook/main.ts`). Consumer: the
 *  `rules/no-entry-inline-logic.ts` rule through the original path
 *  `utils/declarations/entry.ts`.
 * @file entry-defaults.ts
 */

const DEFAULT_PATTERNS = [
  '**/src/main.ts',
  '**/src/main.tsx',
  '**/src/**/app.ts',
  '**/src/**/server.ts',
]

export { DEFAULT_PATTERNS }
