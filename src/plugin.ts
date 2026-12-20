/**
 * Defines the `agentsctl` ESLint plugin: rules that core/@stylistic do not cover. Agnostic
 *  beyond the ESLint API and the `comment-parser` tokenizer the form rule reads. Each rule
 *  lives in `rules/`, and this module only assembles the Plugin object.
 * @file plugin.ts
 */

import type { ESLint } from 'eslint'

import { blankLineBeforeReturn } from './rules/blank-line-before-return.js'
import { blockCommentOwnLine } from './rules/block-comment-own-line.js'
import { componentPropsTyped } from './rules/component-props-typed.js'
import { componentSpaceBetween } from './rules/component-space-between.js'
import { docblockContinuationIndent } from './rules/docblock-continuation-indent.js'
import { effectCleanup } from './rules/effect-cleanup.js'
import { englishComments } from './rules/english-comments.js'
import { englishContent } from './rules/english-content.js'
import { exportsFooter } from './rules/exports-footer.js'
import { fileHeader } from './rules/file-header.js'
import { hookStability } from './rules/hook-stability.js'
import { i18nCopyBan } from './rules/i18n-copy-ban.js'
import { jsdocAccess } from './rules/jsdoc-access.js'
import { jsdocForm } from './rules/jsdoc-form.js'
import { jsdocNames } from './rules/jsdoc-names.js'
import { jsdocQuality } from './rules/jsdoc-quality.js'
import { maxDefinitionsPerFile } from './rules/max-definitions-per-file.js'
import { maxFileLines } from './rules/max-file-lines.js'
import { mdWrapContinuation } from './rules/md-wrap-continuation.js'
import { mergeDestructuring } from './rules/merge-destructuring.js'
import { noComponentLogic } from './rules/no-component-logic.js'
import { noDirectApiAccess } from './rules/no-direct-api-access.js'
import { noEmptyNamedImports } from './rules/no-empty-named-imports.js'
import { noEntryInlineLogic } from './rules/no-entry-inline-logic.js'
import { noEnvRecordAccess } from './rules/no-env-record-access.js'
import { noEslintDisable } from './rules/no-eslint-disable.js'
import { noImportExtensions } from './rules/no-import-extensions.js'
import { noInfiniteLoop } from './rules/no-infinite-loop.js'
import { noInlineConditionalJsx } from './rules/no-inline-conditional-jsx.js'
import { noInlineRules } from './rules/no-inline-rules.js'
import { noInlineTypes } from './rules/no-inline-types.js'
import { noLooseConditionals } from './rules/no-loose-conditionals.js'
import { noLooseDeclarations } from './rules/no-loose-declarations.js'
import { noMagicString } from './rules/no-magic-string.js'
import { noMapRender } from './rules/no-map-render.js'
import { noNativeDate } from './rules/no-native-date.js'
import { noNativeUiControls } from './rules/no-native-ui-controls.js'
import { noParamDestructuring } from './rules/no-param-destructuring.js'
import { noRawPredicates } from './rules/no-raw-predicates.js'
import { noSkippedTests } from './rules/no-skipped-tests.js'
import { noUnsafeAssertion } from './rules/no-unsafe-assertion.js'
import { noValueLinebreak } from './rules/no-value-linebreak.js'
import { oneComponentPerFile } from './rules/one-component-per-file.js'
import { preferParamDestructuring } from './rules/prefer-param-destructuring.js'
import { publicApiOnly } from './rules/public-api-only.js'
import { routeCompositionOnly } from './rules/route-composition-only.js'
import { routePathConstants } from './rules/route-path-constants.js'
import { rulesDirPurity } from './rules/rules-dir-purity.js'
import { testColocation } from './rules/test-colocation.js'
import { urlPathConstants } from './rules/url-path-constants.js'
import { vitestCoverage100 } from './rules/vitest-coverage-100.js'
import { vitestSpeedBudget } from './rules/vitest-speed-budget.js'

export const agentsctlLocalPlugin: ESLint.Plugin = {
  meta: { name: 'agentsctl' },
  rules: {
    'blank-line-before-return': blankLineBeforeReturn,
    'block-comment-own-line': blockCommentOwnLine,
    'component-props-typed': componentPropsTyped,
    'component-space-between': componentSpaceBetween,
    'docblock-continuation-indent': docblockContinuationIndent,
    'effect-cleanup': effectCleanup,
    'english-comments': englishComments,
    'english-content': englishContent,
    'exports-footer': exportsFooter,
    'file-header': fileHeader,
    'hook-stability': hookStability,
    'i18n-copy-ban': i18nCopyBan,
    'jsdoc-access': jsdocAccess,
    'jsdoc-form': jsdocForm,
    'jsdoc-names': jsdocNames,
    'jsdoc-quality': jsdocQuality,
    'max-definitions-per-file': maxDefinitionsPerFile,
    'max-file-lines': maxFileLines,
    'md-wrap-continuation': mdWrapContinuation,
    'merge-destructuring': mergeDestructuring,
    'no-component-logic': noComponentLogic,
    'no-direct-api-access': noDirectApiAccess,
    'no-empty-named-imports': noEmptyNamedImports,
    'no-entry-inline-logic': noEntryInlineLogic,
    'no-env-record-access': noEnvRecordAccess,
    'no-eslint-disable': noEslintDisable,
    'no-import-extensions': noImportExtensions,
    'no-infinite-loop': noInfiniteLoop,
    'no-inline-conditional-jsx': noInlineConditionalJsx,
    'no-inline-rules': noInlineRules,
    'no-inline-types': noInlineTypes,
    'no-loose-conditionals': noLooseConditionals,
    'no-loose-declarations': noLooseDeclarations,
    'no-magic-string': noMagicString,
    'no-map-render': noMapRender,
    'no-native-date': noNativeDate,
    'no-native-ui-controls': noNativeUiControls,
    'no-param-destructuring': noParamDestructuring,
    'no-raw-predicates': noRawPredicates,
    'no-skipped-tests': noSkippedTests,
    'no-unsafe-assertion': noUnsafeAssertion,
    'no-value-linebreak': noValueLinebreak,
    'one-component-per-file': oneComponentPerFile,
    'prefer-param-destructuring': preferParamDestructuring,
    'public-api-only': publicApiOnly,
    'route-composition-only': routeCompositionOnly,
    'route-path-constants': routePathConstants,
    'rules-dir-purity': rulesDirPurity,
    'test-colocation': testColocation,
    'url-path-constants': urlPathConstants,
    'vitest-coverage-100': vitestCoverage100,
    'vitest-speed-budget': vitestSpeedBudget,
  },
}
