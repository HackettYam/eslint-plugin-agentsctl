# Rules

The catalog of the `agentsctl/*` rules shipped by the package: 50 AST rules (no type
  information, no module resolution at rule time). Every id carries the plugin namespace,
  exactly as it must appear in a `rules` record. Every rule also has a dedicated doc under
  `docs/rules/<kebab-name>.md`: how it works, built-in exemptions, correct and incorrect
  code, the full option surface with rule and composed defaults, and when the rule fits (or
  does not). The `Doc` column of the catalog links it.

## Grouping

- Composition and language hygiene: architecture rules (module boundaries, declarative
  constants, condition readability), the docblock and markdown wrap shape, the English-only
  contract, JSDoc quality, and the test-contract guards.
- View and route discipline: React component shape, controller hook stability,
  design-system composition, and the route/path contracts.
- Rule machinery: the plugin's own development guards — rule-directory purity, the
  inline-rule ban over the composition, and the directive ban over source code.

## Catalog

| Rule id | Doc | Description |
| --- | --- | --- |
| `'agentsctl/blank-line-before-return'` | [doc](./rules/blank-line-before-return.md) | The return closing a block is separated from the previous code by a blank line. |
| `'agentsctl/block-comment-own-line'` | [doc](./rules/block-comment-own-line.md) | Block comments sit on their own line (no code shares it). |
| `'agentsctl/component-props-typed'` | [doc](./rules/component-props-typed.md) | Component X consumes its props as XProps, imported from the family types module. |
| `'agentsctl/component-space-between'` | [doc](./rules/component-space-between.md) | Sibling React components packed on the same line are split into their own lines. |
| `'agentsctl/docblock-continuation-indent'` | [doc](./rules/docblock-continuation-indent.md) | Docblock paragraphs indent every continuation line one blank beyond the parent line. |
| `'agentsctl/effect-cleanup'` | [doc](./rules/effect-cleanup.md) | useEffect blocks that register listeners, timers or subscriptions return their cleanup function. |
| `'agentsctl/english-comments'` | [doc](./rules/english-comments.md) | Every comment is written in English; only i18n copy resources keep Spanish strings. |
| `'agentsctl/english-content'` | [doc](./rules/english-content.md) | Every string value is written in English; only i18n copy resources and docs trees keep Spanish text. |
| `'agentsctl/exports-footer'` | [doc](./rules/exports-footer.md) | API-defining exports live at the file footer; consecutive exports separate by a blank line. |
| `'agentsctl/file-header'` | [doc](./rules/file-header.md) | Every file opens with a unique docblock header naming the file (`@file` tag), separated from the code by a blank line. Options: `roleKeywords` (keyword archive mapping path prefixes to role phrases), `fallbackRole`, `ignoreFilePatterns`. |
| `'agentsctl/hook-stability'` | [doc](./rules/hook-stability.md) | Custom hooks return stable values: `useCallback` callbacks, `useMemo` collections, named conditions. |
| `'agentsctl/i18n-copy-ban'` | [doc](./rules/i18n-copy-ban.md) | Secondary-engine mirror of the i18n literal-copy ban (a `no-restricted-syntax` shape). |
| `'agentsctl/jsdoc-access'` | [doc](./rules/jsdoc-access.md) | Access-control tags stay single and valid: one level per `@access` tag, no mix of the generic tag with the specific access-control tags and one access-control tag per block (the vendor `check-access` checks, one parse). |
| `'agentsctl/jsdoc-quality'` | [doc](./rules/jsdoc-quality.md) | JSDoc summaries and tags describe concrete behavior, not placeholder prose. |
| `'agentsctl/jsdoc-form'` | [doc](./rules/jsdoc-form.md) | JSDoc blocks keep their structural form: alignment, asterisk prefix, no blank blocks or description blanks, single asterisks, jsdoc-shaped openers and no blank tag lines (the seven vendor form checks, one parse). |
| `'agentsctl/jsdoc-names'` | [doc](./rules/jsdoc-names.md) | Tag and parameter documentation stays consistent: `@param`/`@property` names match the signature, dotted paths follow real entries, tag names are valid and preferred (typed), `@template` names are used, empty-expected tags stay empty and inline tags are escaped (the six vendor name checks, one parse). |
| `'agentsctl/max-definitions-per-file'` | [doc](./rules/max-definitions-per-file.md) | Caps module-scope definitions per file (function, const, type, interface, enum). |
| `'agentsctl/max-file-lines'` | [doc](./rules/max-file-lines.md) | Caps the physical line count of the whole file; exceeding means extracting to sibling files, never deleting. |
| `'agentsctl/md-wrap-continuation'` | [doc](./rules/md-wrap-continuation.md) | Wrapped paragraphs indent every continuation line under the parent line (list content column or two blanks deeper). |
| `'agentsctl/merge-destructuring'` | [doc](./rules/merge-destructuring.md) | Consecutive destructurings of the same source merge into one declaration. |
| `'agentsctl/no-component-logic'` | [doc](./rules/no-component-logic.md) | Component files are render-only: one family controller hook plus JSX with pre-computed prop values. |
| `'agentsctl/no-direct-api-access'` | [doc](./rules/no-direct-api-access.md) | Feature views reach API data only through feature hooks or context. |
| `'agentsctl/no-entry-inline-logic'` | [doc](./rules/no-entry-inline-logic.md) | Entry files only compose: imported modules, UPPER_SNAKE contracts, exported API. |
| `'agentsctl/no-env-record-access'` | [doc](./rules/no-env-record-access.md) | Process env access stays keyed; the record snapshot is child-process inheritance only. |
| `'agentsctl/no-eslint-disable'` | [doc](./rules/no-eslint-disable.md) | Source code must not silence or reconfigure ESLint rules with directive comments. |
| `'agentsctl/no-empty-named-imports'` | [doc](./rules/no-empty-named-imports.md) | An `import {}` or `export {}` with a source binds nothing: dead wiring; the side-effect form is `import '...'`. |
| `'agentsctl/no-import-extensions'` | [doc](./rules/no-import-extensions.md) | Relative script imports are extensionless; extensions only when the runtime demands them. |
| `'agentsctl/no-infinite-loop'` | [doc](./rules/no-infinite-loop.md) | Loops declare their exit condition in the header; `for (;;)` is forbidden. |
| `'agentsctl/no-inline-conditional-jsx'` | [doc](./rules/no-inline-conditional-jsx.md) | TSX composes unconditionally; render decisions live inside family-conditioned components. |
| `'agentsctl/no-inline-rules'` | [doc](./rules/no-inline-rules.md) | The ESLint composition declares rules only through `appBlock` scopes. |
| `'agentsctl/no-inline-types'` | [doc](./rules/no-inline-types.md) | Types are declared with a name, not inline in params or variables. |
| `'agentsctl/no-loose-conditionals'` | [doc](./rules/no-loose-conditionals.md) | Condition tests and return values read named conditions, not inline comparisons. |
| `'agentsctl/no-loose-declarations'` | [doc](./rules/no-loose-declarations.md) | Module-scope constants and types live in dedicated family files, not in logic files. |
| `'agentsctl/no-magic-string'` | [doc](./rules/no-magic-string.md) | Special strings are declared as shared named constants. Options: `minLength`, `allow` (regex archive), `ignoreCalls` (bare calls by name, method calls by property name), `ignoreFilePatterns`. |
| `'agentsctl/no-map-render'` | [doc](./rules/no-map-render.md) | List rendering goes through the declared list component (`listComponent` option), not a `.map` callback returning JSX. |
| `'agentsctl/no-native-date'` | [doc](./rules/no-native-date.md) | Native date APIs (`Date`, `Intl.DateTimeFormat`) are forbidden: dates go through the platform date module (Temporal). |
| `'agentsctl/no-native-ui-controls'` | [doc](./rules/no-native-ui-controls.md) | Product layers use shared design-system controls, not native ones; the message names the layer the consumer declares (`uiLabel`). |
| `'agentsctl/no-param-destructuring'` | [doc](./rules/no-param-destructuring.md) | Declared functions destructure parameters inside the body, never in the signature. |
| `'agentsctl/no-raw-predicates'` | [doc](./rules/no-raw-predicates.md) | Named conditions and predicate definitions compose the universal helpers, never raw operators. Options: `predicateBarrel` (`entry` plus `directoryFormPatterns`) enables the import autofix, `ignoreFilePatterns` exempts files. |
| `'agentsctl/no-skipped-tests'` | [doc](./rules/no-skipped-tests.md) | Test suites are never silently trimmed: no skip, only, todo or conditional variants. |
| `'agentsctl/no-unsafe-assertion'` | [doc](./rules/no-unsafe-assertion.md) | Type-silencing assertions (`as unknown`, `as any`, angle brackets) are forbidden. |
| `'agentsctl/no-value-linebreak'` | [doc](./rules/no-value-linebreak.md) | Values start on the key or declarator line; multiline values wrap with the parenthesis pair on its own lines. |
| `'agentsctl/one-component-per-file'` | [doc](./rules/one-component-per-file.md) | One React component per `.tsx` file; extras live in their own family package. |
| `'agentsctl/prefer-param-destructuring'` | [doc](./rules/prefer-param-destructuring.md) | Repeated property reads of a declared function parameter destructure once inside the body. |
| `'agentsctl/public-api-only'` | [doc](./rules/public-api-only.md) | Zone members are entered through their barrel: a relative import reaching an internal file of a zone member (`features/`, `modules/`) is reported. Option: `zones` (directory names, required). |
| `'agentsctl/route-composition-only'` | [doc](./rules/route-composition-only.md) | Route files only compose: route definitions importing the router plus imported pages or providers. Options: `routesDir` (default `src/routes`), `pagesDir` (default `src/pages`) drive the allowlist and messages. |
| `'agentsctl/route-path-constants'` | [doc](./rules/route-path-constants.md) | Navigation paths come from the route constants contract the consumer names (`contractLabel`), never string literals. |
| `'agentsctl/rules-dir-purity'` | [doc](./rules/rules-dir-purity.md) | Rule directory files define only their rule module (module level AND the create body composition); helpers and types live in the utils family. |
| `'agentsctl/test-colocation'` | [doc](./rules/test-colocation.md) | Test files live colocated in a sibling tests directory with the `.test.` suffix. |
| `'agentsctl/url-path-constants'` | [doc](./rules/url-path-constants.md) | URL paths live in their contract file; call sites import the contract constant. Options: `pathPrefixes` (shaped literals under watch; without them the rule is inert), `declarePatterns` (the files that may declare them). |
| `'agentsctl/vitest-coverage-100'` | [doc](./rules/vitest-coverage-100.md) | Coverage config declares a literal include, four metrics at exactly 100, and an allowlisted literal exclude. |
| `'agentsctl/vitest-speed-budget'` | [doc](./rules/vitest-speed-budget.md) | Vitest declares its speed budget inline, and inline timeouts stay under the hard ceiling. |
